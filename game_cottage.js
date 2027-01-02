// 布丁狗＆帕恰狗的知識大冒險｜模組：game_cottage.js (v6.8.1)
// 此檔案由 split_phase2.py 自動自 index.html 拆出，請依序於 index.html 載入。

// ====== 6. MODALS ======
let modalLockedClose = false;
let _modalBackTarget = "special";
let _modalCloseHandler = null;
let _modalBackHandler = null;
let _cottageSubReturn = false;
let _bodyScrollLocked = false;
let _lockedScrollY = 0;
function syncOverlayScrollLock() {
  const modalOv = document.getElementById("modal-overlay");
  const modalOpen = !!(modalOv && !modalOv.classList.contains("hidden"));
  const secondaryIds = [
    "magic-pocket-overlay", "dojo-play-quiz-overlay", "zh-companion-play-overlay", "zh-cardonly-overlay", "dojo-purin-quiz-overlay",
    "tw-food-pokedex-overlay", "tw-food-order-overlay",
    "costume-pokedex-overlay", "costume-stylist-overlay",
    "plant-pokedex-overlay", "plant-florist-overlay", "plant-bouquet-overlay", "plant-bingo-overlay", "plant-press-overlay",
    "animal-pokedex-overlay", "animal-habitat-overlay", "animal-detective-overlay",
    "sky-pokedex-overlay", "sky-weather-overlay", "sky-telescope-overlay", "sky-altitude-overlay",
    "landmarks-pokedex-overlay", "landmark-pokedex-overlay", "landmarks-monopoly-overlay", "landmarks-guide-overlay", "landmarks-postcard-overlay",
    "pokedex-quick-zoom-overlay", "dex-art-lightbox-ov",
    "party-inline-overlay", "vip-gallery-overlay", "vip-living-overlay"
  ];
  const hasSecondary = secondaryIds.some(id => !!document.getElementById(id));
  const shouldLockBody = modalOpen || hasSecondary;

  if (shouldLockBody && !_bodyScrollLocked) {
    _lockedScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
    _bodyScrollLocked = true;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${_lockedScrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
  } else if (!shouldLockBody && _bodyScrollLocked) {
    _bodyScrollLocked = false;
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    window.scrollTo(0, _lockedScrollY);
  }

  const modalBody = document.getElementById("modal-body");
  if (modalBody) {
    if (hasSecondary) {
      modalBody.style.overflowY = "hidden";
      modalBody.style.touchAction = "none";
    } else {
      modalBody.style.overflowY = "";
      modalBody.style.touchAction = "pan-y";
    }
  }
}

// ====== 🔍 v6.18.2 視窗臨時局部放大 A+（不影響全站預設，關閉視窗自動歸零） ======
let _modalLocalFontStep = 0;
function applyModalLocalFont(step) {
  _modalLocalFontStep = Number(step) || 0;
  const card = document.getElementById("modal-card");
  const btn = document.getElementById("btn-modal-local-font");
  const mapVal = _modalLocalFontStep === 2 ? "xl" : (_modalLocalFontStep === 1 ? "lg" : "");
  if (card) {
    if (mapVal) card.setAttribute("data-local-font", mapVal);
    else card.removeAttribute("data-local-font");
  }
  const lbl = _modalLocalFontStep === 2 ? "A++" : (_modalLocalFontStep === 1 ? "A+ 大" : "A+");
  const styleBtn = (b) => {
    if (!b) return;
    b.textContent = lbl;
    b.classList.toggle("bg-amber-400", _modalLocalFontStep > 0);
    b.classList.toggle("text-amber-950", _modalLocalFontStep > 0);
    b.classList.toggle("bg-amber-50", _modalLocalFontStep === 0);
    b.classList.toggle("text-amber-900", _modalLocalFontStep === 0);
  };
  styleBtn(btn);
  document.querySelectorAll(".dex-detail-card").forEach(dc => {
    if (mapVal) dc.setAttribute("data-local-font", mapVal);
    else dc.removeAttribute("data-local-font");
  });
  document.querySelectorAll(".btn-detail-local-font").forEach(styleBtn);
}
(function initModalLocalFontBtn() {
  const b = document.getElementById("btn-modal-local-font");
  if (b) {
    b.addEventListener("click", () => {
      if (typeof SFX !== "undefined" && SFX.click) SFX.click();
      applyModalLocalFont((_modalLocalFontStep + 1) % 3);
    });
  }
})();

function showModal(title, html, showStarPill = false, opts = {}) {
  const backTo = (opts && opts.backTo) || (opts && opts.backToSpecial ? "special" : "");
  const isGameFocus = !!(opts && opts.gameMode);
  const useSoftBackdrop = isGameFocus || !!(opts && opts.focusBackdrop);
  const lockTargets = ["special", "vocab", "arcade", "dungeon", "tf", "math", "spell_solo", "match_solo", "monopoly"];
  const autoLock = isGameFocus || lockTargets.includes(backTo);
  modalLockedClose = !!(opts && opts.lockClose) || autoLock;
  _modalBackTarget = backTo;
  _modalCloseHandler = (opts && typeof opts.onClose === "function") ? opts.onClose : null;
  _modalBackHandler = (opts && typeof opts.onBack === "function") ? opts.onBack : null;
  const _mFontBtn = document.getElementById("btn-modal-local-font");
  if (_mFontBtn) _mFontBtn.classList.toggle("hidden", !!(opts && opts.hideFontBtn));
  const _mTitleEl = document.getElementById("modal-title");
  if (_mTitleEl) {
    const _esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m])));
    const _autoTitle = (!(opts && opts.titleIconImg) && typeof resolveModalTitleIcon === "function") ? resolveModalTitleIcon(title) : null;
    const _finalIconImg = (opts && opts.titleIconImg) || (_autoTitle ? _autoTitle.iconImg : "");
    if (_autoTitle && !(opts && opts.titleIconImg)) title = _autoTitle.cleanTitle;
    const _iconHtml = _finalIconImg
      ? `<img src="${_esc(_finalIconImg)}" alt="" class="w-5 h-5 sm:w-6 sm:h-6 object-contain shrink-0 inline-block mr-1 -mt-0.5" />`
      : "";
    const _tAdapt = (typeof getAdaptiveFontClass === "function") ? getAdaptiveFontClass(title, "modalTitle") : "";
    const _renderTitleText = (str, cls) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(str, cls) : _esc(str);
    const _titleHtml = _renderTitleText(title, "w-4 h-4 sm:w-5 sm:h-5 inline-block object-contain align-[-3px] mr-0.5 shrink-0");
    if (opts && opts.eyebrow) {
      const _eyebrowHtml = _renderTitleText(opts.eyebrow, "w-3 h-3 inline-block object-contain align-[-2px] mr-0.5 shrink-0");
      _mTitleEl.innerHTML = `<span class="block text-[10px] font-extrabold text-pink-500/90 leading-none truncate">${_eyebrowHtml}</span><span class="flex items-center font-black text-pink-700 leading-tight truncate mt-0.5 ${_tAdapt}">${_iconHtml}<span class="truncate">${_titleHtml}</span></span>`;
    } else if (_iconHtml) {
      _mTitleEl.innerHTML = `<span class="inline-flex items-center truncate max-w-full ${_tAdapt}">${_iconHtml}<span class="truncate">${_titleHtml}</span></span>`;
    } else {
      _mTitleEl.innerHTML = `<span class="truncate block ${_tAdapt}">${_titleHtml}</span>`;
    }
  }
  const sp = document.getElementById("modal-star-pill");
  if (sp) {
    if (showStarPill) {
      sp.innerHTML = `${(typeof renderStickerIconHtml === "function") ? renderStickerIconHtml("⭐", "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5") : "⭐ "}${(state.stars || 0).toLocaleString()}`;
      sp.classList.remove("hidden");
    } else {
      sp.classList.add("hidden");
    }
  }
  const closeBtn = document.getElementById("modal-close");
  if (closeBtn) {
    if (opts && opts.closeLabel) {
      closeBtn.innerHTML = (typeof renderWatercolorTextHtml === "function")
        ? renderWatercolorTextHtml(opts.closeLabel, "w-4 h-4 inline-block object-contain align-[-3px] mr-1 shrink-0")
        : opts.closeLabel;
      closeBtn.className = "sanrio-btn px-3 py-1 rounded-full bg-white border-2 border-pink-300 text-pink-700 hover:bg-pink-50 text-xs font-black whitespace-nowrap shrink-0";
    } else {
      closeBtn.textContent = "✕";
      closeBtn.className = "w-8 h-8 rounded-full bg-white border border-pink-200 text-stone-500 hover:text-pink-600 font-black shrink-0";
    }
    closeBtn.classList.toggle("hidden", modalLockedClose);
  }
  const extraBtnEl = document.getElementById("modal-extra-action");
  if (extraBtnEl) {
    if (opts && opts.extraBtn && opts.extraBtn.label) {
      extraBtnEl.textContent = opts.extraBtn.label;
      extraBtnEl.classList.remove("hidden");
      extraBtnEl.onclick = () => {
        if (typeof SFX !== "undefined" && SFX.click) SFX.click();
        if (typeof opts.extraBtn.onClick === "function") opts.extraBtn.onClick();
      };
    } else {
      extraBtnEl.classList.add("hidden");
      extraBtnEl.onclick = null;
    }
  }
  const backSpBtn = document.getElementById("modal-back-special");
  if (backSpBtn) {
    if (backTo || _modalBackHandler) {
      const lblMap = {
        special: "← 挑戰", vocab: "← 道場", arcade: "← 特訓營", dungeon: "← 副本館",
        tf: "← 選題", math: "← 選難度", spell_solo: "← 選主題", match_solo: "← 選科目", monopoly: "← 挑戰"
      };
      backSpBtn.textContent = (opts && opts.backLabel) || lblMap[backTo] || "← 返回";
      backSpBtn.classList.remove("hidden");
    } else {
      backSpBtn.classList.add("hidden");
    }
  }
  const isFullScreen = !!(opts && opts.fullScreen);
  const ov = document.getElementById("modal-overlay");
  const card = document.getElementById("modal-card");
  if (ov) {
    ov.classList.toggle("modal-fullscreen-mobile", isFullScreen);
    ov.classList.toggle("bg-black/55", !useSoftBackdrop);
    ov.classList.toggle("bg-gradient-to-b", useSoftBackdrop);
    ov.classList.toggle("from-pink-100", useSoftBackdrop);
    ov.classList.toggle("via-amber-50", useSoftBackdrop);
    ov.classList.toggle("to-sky-100", useSoftBackdrop);
  }
  if (card) {
    card.classList.toggle("h-[92dvh]", isGameFocus);
    card.classList.toggle("max-h-[94dvh]", !isGameFocus);
  }
  const _mBody = document.getElementById("modal-body");
  if (_mBody) { _mBody.innerHTML = html; _mBody.scrollTop = 0; }
  if (ov) ov.classList.remove("hidden");
  syncOverlayScrollLock();
}

let previewItemId = null;
let previewBgId = null;
let cottageWalkTimers = [];
let cottageWalkActive = false;
let cottagePartyUntil = 0;

function addCottageTimer(fn, ms) {
  const id = setTimeout(() => {
    cottageWalkTimers = cottageWalkTimers.filter(t => t !== id);
    fn();
  }, ms);
  cottageWalkTimers.push(id);
  return id;
}

function stopCottageWalk() {
  cottageWalkActive = false;
  cottagePartyUntil = 0;
  cottageWalkTimers.forEach(id => clearTimeout(id));
  cottageWalkTimers = [];
}

let tfTimerId = null;
function stopTfTimer() {
  if (tfTimerId) { clearInterval(tfTimerId); tfTimerId = null; }
}

let mathTimerId = null;
let mathKeyHandler = null;
let monopolyRollTimers = [];
function stopMathTimer() {
  if (mathTimerId) { clearInterval(mathTimerId); mathTimerId = null; }
  if (mathKeyHandler) { window.removeEventListener("keydown", mathKeyHandler); mathKeyHandler = null; }
}
function stopMonopolyTimers() {
  monopolyRollTimers.forEach(t => clearTimeout(t));
  monopolyRollTimers = [];
}

function closeModal(force = false) {
  if (modalLockedClose && !force) return;
  if (!force && typeof _modalCloseHandler === "function") {
    const fn = _modalCloseHandler;
    _modalCloseHandler = null;
    fn();
    return;
  }
  _modalCloseHandler = null;
  _cottageSubReturn = false;
  cottagePolaroidMode = false;
  _voucherParentMode = false;
  if (_snackConfirmTimer) { clearTimeout(_snackConfirmTimer); _snackConfirmTimer = null; }
  modalLockedClose = false;
  const closeBtn = document.getElementById("modal-close");
  if (closeBtn) closeBtn.classList.remove("hidden");
  stopCottageWalk();
  stopTfTimer();
  stopMathTimer();
  stopMonopolyTimers();
  if (typeof stopEnglishArcadeTimers === "function") stopEnglishArcadeTimers();
  if (typeof stopVocabRadio === "function") stopVocabRadio();
  if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
  previewItemId = null;
  previewBgId = null;
  selectedFurnId = null;
  dexMainTab = "equip";
  dexShowLimit = 24;
  dexMonsterOpen = false;
  if (typeof applyModalLocalFont === "function") applyModalLocalFont(0);
  document.getElementById("modal-overlay").classList.add("hidden");
  syncOverlayScrollLock();
  if (typeof renderHUD === "function") renderHUD();
}

let dexFilter = "全部";
let dexViewMode = "equip"; // "equip" (default: owned equipable first!) | "all"
let dexShowLimit = 24;
let dexMonsterOpen = false;
let lastSlotMsg = "";

function getActiveCaptainVisual() {
  const h = (state && state.hero) || "purin";
  if (h === "cinnamon" && state && state.cinnamonUnlocked) {
    return { id: "cinnamon", name: "大耳狗", avatar: ASSETS.avatarCinnamon };
  }
  if (h === "pochacco") {
    return { id: "pochacco", name: "帕恰狗", avatar: ASSETS.avatarPochacco };
  }
  return { id: "purin", name: "布丁狗", avatar: ASSETS.avatarPurin };
}

// 21-line Captain Equipment Commentary (7 strategies x 3 captain-flavored variations; zero Cinnamon spoilers)
function getCaptainEquipComment(eqIds, maxSlots) {
  const cap = getActiveCaptainVisual();
  const items = (eqIds || []).map(id => TREASURES.find(t => t.id === id)).filter(Boolean);
  const emptyCnt = Math.max(0, maxSlots - items.length);
  const daySeed = Number(String(typeof getTodayStr === "function" ? getTodayStr() : new Date().toISOString().slice(0, 10)).replace(/\D/g, "")) || 1;
  const pick3 = (arr) => arr[(daySeed + items.length + (cap.id === "pochacco" ? 1 : (cap.id === "cinnamon" ? 2 : 0))) % arr.length];

  const legCnt = items.filter(t => t.rarity === "legendary" || t.rarity === "mythic").length;
  const skills = items.map(t => String(t.skill || ""));
  const hasTactical = skills.some(s => /fifty|scissor|heal|shield|ult|skip|freeHint|firstWrong/i.test(s));
  const hasEgg = skills.some(s => /egg|bondBoost/i.test(s));
  const hasStar = skills.some(s => /star|gold|lucky|comboStar|perfectOrPurify/i.test(s));
  const hasAtk = skills.some(s => /atk|crit|dmg|power|ultBoost/i.test(s));

  const LINES = {
    empty_slot: [
      `還空著 ${emptyCnt} 格魔導槽喔！從下面挑一件喜歡的閃亮寶物一起帶出門吧～`,
      `還有 ${emptyCnt} 個空位可以放寶物耶！也可以試試右上的情境一鍵配裝喔！`,
      `裝備槽還有 ${emptyCnt} 格空空的，放進技能寶物會讓冒險變得更輕鬆好玩喔！`
    ],
    legendary_full: [
      `哇～全傳說級滿裝閃閃發亮！今天不管遇到哪隻大魔王，我們都能從容應對！`,
      `這套傳說配裝氣場太強啦！帶著滿滿信心出發，享受每一場冒險吧！`,
      `整排傳說寶物都在發光耶！你一路累積的努力真的超棒的～`
    ],
    egg: [
      `孵蛋催化模式啟動！邊玩關卡邊陪寵物蛋長大，超期待小寵物破殼的那一刻～`,
      `這套配裝對寵物蛋超溫柔的！今天多答對幾題，蛋蛋一定會開心晃個不停！`,
      `把孵蛋寶物帶在身上最暖心了，我們慢慢玩、一起等可愛小跟班誕生吧！`
    ],
    star: [
      `尋寶存星小達人模式！這套配裝能幫你存下更多星星，離喜歡的家具又更近一步囉！`,
      `星星加成拉滿滿！今天去逛逛日常關卡，收穫一定會像流星雨一樣豐富～`,
      `懂得先累積星星資源很有計畫喔！我們一起開開心心尋寶吧！`
    ],
    tactical: [
      `帶著主動輔助技出門超有安全感！遇到拿不準的題目就放心用道具幫忙喔！`,
      `好聰明的策略配裝！進可攻、退可守，這就是成熟小勇者的風範～`,
      `留著刪錯或護盾當後盾超穩健，完全不用緊張，按自己的步調作答就好！`
    ],
    power: [
      `火力推關模式全開！這套打菁英關和英雄關超俐落，我們一起帥氣出擊吧！`,
      `攻擊加成滿滿的配裝！答對題目時打怪一定超級痛快喔！`,
      `這組火力搭配很有魄力耶！想挑戰還沒拿滿三星的關卡，現在正是好時機～`
    ],
    balanced: [
      `攻擊、星星和技能搭配得超均衡！不管今天想推關還是輕鬆玩都很適合喔！`,
      `這套全能配裝好順手，看得出你有依照自己的想法挑寶物喔，超棒！`,
      `穩健又靈活的組合！帶著最順手的寶物，今天就照你喜歡的方式去冒險吧！`
    ]
  };

  let key = "balanced";
  if (emptyCnt > 0) key = "empty_slot";
  else if (legCnt >= maxSlots && maxSlots >= 2) key = "legendary_full";
  else if (hasEgg && !hasAtk) key = "egg";
  else if (hasStar && !hasAtk) key = "star";
  else if (hasTactical) key = "tactical";
  else if (hasAtk) key = "power";
  return { cap, text: pick3(LINES[key]) };
}

function autoEquipTreasuresByMode(mode, preferSubj) {
  const maxSlots = getUnlockedTreasureSlots();
  const ownedSkills = TREASURES.filter(t => (state.treasures || []).includes(t.id) && t.skill);
  const isCinn = (state.hero === "cinnamon");
  const score = (t) => {
    const sk = String(t.skill || "");
    const rarW = t.rarity === "mythic" ? 45 : (t.rarity === "legendary" ? 30 : (t.rarity === "rare" ? 15 : 5));
    const subjW = (preferSubj && t.subject === preferSubj) ? 18 : (t.subject === "通用" ? 8 : 0);
    if (mode === "farm") {
      const farmW = (/egg|bondBoost/i.test(sk) ? 40 : 0) + (/star|gold|lucky|comboStar|perfectOrPurify/i.test(sk) ? 35 : 0) + (t.starPct || 0) * 10;
      return farmW + rarW + subjW;
    }
    const cinnUltPenalty = (isCinn && sk === "ult4") ? -24 : 0;
    const atkW = (/fifty|scissor|heal|shield|ult|freeHint|firstWrong/i.test(sk) ? 36 : 0) + (/atk|crit|dmg|power|ultBoost/i.test(sk) ? 32 : 0) + (t.atk || 0) * 15 + cinnUltPenalty;
    return atkW + rarW + subjW;
  };
  const picked = [...ownedSkills].sort((a, b) => score(b) - score(a)).slice(0, maxSlots).map(t => t.id);
  state.equippedTreasures = picked;
  saveState();
  return picked;
}

function openMythicZoomLightbox(t) {
  if (!t || !t.img) return;
  const old = document.getElementById("mythic-zoom-lightbox");
  if (old) old.remove();
  const prog = (typeof getMythicUnlockProgress === "function") ? getMythicUnlockProgress(t.id) : null;
  const descTxt = (typeof formatTreasureText === "function") ? formatTreasureText(t.plainDesc || t.desc) : (t.plainDesc || t.desc);
  const box = document.createElement("div");
  box.id = "mythic-zoom-lightbox";
  box.className = "fixed inset-0 z-[120] bg-stone-950/85 flex items-center justify-center p-4";
  box.innerHTML = `
    <div class="relative w-full max-w-md rounded-3xl border-4 border-[#A996EA] bg-gradient-to-b from-[#F0FAFF] via-[#F7F2FF] to-[#FFF2F8] p-5 text-center shadow-2xl space-y-3">
      <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#C8F0FF] via-[#E5D4FF] to-[#FFD6EB] border border-[#9E8CE8] text-[#3B2667] text-xs font-black shadow-2xs ring-1 ring-[#D9CCFF]">👑 ${t.subject}神話典藏</div>
      <div class="mx-auto w-64 h-64 sm:w-72 sm:h-72 rounded-3xl bg-white/95 border-2 border-[#C4B5FD] flex items-center justify-center p-3 shadow-inner" style="box-shadow: 0 0 28px rgba(169,150,234,0.26) inset;">
        <img src="${t.img}" alt="${t.name}" class="w-full h-full object-contain drop-shadow-md" />
      </div>
      <div class="text-xl font-black text-[#3B2667]">${t.friendlyName || t.name}</div>
      <div class="text-xs font-bold text-stone-700 leading-relaxed">${descTxt}</div>
      ${prog ? `<div class="p-2.5 rounded-2xl bg-white/80 border border-[#C4B5FD] text-left space-y-1">
        <div class="text-[11px] font-black text-[#3B2667]">🏅 ${prog.spec.title}</div>
        ${prog.steps.map(s => `<div class="text-[11px] font-bold ${s.ok ? "text-emerald-700" : "text-stone-500"}">${s.ok ? "✅" : "🔒"} ${s.label}</div>`).join("")}
      </div>` : ""}
      <button id="btn-close-mythic-lightbox" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#C8F0FF] via-[#E5D4FF] to-[#FFD6EB] text-[#3B2667] font-black text-sm border-2 border-[#9E8CE8] shadow-sm">✨ 返回寶物詳情</button>
    </div>
  `;
  document.body.appendChild(box);
  const closeFn = () => { SFX.click(); box.remove(); };
  box.addEventListener("click", (e) => { if (e.target === box) closeFn(); });
  const closeBtn = document.getElementById("btn-close-mythic-lightbox");
  if (closeBtn) closeBtn.addEventListener("click", closeFn);
}

let eqLoadoutSubj = "國語";
let eqPoolSubjFilter = "全部";
let eqPoolRoleFilter = "all";
let eqSmartOpen = false;
let eqPassiveOpen = false;
let eqPendingReplaceTid = "";
let eqToastMsg = "";
let dexMainTab = "equip"; // "equip" (出戰換裝) | "dex" (百寶圖鑑 125)

function getTreasureMicroTag(t) {
  if (!t) return "";
  if (t.subject === "通用" && (t.dmgPct || 0) > 0) return `全科 +${t.dmgPct}%`;
  if ((t.dmgPct || 0) > 0) return `${t.subject} +${t.dmgPct}%`;
  if (t.skill === "crit25") return `${t.subject} +${t.rarity === "legendary" ? 25 : 14}%`;
  if (t.skill === "fifty") return `剪刀 +${(t.rarity === "legendary" || t.rarity === "mythic") ? 3 : 2}`;
  if (t.skill === "both") return "剪刀+2・盾+1";
  if (t.skill === "firstWrong") return "首錯護盾";
  if (t.skill === "heal") return "補愛心盾";
  if (t.skill === "ult4") return "4連對大招";
  if (t.skill === "ultBoost") return "大絕招+25";
  if (t.skill === "freeHint") return "免費小提示";
  if (t.skill === "eggBoost") return "孵蛋 +25%";
  if (t.skill === "lootBag") return "掉寶 +15%";
  if (t.skill === "bondBoost") return "友誼 +2";
  if (t.skill === "comboStar") return "連對掉星";
  if (t.skill === "perfectOrPurify") return "全對加碼";
  return t.subject || "收藏";
}

function getTreasureRoleLabel(roleTag) {
  const map = { atk: "推關火力", guard: "護盾容錯", farm: "星星孵蛋", study: "提示重溫" };
  return map[roleTag] || "";
}

function openTreasureDetailModal(tid, targetSubj = "") {
  const t = TREASURES.find(x => x.id === tid);
  if (!t || !t.img) return;
  const owned = (state.treasures || []).includes(t.id);
  if (!owned) return;
  const activeSubj = (typeof normalizeLoadoutSubject === "function")
    ? normalizeLoadoutSubject(targetSubj || eqLoadoutSubj)
    : "綜合";
  const eqIds = (typeof getEquippedIdsForSubject === "function")
    ? getEquippedIdsForSubject(activeSubj, false)
    : syncEquippedTreasures(false);
  const isEq = eqIds.includes(t.id);
  const maxSlots = getUnlockedTreasureSlots();
  const isEquippable = (typeof isTreasureEquippableObj === "function") ? isTreasureEquippableObj(t) : !!t.skill;
  const isMythic = t.rarity === "mythic";
  const sk = t.skill ? TREASURE_SKILL_META[t.skill] : null;
  const descTxt = (typeof formatTreasureText === "function") ? formatTreasureText(t.plainDesc || t.desc) : (t.plainDesc || t.desc);
  const prog = isMythic && (typeof getMythicUnlockProgress === "function") ? getMythicUnlockProgress(t.id) : null;
  const wIc = (tok) => (typeof renderStickerIconHtml === "function") ? renderStickerIconHtml(tok, "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5") : tok;
  const rarLabel = isMythic ? `${wIc("👑")}神話寶物` : (t.rarity === "legendary" ? `${wIc("🌟")}傳說寶物` : (t.rarity === "rare" ? `${wIc("✨")}稀有寶物` : "⚪ 普通寶物"));
  const detPillCls = isMythic
    ? "bg-gradient-to-r from-[#C8F0FF] via-[#E5D4FF] to-[#FFD6EB] text-[#3B2667] border-[#9E8CE8] ring-1 ring-[#D9CCFF]"
    : (t.rarity === "legendary"
      ? "bg-gradient-to-r from-[#FFE29E] to-[#FFC4DC] text-[#5C2A0E] border-[#E5A252]"
      : (t.rarity === "rare"
        ? "bg-[#D6F3E6] text-[#16543E] border-[#79C7A6]"
        : "bg-[#F1EFEA] text-[#57534E] border-[#D6D1C7]"));
  const detFrameCls = isMythic
    ? "bg-gradient-to-br from-[#F0FAFF] via-[#F7F2FF] to-[#FFF2F8] border-2 border-[#A996EA] cursor-pointer"
    : (t.rarity === "legendary"
      ? "bg-gradient-to-br from-[#FFFBF0] to-[#FFF2F7] border-2 border-[#F0BC74]"
      : (t.rarity === "rare"
        ? "bg-[#F2FCF7] border-2 border-[#A4DFC4]"
        : "bg-[#FAF9F6] border-2 border-[#E3DFD7]"));
  const displayName = t.friendlyName || t.name;
  const dmgShow = (t.dmgPct || 0) > 0 ? t.dmgPct : (t.skill === "crit25" ? (t.rarity === "legendary" ? 25 : 14) : (t.passiveDmgPct || 0));

  showModal(`🔍 寶物典藏詳情｜${t.shortName || t.name}`, `
    <div class="space-y-3 text-center">
      <div class="flex flex-wrap items-center justify-center gap-1.5">
        <span class="px-2.5 py-0.5 rounded-full text-xs font-black border inline-flex items-center ${detPillCls}">${t.subject}・${rarLabel}</span>
        ${isEquippable && sk ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-purple-100 text-purple-900 border border-purple-300 inline-flex items-center">${wIc(sk.icon)}${sk.name}</span>` : `<span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300 inline-flex items-center">${wIc("✨")}收藏即生效</span>`}
        ${isEquippable && t.subject === "通用" && (t.dmgPct || 0) > 0 ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-sky-100 text-sky-900 border border-sky-300">全科 +${t.dmgPct}%</span>` : ""}
      </div>
      <div class="text-base font-black text-stone-800">${displayName}</div>
      <div class="mx-auto w-52 h-52 rounded-3xl ${detFrameCls} flex items-center justify-center p-3 shadow-sm" ${isMythic && t.img ? `id="btn-open-mythic-zoom"` : ""}>
        ${t.img ? `<img src="${t.img}" alt="${displayName}" class="w-44 h-44 object-contain drop-shadow-sm" />` : `<span class="text-6xl">${t.icon}</span>`}
      </div>
      ${isMythic && t.img ? `<button id="btn-mythic-zoom-cta" type="button" class="sanrio-btn px-4 py-1.5 rounded-full bg-gradient-to-r from-[#C8F0FF] via-[#E5D4FF] to-[#FFD6EB] border-2 border-[#9E8CE8] text-[#3B2667] text-xs font-black shadow-2xs ring-1 ring-[#D9CCFF]">${wIc("✨")}放大欣賞神話典藏圖</button>` : ""}
      <div class="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm font-bold text-stone-800 leading-relaxed">${descTxt}</div>
      <div class="grid ${dmgShow > 0 ? "grid-cols-3" : "grid-cols-2"} gap-2 text-center">
        <div class="p-2 rounded-2xl bg-rose-50 border border-rose-200"><div class="text-[10px] font-bold text-stone-500">${wIc("⚔️")}攻擊加成</div><div class="text-sm font-black text-rose-700">+${t.atk}</div></div>
        <div class="p-2 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-[10px] font-bold text-stone-500">${wIc("⭐")}星星加成</div><div class="text-sm font-black text-amber-700">+${t.starPct}%</div></div>
        ${dmgShow > 0 ? `<div class="p-2 rounded-2xl bg-purple-50 border border-purple-200"><div class="text-[10px] font-bold text-stone-500">${wIc("🔥")}學科火力</div><div class="text-sm font-black text-purple-700">+${dmgShow}%</div></div>` : ""}
      </div>
      ${prog ? `<div class="p-2.5 rounded-2xl bg-[#F7F2FF] border border-[#C4B5FD] text-left space-y-1">
        <div class="text-xs font-black text-[#3B2667]">${wIc("🏅")}${prog.spec.title}里程碑</div>
        ${prog.steps.map(s => `<div class="text-[11px] font-bold ${s.ok ? "text-emerald-700" : "text-stone-500"}">${s.ok ? wIc("✅") : wIc("🔒")}${s.label}</div>`).join("")}
      </div>` : ""}
      <div class="flex gap-2">
        ${isEquippable ? `<button id="btn-detail-toggle-eq" type="button" class="sanrio-btn flex-1 py-2.5 rounded-2xl font-black text-sm border-2 ${isEq ? "bg-stone-100 text-stone-700 border-stone-300" : "bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] text-[#6E1F3F] border-[#DF8EAA]"}">${isEq ? `從【${activeSubj}】卸下` : (eqIds.length >= maxSlots ? `${wIc("🔄")}替換【${activeSubj}】裝備` : `${wIc("⚔️")}裝備到【${activeSubj}】`)}</button>` : ""}
        <button id="btn-detail-back-dex" type="button" class="sanrio-btn flex-1 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-sm border-2 border-amber-300">${wIc("📖")}返回百寶頁</button>
      </div>
    </div>
  `, false, { lockClose: true });

  const zoomHandler = () => { SFX.click(); openMythicZoomLightbox(t); };
  const zoomBox = document.getElementById("btn-open-mythic-zoom");
  const zoomCta = document.getElementById("btn-mythic-zoom-cta");
  if (zoomBox) zoomBox.addEventListener("click", zoomHandler);
  if (zoomCta) zoomCta.addEventListener("click", zoomHandler);

  const toggleBtn = document.getElementById("btn-detail-toggle-eq");
  if (toggleBtn) toggleBtn.addEventListener("click", () => {
    const cur = (typeof getEquippedIdsForSubject === "function") ? [...getEquippedIdsForSubject(activeSubj, false)] : [];
    if (cur.includes(t.id)) {
      const next = cur.filter(x => x !== t.id);
      if (typeof setEquippedIdsForSubject === "function") setEquippedIdsForSubject(activeSubj, next);
      saveState();
      SFX.click();
      eqToastMsg = `已從【${activeSubj}】卸下「${t.shortName || t.name}」`;
      openCollectionModal("equip", activeSubj);
    } else if (cur.length >= maxSlots) {
      SFX.click();
      eqPendingReplaceTid = t.id;
      eqToastMsg = `【${activeSubj}】已滿 ${maxSlots} 格，請點上方要替換的槽位！`;
      openCollectionModal("equip", activeSubj);
    } else {
      cur.push(t.id);
      if (typeof setEquippedIdsForSubject === "function") setEquippedIdsForSubject(activeSubj, cur);
      saveState();
      SFX.win();
      eqToastMsg = `已將「${t.shortName || t.name}」裝備到【${activeSubj}】！`;
      openCollectionModal("equip", activeSubj);
    }
  });
  const backBtn = document.getElementById("btn-detail-back-dex");
  if (backBtn) backBtn.addEventListener("click", () => { SFX.click(); openCollectionModal(); });
}

function openCollectionModal(initialTab = "", initialSubj = "", initialDexFilter = "") {
  if (initialTab === "equip" || initialTab === "dex") dexMainTab = initialTab;
  if (initialSubj && typeof normalizeLoadoutSubject === "function") {
    eqLoadoutSubj = normalizeLoadoutSubject(initialSubj);
    eqPoolSubjFilter = (eqLoadoutSubj === "綜合") ? "全部" : eqLoadoutSubj;
  }
  if (initialDexFilter) {
    dexFilter = initialDexFilter;
    dexShowLimit = 24;
  }
  const newlyMythics = (typeof checkAndUnlockMythicTreasures === "function") ? checkAndUnlockMythicTreasures() : [];
  if (typeof checkAndSendMythicClueLetters === "function") checkAndSendMythicClueLetters();
  if (newlyMythics.length > 0) {
    saveState();
    if (typeof renderHUD === "function") renderHUD();
  }
  const wc = (s, c = "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5 shrink-0") =>
    (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, c) : s;
  const wIc = (tok, c = "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5 shrink-0") =>
    (typeof renderStickerIconHtml === "function") ? renderStickerIconHtml(tok, c) : tok;

  const maxSlots = getUnlockedTreasureSlots();
  const ownedSet = new Set(state.treasures || []);
  const allEquippableOwned = TREASURES.filter(t => ownedSet.has(t.id) && ((typeof isTreasureEquippableObj === "function") ? isTreasureEquippableObj(t) : !!t.skill));
  const passiveSum = (typeof getPassiveTreasureSummary === "function")
    ? getPassiveTreasureSummary()
    : { count: 0, totalPassive: 80, atk: 0, starPct: 0, dmgBySubj: {} };

  const mythicUnlockBanner = newlyMythics.length > 0
    ? `<div class="p-2.5 mt-2 rounded-2xl bg-gradient-to-r from-[#E2F6FF] via-[#EFE5FF] to-[#FFE4F2] border-2 border-[#A996EA] text-xs font-black text-[#3B2667] text-center shadow-2xs">${wc(`👑 恭喜解鎖神話寶物：${newlyMythics.map(m => m.name).join("、")}！已收進百寶圖鑑囉～`)}</div>`
    : "";

  const mainTabsHtml = `
    <div class="grid grid-cols-2 gap-1.5 mt-2">
      <button id="btn-dex-maintab-equip" type="button" class="sanrio-btn py-2 rounded-2xl text-xs sm:text-sm font-black border-2 transition-colors ${dexMainTab === "equip" ? "bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] text-[#6E1F3F] border-[#DF8EAA] shadow-2xs" : "bg-[#FFFDF9] text-stone-600 border-[#F0D2DC] hover:bg-pink-50/70"}">${wc(`⚔️ 出戰換裝 (${allEquippableOwned.length})`)}</button>
      <button id="btn-dex-maintab-dex" type="button" class="sanrio-btn py-2 rounded-2xl text-xs sm:text-sm font-black border-2 transition-colors ${dexMainTab === "dex" ? "bg-gradient-to-r from-[#FFF0C8] to-[#FFE1A0] text-[#7A4A0A] border-[#E5B05A] shadow-2xs" : "bg-[#FFFDF9] text-stone-600 border-[#EEDAB8] hover:bg-amber-50/70"}">${wc(`📖 百寶圖鑑 (${ownedSet.size}/${TREASURES.length})`)}</button>
    </div>`;

  let tabBodyHtml = "";

  if (dexMainTab === "equip") {
    // ====== TAB 1: 三段式寶物換裝介面 (v6.31.0) ======
    const curSubj = (typeof normalizeLoadoutSubject === "function") ? normalizeLoadoutSubject(eqLoadoutSubj) : "國語";
    const eqIds = (typeof getEquippedIdsForSubject === "function") ? getEquippedIdsForSubject(curSubj, false) : [];
    const tb = getTreasureBonuses(curSubj === "綜合" ? "" : curSubj);
    const totalFirePct = Math.round(((tb.dmgMult || 1) - 1) * 100);
    const hitInternalCap = (tb.rawInternalDmgPct || 0) >= 65;
    const pendingObj = eqPendingReplaceTid ? TREASURES.find(x => x.id === eqPendingReplaceTid) : null;

    // Layer 1: Compact 4-slot loadout bar
    const slotCardsHtml = [1, 2, 3, 4].map(idx => {
      const slotIndex = idx - 1;
      if (idx <= maxSlots) {
        const tid = eqIds[slotIndex];
        const t = tid ? TREASURES.find(x => x.id === tid) : null;
        if (t) {
          const rawSubjDmg = (t.dmgPct || 0) > 0 ? t.dmgPct : (t.skill === "crit25" ? (t.rarity === "legendary" ? 25 : 14) : 0);
          const effMixedDmg = (curSubj === "綜合" && rawSubjDmg > 0 && t.subject !== "通用") ? Math.round(rawSubjDmg / 3) : 0;
          const microTag = effMixedDmg > 0 ? `綜+${effMixedDmg}%` : getTreasureMicroTag(t);
          const isRepMode = !!pendingObj;
          const slotRarCard = t.rarity === "mythic"
            ? "border-[#A996EA] bg-gradient-to-br from-[#F0FAFF] via-[#F7F2FF] to-[#FFF2F8]"
            : (t.rarity === "legendary"
              ? "border-[#F0BC74] bg-gradient-to-br from-[#FFFBF0] to-[#FFF2F7]"
              : (t.rarity === "rare" ? "border-[#A4DFC4] bg-[#F2FCF7]" : "border-[#E3DFD7] bg-[#FAF9F6]"));
          const slotRarPill = t.rarity === "mythic"
            ? "bg-gradient-to-r from-[#C8F0FF] via-[#E5D4FF] to-[#FFD6EB] text-[#3B2667] border-[#9E8CE8]"
            : (t.rarity === "legendary"
              ? "bg-gradient-to-r from-[#FFE29E] to-[#FFC4DC] text-[#5C2A0E] border-[#E5A252]"
              : (t.rarity === "rare" ? "bg-[#D6F3E6] text-[#16543E] border-[#79C7A6]" : "bg-[#F1EFEA] text-[#57534E] border-[#D6D1C7]"));
          const slotRarDot = t.rarity === "mythic" ? "神話" : (t.rarity === "legendary" ? "傳說" : (t.rarity === "rare" ? "稀有" : "普通"));
          return `
            <button type="button" data-slot-idx="${slotIndex}" data-slot-tid="${t.id}" class="btn-eq-slot sanrio-btn relative p-1.5 rounded-2xl border-2 text-center flex flex-col items-center justify-between gap-0.5 min-h-[88px] ${isRepMode ? "border-[#DF8EAA] bg-[#FFF5F9] ring-2 ring-[#F4C4D7] animate-pulse" : slotRarCard} shadow-2xs">
              ${isRepMode ? `<span class="absolute -top-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0 rounded-full bg-[#FCE1EC] border border-[#E5A7BE] text-[#7D2B4C] text-[9px] font-black whitespace-nowrap">點此替換</span>` : `<span class="absolute -top-1.5 right-1 px-1.5 py-0 rounded-full border text-[8.5px] font-black leading-tight ${slotRarPill}">${slotRarDot}</span>`}
              <div class="w-9 h-9 flex items-center justify-center shrink-0 mt-0.5">${typeof renderTreasureIconHtml === "function" ? renderTreasureIconHtml(t, "w-9 h-9") : `<span class="text-2xl">${t.icon}</span>`}</div>
              <div class="text-[10.5px] font-black text-stone-800 leading-tight truncate w-full">${t.shortName || t.name}</div>
              <span class="px-1.5 py-0.5 rounded-full bg-white/90 border border-purple-200 text-purple-800 text-[9.5px] font-black leading-none whitespace-nowrap max-w-full truncate">${microTag}</span>
            </button>`;
        }
        return `
          <div class="p-1.5 rounded-2xl border-2 border-dashed border-pink-200 bg-pink-50/35 flex flex-col items-center justify-center text-center min-h-[84px] gap-0.5">
            <span class="text-sm font-black text-pink-300">＋</span>
            <span class="text-[10px] font-bold text-stone-400">第 ${idx} 格空位</span>
          </div>`;
      }
      const cost = TREASURE_SLOT_COSTS[idx] || 3500;
      const canUnlockNow = idx === maxSlots + 1;
      return `
        <div class="p-1.5 rounded-2xl border-2 border-stone-200 bg-stone-100/80 flex flex-col items-center justify-center text-center min-h-[84px] gap-1">
          <div class="text-[10px] font-black text-stone-500">${wc(`🔒 第 ${idx} 格`, "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</div>
          ${idx === 2 ? `<div class="text-[9px] font-bold text-emerald-700 leading-none">25 寶物免費</div>` : ""}
          <button data-unlock-slot="${idx}" ${canUnlockNow ? "" : "disabled"} class="btn-unlock-slot px-1.5 py-0.5 rounded-lg text-[9.5px] font-black whitespace-nowrap ${canUnlockNow ? "bg-amber-200 hover:bg-amber-300 border border-amber-400 text-amber-950" : "bg-stone-200 text-stone-400 cursor-not-allowed"}">${wIc("⭐", "w-3 h-3 inline-block object-contain align-[-1px]")}${cost.toLocaleString()}</button>
        </div>`;
    }).join("");

    // Layer 2: 6-Subject Loadout Switcher (each pill shows THAT subject's OWN loadout firepower!)
    const subjMeta = [
      { k: "國語", short: "國", icon: "🌸", act: "bg-[#FAD9E6] border-[#DF8EAA] text-[#6E1F3F]", idle: "bg-white border-pink-200 text-pink-800" },
      { k: "數學", short: "數", icon: "📐", act: "bg-[#D7EFFA] border-[#7DBBE0] text-[#1A5478]", idle: "bg-white border-sky-200 text-sky-800" },
      { k: "自然", short: "自", icon: "🌿", act: "bg-[#D3F1E5] border-[#76C2A5] text-[#154F3B]", idle: "bg-white border-emerald-200 text-emerald-800" },
      { k: "社會", short: "社", icon: "⛵", act: "bg-[#FFF0C8] border-[#E5B05A] text-[#7A4A0A]", idle: "bg-white border-amber-200 text-amber-800" },
      { k: "英文", short: "英", icon: "🪄", act: "bg-[#E8DCF8] border-[#A788D9] text-[#432373]", idle: "bg-white border-purple-200 text-purple-800" },
      { k: "綜合", short: "綜", icon: "🌈", act: "bg-[#F3E5F5] border-[#C58FD9] text-[#5B1F70]", idle: "bg-white border-stone-200 text-stone-600" }
    ];
    const subjPillsHtml = subjMeta.map(sm => {
      const stb = getTreasureBonuses(sm.k === "綜合" ? "" : sm.k);
      const spct = Math.round(((stb.dmgMult || 1) - 1) * 100);
      const isAct = curSubj === sm.k;
      return `
        <button type="button" data-loadout-subj="${sm.k}" class="btn-loadout-subj sanrio-btn py-1.5 px-1 rounded-xl border-2 text-center transition-all ${isAct ? `${sm.act} shadow-2xs` : `${sm.idle} ${spct === 0 ? "opacity-75" : ""}`}">
          <div class="text-[11px] font-black leading-none flex items-center justify-center gap-0.5">${wIc(sm.icon, "w-3.5 h-3.5 inline-block object-contain")}${sm.short}</div>
          <div class="text-[10px] font-black mt-0.5 leading-none ${spct > 0 ? "" : "text-stone-400"}">+${spct}%</div>
        </button>`;
    }).join("");

    // Cap & active skill micro badges
    const capBadges = [];
    if (tb.resonance) capBadges.push(`<span class="px-2 py-0.5 rounded-full bg-purple-100 border border-purple-300 text-purple-900 text-[10px] font-black">${wc("✨ 同科共鳴 +10%", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</span>`);
    if (hitInternalCap) capBadges.push(`<span class="px-2 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-rose-800 text-[10px] font-black">火力已達 +65% 上限</span>`);
    if (tb.fiftyUses > 0) capBadges.push(`<span class="px-2 py-0.5 rounded-full ${tb.fiftyUses >= 5 ? "bg-amber-100 border-amber-400 text-amber-950" : "bg-white border-stone-200 text-stone-700"} border text-[10px] font-black">${wc(`✂️ 剪刀 ${tb.fiftyUses}/5${tb.fiftyUses >= 5 ? " 已達上限" : ""}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</span>`);
    if (tb.firstWrongShields > 0) capBadges.push(`<span class="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-black">${wc("🛡️ 首錯護盾", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</span>`);
    if (tb.eggBoostPct >= 50) capBadges.push(`<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-black">${wc("🥚 孵蛋 +50% 已達上限", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</span>`);
    if (tb.lootBagPct >= 30) capBadges.push(`<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-black">${wc("🎒 掉寶 +30% 已達上限", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</span>`);
    if (tb.ult4CinnBonus > 0) capBadges.push(`<span class="px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-[10px] font-black">${wc(`☁️ 大絕招攻 +${tb.ult4CinnBonus}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</span>`);

    // Layer 3: Equippable-Only Candidate Pool
    const poolSubjs = ["全部", "國語", "數學", "自然", "社會", "英文", "通用"];
    const poolRoles = [
      { k: "all", label: "全部" },
      { k: "atk", label: "推關火力" },
      { k: "guard", label: "護盾容錯" },
      { k: "farm", label: "星星孵蛋" },
      { k: "study", label: "提示重溫" }
    ];
    let candList = allEquippableOwned.filter(t => {
      if (eqPoolSubjFilter !== "全部" && t.subject !== eqPoolSubjFilter) return false;
      if (eqPoolRoleFilter !== "all" && t.roleTag !== eqPoolRoleFilter) return false;
      return true;
    });
    const rarRank = { mythic: 0, legendary: 1, rare: 2, common: 3 };
    candList.sort((a, b) => {
      const ea = eqIds.includes(a.id) ? 0 : 1;
      const eb = eqIds.includes(b.id) ? 0 : 1;
      if (ea !== eb) return ea - eb;
      const sa = (a.subject === curSubj) ? 0 : (a.subject === "通用" ? 1 : 2);
      const sb = (b.subject === curSubj) ? 0 : (b.subject === "通用" ? 1 : 2);
      if (sa !== sb) return sa - sb;
      return (rarRank[a.rarity] ?? 3) - (rarRank[b.rarity] ?? 3);
    });

    const candCardsHtml = candList.length ? candList.map(t => {
      const isEq = eqIds.includes(t.id);
      const isMythic = t.rarity === "mythic";
      const isLeg = t.rarity === "legendary";
      const rawSubjDmg = (t.dmgPct || 0) > 0 ? t.dmgPct : (t.skill === "crit25" ? (t.rarity === "legendary" ? 25 : 14) : 0);
      const effMixedDmg = (curSubj === "綜合" && rawSubjDmg > 0 && t.subject !== "通用") ? Math.round(rawSubjDmg / 3) : 0;
      const microTag = effMixedDmg > 0 ? `${String(t.subject || "").slice(0, 1)} +${rawSubjDmg}% → 綜+${effMixedDmg}%` : getTreasureMicroTag(t);
      const sk = TREASURE_SKILL_META[t.skill];
      const secondTag = (t.subject === "通用" && sk) ? sk.name : (t.roleTag ? getTreasureRoleLabel(t.roleTag) : "");
      const rarBadge = isMythic
        ? { lbl: wc("👑 神話", "w-3 h-3 inline-block object-contain align-[-2px] mr-0.5 shrink-0"), cls: "bg-gradient-to-r from-[#C8F0FF] via-[#E5D4FF] to-[#FFD6EB] text-[#3B2667] border-[#9E8CE8]" }
        : (isLeg
          ? { lbl: "傳說", cls: "bg-gradient-to-r from-[#FFE29E] to-[#FFC4DC] text-[#5C2A0E] border-[#E5A252]" }
          : (t.rarity === "rare"
            ? { lbl: "稀有", cls: "bg-[#D6F3E6] text-[#16543E] border-[#79C7A6]" }
            : { lbl: "普通", cls: "bg-[#F1EFEA] text-[#57534E] border-[#D6D1C7]" }));
      const baseRarBg = isMythic
        ? "border-[#A996EA] bg-gradient-to-br from-[#F0FAFF] via-[#F7F2FF] to-[#FFF2F8]"
        : (isLeg ? "border-[#F0BC74] bg-gradient-to-br from-[#FFFBF0] to-[#FFF2F7]" : (t.rarity === "rare" ? "border-[#A4DFC4] bg-[#F2FCF7]" : "border-[#E3DFD7] bg-[#FAF9F6]"));
      const cardBorder = isEq ? `${baseRarBg} ring-2 ring-[#E59BB5]` : baseRarBg;
      const tNameDisp = t.shortName || t.name;
      const tAdapt = (typeof getAdaptiveFontClass === "function") ? getAdaptiveFontClass(tNameDisp, "treasureCard") : "text-xs";
      return `
        <div data-open-tr-detail="${t.id}" class="relative p-2 rounded-2xl border-2 ${cardBorder} flex items-center gap-2 cursor-pointer hover:shadow-sm transition-all">
          ${isEq ? `<span class="absolute -top-2 right-2 px-2 py-0.5 rounded-full bg-[#FAD9E6] text-[#6E1F3F] border border-[#DF8EAA] text-[9.5px] font-black shadow-2xs">✓ 出戰中</span>` : ""}
          <div class="w-11 h-11 rounded-xl bg-white/90 border border-amber-100 flex items-center justify-center shrink-0">
            ${typeof renderTreasureIconHtml === "function" ? renderTreasureIconHtml(t, "w-10 h-10") : `<span class="text-2xl">${t.icon}</span>`}
          </div>
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center gap-1 min-w-0">
              <span class="font-black text-stone-800 truncate ${tAdapt}">${tNameDisp}</span>
              <span class="px-1.5 py-0 rounded-full border text-[9px] font-black shrink-0 ${rarBadge.cls}">${rarBadge.lbl}</span>
            </div>
            <div class="flex flex-wrap items-center gap-1">
              <span class="px-1.5 py-0.5 rounded-full ${t.subject === "通用" ? "bg-sky-100 text-sky-900 border-sky-200" : "bg-purple-100 text-purple-900 border-purple-200"} border text-[9.5px] font-black leading-none">${microTag}</span>
              ${secondTag && secondTag !== microTag ? `<span class="px-1.5 py-0.5 rounded-full bg-white text-stone-600 border border-stone-200 text-[9.5px] font-bold leading-none">${secondTag}</span>` : ""}
            </div>
          </div>
        </div>`;
    }).join("") : `
      <div class="col-span-2 py-6 text-center rounded-2xl bg-amber-50/50 border border-dashed border-amber-200 space-y-1">
        <div class="text-xs font-black text-amber-900">這個分類目前還沒有可出戰的寶物喔！</div>
        <div class="text-[11px] font-bold text-stone-500">可以切換其他科目或「全部」，或到關卡與星光扭蛋收集稀有／傳說寶物～</div>
      </div>`;

    tabBodyHtml = `
      <div class="space-y-2.5 mt-2">
        ${eqToastMsg ? `<div class="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-black text-center">${wc(eqToastMsg)}</div>` : ""}
        ${lastSlotMsg ? `<div class="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-black text-center">${lastSlotMsg}</div>` : ""}

        <!-- Layer 1: 4-Slot Loadout Bar + Quick Actions -->
        <div class="p-2.5 rounded-2xl bg-gradient-to-br from-[#FFF8FC] to-[#FFFDF7] border-2 border-[#F0C8D8] space-y-2 shadow-2xs">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="text-xs sm:text-sm font-black text-[#6E1F3F] whitespace-nowrap">${wc(`🧰 【${curSubj}】出戰槽（${eqIds.length}/${maxSlots} 格）`)}</div>
              ${curSubj === "綜合" ? `<span class="text-[10.5px] font-bold text-stone-500 whitespace-nowrap">單科寶物 1/3 生效・通用 100%</span>` : ""}
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <button id="btn-eq-smart-toggle" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] border border-[#DF8EAA] text-[#6E1F3F] text-xs font-black whitespace-nowrap">${wc("✨ 智慧出戰", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</button>
              <button id="btn-eq-clear-all" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white hover:bg-rose-50 border border-stone-300 text-stone-600 text-xs font-black whitespace-nowrap">全部卸下</button>
              <button id="btn-eq-copy-others" type="button" title="將通用寶物套用到其他科目" class="sanrio-btn px-2.5 py-1 rounded-full bg-white hover:bg-sky-50 border border-sky-200 text-sky-800 text-xs font-black whitespace-nowrap">套用他科</button>
            </div>
          </div>

          ${eqSmartOpen ? `
            <div class="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-white border border-pink-200">
              <button type="button" data-smart-mode="atk" class="btn-smart-apply sanrio-btn py-1.5 px-1 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 text-[11px] font-black text-center">${wc("🔥 推關火力", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</button>
              <button type="button" data-smart-mode="guard" class="btn-smart-apply sanrio-btn py-1.5 px-1 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-900 text-[11px] font-black text-center">${wc("🛡️ 穩穩過關", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</button>
              <button type="button" data-smart-mode="farm" class="btn-smart-apply sanrio-btn py-1.5 px-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-black text-center">${wc("🥚 星星孵蛋", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</button>
            </div>` : ""}

          ${pendingObj ? `
            <div class="px-2.5 py-1.5 rounded-xl bg-pink-100 border border-pink-300 flex items-center justify-between gap-2 text-[11px] font-black text-pink-900">
              <span class="truncate">請點下方 4 格其中一格，替換成「${pendingObj.shortName || pendingObj.name}」</span>
              <button id="btn-cancel-replace" type="button" class="px-2 py-0.5 rounded-full bg-white border border-pink-300 text-pink-700 text-[10px] shrink-0">取消</button>
            </div>` : ""}

          <div class="grid grid-cols-4 gap-1.5">${slotCardsHtml}</div>
        </div>

        <!-- Layer 2: 6-Subject Loadout Switcher & Firepower Focus + Passive Entry -->
        <div class="p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#EEDAB8] space-y-2">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="text-xs sm:text-sm font-black text-stone-800">
              ${wc(`🔥 ${curSubj}寶物火力：`, "w-4 h-4 inline-block object-contain align-[-2px]")}<span class="text-purple-700 text-sm sm:text-base">+${totalFirePct}%</span>
            </div>
            <button id="btn-toggle-passive-drawer" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-[10.5px] font-black whitespace-nowrap">${wc(`✨ 常駐收藏 (${passiveSum.count}/${passiveSum.totalPassive})`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")} ${eqPassiveOpen ? "▲" : "▼"}</button>
          </div>
          ${capBadges.length ? `<div class="flex flex-wrap gap-1">${capBadges.join("")}</div>` : ""}
          ${eqPassiveOpen ? `
            <div class="p-2 rounded-xl bg-emerald-50/75 border border-emerald-200 text-[11px] font-bold text-emerald-950 space-y-1">
              <div class="font-black">收藏即生效（不佔出戰格）：攻擊 +${passiveSum.atk}｜過關星星 +${passiveSum.starPct}%</div>
              <div class="text-stone-600">常駐微火力：國 +${passiveSum.dmgBySubj["國語"] || 0}%・數 +${passiveSum.dmgBySubj["數學"] || 0}%・自 +${passiveSum.dmgBySubj["自然"] || 0}%・社 +${passiveSum.dmgBySubj["社會"] || 0}%・英 +${passiveSum.dmgBySubj["英文"] || 0}%</div>
            </div>` : ""}
          <div class="grid grid-cols-6 gap-1">${subjPillsHtml}</div>
        </div>

        <!-- Layer 3: Equippable-Only Candidate Pool -->
        <div class="space-y-2">
          <div class="flex flex-wrap gap-1">
            ${poolSubjs.map(s => `<button type="button" data-pool-subj="${s}" class="btn-pool-subj px-2.5 py-1 rounded-full text-[11px] font-black border ${eqPoolSubjFilter === s ? "bg-[#FAD9E6] text-[#6E1F3F] border-[#DF8EAA]" : "bg-white text-stone-600 border-stone-200 hover:bg-pink-50"}">${s}</button>`).join("")}
          </div>
          <div class="flex flex-wrap gap-1">
            ${poolRoles.map(r => `<button type="button" data-pool-role="${r.k}" class="btn-pool-role px-2.5 py-0.5 rounded-full text-[10.5px] font-black border ${eqPoolRoleFilter === r.k ? "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]" : "bg-white text-stone-600 border-stone-200 hover:bg-sky-50"}">${r.label}</button>`).join("")}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${candCardsHtml}</div>
        </div>
      </div>`;
  } else {
    // ====== TAB 2: 完整百寶圖鑑 (125 件＋常駐總覽＋神話里程碑＋怪物圖鑑) ======
    const tbAll = getTreasureBonuses(dexFilter === "全部" ? "" : dexFilter);
    const subjects = ["全部", "國語", "數學", "自然", "社會", "英文", "通用"];
    const rarityMeta = {
      common: { label: "普通", cls: "bg-[#F1EFEA] text-[#57534E] border-[#D6D1C7]", card: "bg-[#FAF9F6] border-[#E3DFD7]", src: "⚪ 普通／菁英關掉落、或星光扭蛋" },
      rare: { label: "稀有", cls: "bg-[#D6F3E6] text-[#16543E] border-[#79C7A6]", card: "bg-[#F2FCF7] border-[#A4DFC4]", src: "🟢 菁英／英雄關掉落、或星光扭蛋" },
      legendary: { label: "傳說", cls: "bg-gradient-to-r from-[#FFE29E] to-[#FFC4DC] text-[#5C2A0E] border-[#E5A252]", card: "bg-gradient-to-br from-[#FFFBF0] to-[#FFF2F7] border-[#F0BC74]", src: "🌟 英雄關(7–8)與第 9 關大魔王限定" },
      mythic: { label: "神話", pillLabel: wc("👑 神話", "w-3 h-3 inline-block object-contain align-[-2px] mr-0.5 shrink-0"), cls: "bg-gradient-to-r from-[#C8F0FF] via-[#E5D4FF] to-[#FFD6EB] text-[#3B2667] border-[#9E8CE8] shadow-2xs ring-1 ring-[#D9CCFF]", card: "bg-gradient-to-br from-[#F0FAFF] via-[#F7F2FF] to-[#FFF2F8] border-[#A996EA] shadow-sm", src: wc("👑 該科 1–9 關全通＋傳說收藏＋試煉解鎖", "w-3 h-3 inline-block object-contain align-[-2px] mr-0.5 shrink-0") }
    };
    const subjMilestoneBar = (dexFilter !== "全部" && dexFilter !== "通用") ? (() => {
      const ms = getSubjectMilestoneBonuses(dexFilter);
      const steps = [
        { n: 5, label: "經驗+5%" },
        { n: 10, label: "攻擊+4" },
        { n: 15, label: "掉寶+5%" },
        { n: 20, label: "全對+15⭐" }
      ];
      return `
        <div class="p-2.5 rounded-2xl bg-sky-50 border border-sky-200 space-y-1.5">
          <div class="flex items-center justify-between text-xs font-black text-sky-900">
            <span>${wc(`🏅 ${dexFilter}學科收藏里程碑（已收 ${ms.count} / 21 件）`)}</span>
            <span class="text-[11px] text-purple-700">${wc("裝 2 顆同科即觸發 ✨共鳴", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</span>
          </div>
          <div class="grid grid-cols-4 gap-1.5 text-center">
            ${steps.map(st => {
              const ok = ms.count >= st.n;
              return `<div class="py-1 px-1 rounded-xl border text-[10px] font-black ${ok ? "bg-emerald-100 border-emerald-300 text-emerald-800" : "bg-white border-sky-100 text-stone-400"}">${wc(`${ok ? "✅" : "🔒"} ${st.n}顆 ${st.label}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</div>`;
            }).join("")}
          </div>
        </div>`;
    })() : "";

    let filtered = dexFilter === "全部" ? [...TREASURES] : TREASURES.filter(t => t.subject === dexFilter);
    const rarRank = { mythic: 0, legendary: 1, rare: 2, common: 3 };
    filtered.sort((a, b) => {
      const oa = ownedSet.has(a.id) ? 0 : 1;
      const ob = ownedSet.has(b.id) ? 0 : 1;
      if (oa !== ob) return oa - ob;
      return (rarRank[a.rarity] ?? 3) - (rarRank[b.rarity] ?? 3);
    });

    const filterOptionsHtml = subjects.map(s => {
      const cnt = s === "全部" ? (state.treasures || []).length : TREASURES.filter(t => t.subject === s && ownedSet.has(t.id)).length;
      const tot = s === "全部" ? TREASURES.length : TREASURES.filter(t => t.subject === s).length;
      return `<option value="${s}" ${dexFilter === s ? "selected" : ""}>${s}（${cnt}/${tot}）</option>`;
    }).join("");

    const visibleTreasures = filtered.slice(0, dexShowLimit);
    const remainTreasures = Math.max(0, filtered.length - visibleTreasures.length);
    const treasureHtml = visibleTreasures.map(t => {
      const owned = ownedSet.has(t.id);
      const rm = rarityMeta[t.rarity] || rarityMeta.common;
      const isEqItem = (typeof isTreasureEquippableObj === "function") ? isTreasureEquippableObj(t) : !!t.skill;
      const sk = isEqItem && t.skill ? TREASURE_SKILL_META[t.skill] : null;
      const mProg = (!owned && t.rarity === "mythic" && typeof getMythicUnlockProgress === "function") ? getMythicUnlockProgress(t.id) : null;
      const mythicClueRevealed = !!(mProg && (mProg.clueReady || (Array.isArray(state.mythicClueSentIds) && state.mythicClueSentIds.includes(t.id))));
      const mythicWhisperStage = !!(mProg && !mythicClueRevealed && mProg.whisperReady);
      const unownedSrcHtml = (t.rarity === "mythic" && mProg && !mythicClueRevealed)
        ? (mythicWhisperStage
            ? wc("✨ 小夥伴在小屋好像聊到這個寶物的傳聞喔！有空去聽聽看吧～", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")
            : wc("✨ 神秘星光封印中…繼續挑戰這科的冒險關卡，說不定會發現傳說線索喔！", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5"))
        : rm.src;
      const descTxt = (typeof formatTreasureText === "function") ? formatTreasureText(t.plainDesc || t.desc) : (t.plainDesc || t.desc);
      const canZoom = !!(owned && t.img);
      return `
        <div ${canZoom ? `data-open-tr-detail="${t.id}"` : ""} class="p-2.5 rounded-2xl border-2 flex items-start gap-2.5 ${owned ? (canZoom ? `${rm.card} cursor-pointer hover:shadow-md transition-shadow` : `${rm.card}`) : "bg-stone-100 border-stone-200 opacity-75"}">
          <div class="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${owned ? "bg-white/85 border border-amber-200" : "bg-stone-200/70"}">
            ${owned && typeof renderTreasureIconHtml === "function" ? renderTreasureIconHtml(t, "w-10 h-10") : `<span class="text-2xl">${owned ? t.icon : "❔"}</span>`}
          </div>
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center justify-between gap-1">
              <div class="font-black text-xs text-stone-800 truncate">${owned ? (t.shortName || t.name) : `未發現的${t.subject}${rm.label}寶物`}</div>
              <span class="px-1.5 py-0.5 rounded-full text-[9.5px] font-black border shrink-0 ${rm.cls}">${rm.pillLabel || rm.label}</span>
            </div>
            <div class="text-[11px] font-bold ${owned ? "text-stone-600" : (mythicWhisperStage ? "text-purple-700" : "text-stone-400")} leading-snug">${owned ? descTxt : unownedSrcHtml}</div>
            ${owned ? `<div class="flex flex-wrap items-center gap-1">
              ${isEqItem && sk ? `<span class="px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-purple-200 text-[9.5px] font-black">${wc(`${sk.icon} 可出戰・${sk.name}`, "w-3 h-3 inline-block object-contain align-[-1px]")}</span>` : `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200 text-[9.5px] font-black">${wc("✨ 收藏即生效", "w-3 h-3 inline-block object-contain align-[-1px]")}</span>`}
            </div>` : (mProg && mythicClueRevealed ? `<div class="pt-1.5 space-y-1">
              <div class="flex items-center gap-1.5">
                <div class="grid grid-cols-3 gap-1 flex-1">
                  ${mProg.steps.map(st => `<div class="h-1.5 rounded-full ${st.ok ? "bg-emerald-400" : "bg-stone-300"}"></div>`).join("")}
                </div>
                <span class="text-[9.5px] font-black ${mProg.doneCount >= 2 ? "text-amber-700" : "text-stone-500"} shrink-0">進度 ${mProg.doneCount}/3</span>
              </div>
              <div class="space-y-0.5">${mProg.steps.map(st => `<div class="text-[10px] font-bold ${st.ok ? "text-emerald-700" : "text-stone-500"}">${wc(`${st.ok ? "✅" : "🔒"} ${st.label}`, "w-3 h-3 inline-block object-contain align-[-1px]")}</div>`).join("")}</div>
            </div>` : "")}
          </div>
        </div>`;
    }).join("");

    const isMonsterMet = (st) => {
      const dm = state && state.defeatedMonsters;
      if (Array.isArray(dm)) return dm.includes(st.id) || dm.includes(st.monsterName);
      if (dm && typeof dm === "object") {
        if ((dm[st.monsterName] || 0) > 0 || (dm[st.id] || 0) > 0) return true;
      }
      return Array.isArray(state && state.clearedStages) && state.clearedStages.includes(st.id);
    };
    const metMonsterCount = STAGES.filter(isMonsterMet).length;
    const monsterHtml = dexMonsterOpen ? STAGES.map(st => {
      const met = isMonsterMet(st);
      const isBoss = Number(st.stageNum) === 9 || st.isFinalBoss;
      return `
        <div class="p-2.5 rounded-2xl border-2 flex items-center gap-2.5 ${met ? (isBoss ? "bg-rose-50 border-rose-300" : "bg-sky-50/70 border-sky-200") : "bg-stone-100 border-stone-200 opacity-60"}">
          <div class="w-11 h-11 rounded-xl bg-white border border-stone-200 flex items-center justify-center overflow-hidden shrink-0">
            ${met ? `<img src="${st.monsterImg}" alt="${st.monsterName}" loading="lazy" decoding="async" class="w-10 h-10 object-contain" />` : `<span class="text-xl">❓</span>`}
          </div>
          <div class="min-w-0 flex-1">
            <div class="font-black text-xs text-stone-800 truncate">${met ? st.monsterName : "未知的小怪獸"}</div>
            <div class="text-[11px] font-bold text-stone-500 truncate">${st.subject}・${st.short}</div>
          </div>
        </div>`;
    }).join("") : "";

    const loadMoreBtnHtml = remainTreasures > 0
      ? `<div class="pt-1 flex justify-center">
           <button id="btn-dex-load-more" type="button" class="sanrio-btn px-4 py-2 rounded-full bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 text-xs font-black shadow-2xs">⬇️ 顯示更多寶物（已顯示 ${visibleTreasures.length}/${filtered.length}，還有 ${remainTreasures} 件）</button>
         </div>`
      : "";

    tabBodyHtml = `
      <div class="space-y-3 mt-2">
        <div class="p-3 rounded-2xl bg-gradient-to-r from-amber-50 to-pink-50 border-2 border-amber-200 grid grid-cols-3 gap-2 text-center">
          <div><div class="text-[10.5px] text-stone-500 font-bold">${wc("⚔️ 圖鑑總攻擊", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</div><div class="text-base font-black text-rose-600">+${tbAll.atkBonus}</div></div>
          <div><div class="text-[10.5px] text-stone-500 font-bold">${wc("⭐ 圖鑑星星加成", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</div><div class="text-base font-black text-amber-600">+${tbAll.starPct}%</div></div>
          <div><div class="text-[10.5px] text-stone-500 font-bold">${wc("✨ 常駐收藏", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</div><div class="text-base font-black text-emerald-700">${passiveSum.count}/${passiveSum.totalPassive}</div></div>
        </div>
        ${subjMilestoneBar}
        <div class="flex items-center gap-2">
          <label for="sel-dex-subj" class="text-xs font-black text-[#7A4A0A] whitespace-nowrap shrink-0">科目</label>
          <select id="sel-dex-subj" aria-label="篩選百寶圖鑑科目" class="flex-1 min-w-0 h-10 px-3 rounded-2xl border-2 border-[#E8C589] bg-white text-sm font-black text-[#7A4A0A] focus:outline-none focus:border-[#D9A24B] shadow-2xs">
            ${filterOptionsHtml}
          </select>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${treasureHtml}</div>
        ${loadMoreBtnHtml}
        <div class="pt-1">
          <button id="btn-dex-toggle-monsters" type="button" class="sanrio-btn w-full py-2 px-3 rounded-2xl bg-pink-50 hover:bg-pink-100 border-2 border-pink-200 text-pink-800 text-xs sm:text-sm font-black flex items-center justify-between">
            <span>${wc(`👾 可愛怪物圖鑑（已遇見 ${metMonsterCount}/${STAGES.length}）`)}</span>
            <span>${dexMonsterOpen ? "▲ 收合" : "▼ 展開"}</span>
          </button>
          ${dexMonsterOpen ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">${monsterHtml}</div>` : ""}
        </div>
      </div>`;
  }

  showModal("📖 冒險手冊｜寶物換裝＆百寶圖鑑", `
    ${getBookHubBar("dex")}
    ${mythicUnlockBanner}
    ${mainTabsHtml}
    ${tabBodyHtml}
  `, false, { closeLabel: "🗺️ 返回地圖" });

  // Clear one-shot toast after render
  eqToastMsg = "";
  bindBookHubBar();

  const btnMainEq = document.getElementById("btn-dex-maintab-equip");
  const btnMainDex = document.getElementById("btn-dex-maintab-dex");
  if (btnMainEq) btnMainEq.onclick = () => { SFX.click(); eqPendingReplaceTid = ""; dexMainTab = "equip"; openCollectionModal(); };
  if (btnMainDex) btnMainDex.onclick = () => { SFX.click(); eqPendingReplaceTid = ""; dexMainTab = "dex"; dexShowLimit = 24; dexMonsterOpen = false; openCollectionModal(); };

  // Tab 1 bindings
  const smartToggle = document.getElementById("btn-eq-smart-toggle");
  if (smartToggle) smartToggle.onclick = () => { SFX.click(); eqSmartOpen = !eqSmartOpen; openCollectionModal(); };

  document.querySelectorAll(".btn-smart-apply").forEach(btn => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-smart-mode") || "atk";
      const labelMap = { atk: "推關火力", guard: "穩穩過關", farm: "星星孵蛋" };
      SFX.win();
      if (typeof autoEquipSubjectLoadout === "function") autoEquipSubjectLoadout(eqLoadoutSubj, mode);
      eqSmartOpen = false;
      eqPendingReplaceTid = "";
      eqToastMsg = `✨ 已套用【${eqLoadoutSubj}｜${labelMap[mode] || "智慧出戰"}】！`;
      openCollectionModal();
    });
  });

  const clearAllBtn = document.getElementById("btn-eq-clear-all");
  if (clearAllBtn) clearAllBtn.onclick = () => {
    SFX.click();
    if (typeof setEquippedIdsForSubject === "function") setEquippedIdsForSubject(eqLoadoutSubj, []);
    saveState();
    eqPendingReplaceTid = "";
    eqToastMsg = `已清空【${eqLoadoutSubj}】出戰裝備槽`;
    openCollectionModal();
  };

  const copyOthersBtn = document.getElementById("btn-eq-copy-others");
  if (copyOthersBtn) copyOthersBtn.onclick = () => {
    SFX.win();
    const res = (typeof copyLoadoutToOtherSubjects === "function") ? copyLoadoutToOtherSubjects(eqLoadoutSubj) : { copiedGeneralCount: 0 };
    eqPendingReplaceTid = "";
    eqToastMsg = res.copiedGeneralCount > 0
      ? `✨ 已將 ${res.copiedGeneralCount} 件通用寶物套用到其餘科目（自動保留各科專武）！`
      : `提示：【${eqLoadoutSubj}】目前沒有通用寶物可跨科複製（各科專武已自動保護）`;
    openCollectionModal();
  };

  const cancelRepBtn = document.getElementById("btn-cancel-replace");
  if (cancelRepBtn) cancelRepBtn.onclick = () => { SFX.click(); eqPendingReplaceTid = ""; openCollectionModal(); };

  document.querySelectorAll(".btn-eq-slot").forEach(btn => {
    btn.addEventListener("click", () => {
      const slotIdx = Number(btn.getAttribute("data-slot-idx"));
      const slotTid = btn.getAttribute("data-slot-tid");
      if (eqPendingReplaceTid) {
        const cur = (typeof getEquippedIdsForSubject === "function") ? [...getEquippedIdsForSubject(eqLoadoutSubj, false)] : [];
        const newT = TREASURES.find(x => x.id === eqPendingReplaceTid);
        if (slotIdx >= 0 && slotIdx < cur.length) {
          cur[slotIdx] = eqPendingReplaceTid;
          if (typeof setEquippedIdsForSubject === "function") setEquippedIdsForSubject(eqLoadoutSubj, cur);
          saveState();
          SFX.win();
          eqToastMsg = `✨ 已替換為「${newT ? (newT.shortName || newT.name) : ""}」！`;
        }
        eqPendingReplaceTid = "";
        openCollectionModal();
      } else if (slotTid) {
        SFX.click();
        openTreasureDetailModal(slotTid, eqLoadoutSubj);
      }
    });
  });

  const passiveToggle = document.getElementById("btn-toggle-passive-drawer");
  if (passiveToggle) passiveToggle.onclick = () => { SFX.click(); eqPassiveOpen = !eqPassiveOpen; openCollectionModal(); };

  document.querySelectorAll(".btn-loadout-subj").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      eqLoadoutSubj = btn.getAttribute("data-loadout-subj") || "國語";
      eqPoolSubjFilter = (eqLoadoutSubj === "綜合") ? "全部" : eqLoadoutSubj;
      eqPendingReplaceTid = "";
      openCollectionModal();
    });
  });

  document.querySelectorAll(".btn-pool-subj").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      eqPoolSubjFilter = btn.getAttribute("data-pool-subj") || "全部";
      openCollectionModal();
    });
  });

  document.querySelectorAll(".btn-pool-role").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      eqPoolRoleFilter = btn.getAttribute("data-pool-role") || "all";
      openCollectionModal();
    });
  });

  document.querySelectorAll(".btn-unlock-slot").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetSlot = Number(btn.getAttribute("data-unlock-slot"));
      const cost = TREASURE_SLOT_COSTS[targetSlot] || 3500;
      if ((state.stars || 0) < cost) {
        SFX.hit();
        lastSlotMsg = `⚠️ 星星不足！解鎖第 ${targetSlot} 格需要 ${cost.toLocaleString()} ⭐（目前還差 ${(cost - (state.stars || 0)).toLocaleString()} ⭐）`;
        openCollectionModal();
        return;
      }
      lastSlotMsg = "";
      state.stars -= cost;
      state.treasureSlots = Math.max(getUnlockedTreasureSlots(), targetSlot);
      saveState();
      renderHUD();
      SFX.win();
      eqToastMsg = `✨ 成功解鎖第 ${targetSlot} 格出戰裝備槽！`;
      openCollectionModal();
    });
  });

  document.querySelectorAll("[data-open-tr-detail]").forEach(card => {
    card.addEventListener("click", () => {
      const tid = card.getAttribute("data-open-tr-detail");
      if (!tid) return;
      SFX.click();
      openTreasureDetailModal(tid, eqLoadoutSubj);
    });
  });

  const selDexSubj = document.getElementById("sel-dex-subj");
  if (selDexSubj) {
    selDexSubj.addEventListener("change", () => {
      SFX.click();
      dexFilter = selDexSubj.value || "全部";
      dexShowLimit = 24;
      openCollectionModal();
    });
  }

  const loadMoreBtn = document.getElementById("btn-dex-load-more");
  if (loadMoreBtn) loadMoreBtn.onclick = () => {
    SFX.click();
    dexShowLimit += 24;
    openCollectionModal();
  };

  const toggleMonstersBtn = document.getElementById("btn-dex-toggle-monsters");
  if (toggleMonstersBtn) toggleMonstersBtn.onclick = () => {
    SFX.click();
    dexMonsterOpen = !dexMonsterOpen;
    openCollectionModal();
  };
}
let achCatFilter = "全部";
let starHubTab = "gacha";

function syncAchievements() {
  if (!state.achievements) state.achievements = [];
  const newly = [];
  ACHIEVEMENTS.forEach(a => {
    if (!state.achievements.includes(a.id) && a.check(state)) {
      state.achievements.push(a.id);
      newly.push(a);
    }
  });
  if (newly.length > 0) saveState();
  return newly;
}

function getUnclaimedAchievements() {
  const claimed = state.claimedAchievements || [];
  return ACHIEVEMENTS.filter(a => (state.achievements || []).includes(a.id) && !claimed.includes(a.id));
}

function openAchievementsModal() {
  syncAchievements();
  const claimed = state.claimedAchievements || [];
  const unclaimed = getUnclaimedAchievements();
  const unclaimedTotal = unclaimed.reduce((acc, a) => acc + a.reward, 0);

  const cats = ["全部", "冒險通關", "戰鬥技巧", "收集養成", "寵物小屋", "圖書館探索", "習慣複習", "挑戰模式"];
  const _achWc = (txt, cls = "w-4 h-4 inline-block object-contain align-[-3px] shrink-0") =>
    (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(txt, cls) : txt;
  const _achIc = (tok, cls = "w-4 h-4 inline-block object-contain shrink-0") =>
    (typeof renderStickerIconHtml === "function") ? renderStickerIconHtml(tok, cls) : tok;
  const tierStyle = {
    bronze:  { label: `${_achIc("🥉", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0 sepia-[.35] saturate-150")}銅牌`, badge: "bg-amber-100 text-amber-800 border-amber-300" },
    silver:  { label: `${_achIc("🥈", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0 grayscale brightness-105")}銀牌`, badge: "bg-slate-100 text-slate-700 border-slate-300" },
    gold:    { label: `${_achIc("🥇", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0")}金牌`, badge: "bg-yellow-100 text-amber-900 border-yellow-400" },
    diamond: { label: `${_achIc("💎", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0")}鑽石`, badge: "bg-gradient-to-r from-sky-100 to-purple-100 text-purple-900 border-purple-300" }
  };

  const filtered = achCatFilter === "全部" ? ACHIEVEMENTS : ACHIEVEMENTS.filter(a => a.cat === achCatFilter);
  // Sort: unclaimed (2) -> in-progress/locked (1) -> already claimed (0) so claimed sinks to bottom
  const sorted = [...filtered].sort((a, b) => {
    const aUn = (state.achievements || []).includes(a.id);
    const bUn = (state.achievements || []).includes(b.id);
    const aCl = claimed.includes(a.id);
    const bCl = claimed.includes(b.id);
    const score = (un, cl) => (un && !cl) ? 2 : (!un ? 1 : 0);
    return score(bUn, bCl) - score(aUn, aCl);
  });

  const catOptionsHtml = cats.map(c => {
    const list = c === "全部" ? ACHIEVEMENTS : ACHIEVEMENTS.filter(a => a.cat === c);
    const doneN = list.filter(a => (state.achievements || []).includes(a.id)).length;
    return `<option value="${c}" ${achCatFilter === c ? "selected" : ""}>${c}（${doneN}/${list.length}）</option>`;
  }).join("");

  const listHtml = sorted.map(a => {
    const unlocked = (state.achievements || []).includes(a.id);
    const isClaimed = claimed.includes(a.id);
    const ts = tierStyle[a.tier] || tierStyle.bronze;
    let actionHtml = `<span class="inline-flex items-center gap-0.5 text-xs font-black px-2.5 py-1 rounded-full bg-stone-200/90 text-stone-600 shrink-0 whitespace-nowrap">+${a.reward}${_achIc("⭐", "w-3.5 h-3.5 inline-block object-contain ml-0.5 shrink-0")}</span>`;
    if (unlocked && !isClaimed) {
      actionHtml = `<button data-claim-ach="${a.id}" class="ach-claim-btn sanrio-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 border border-rose-300 text-rose-900 text-xs font-black shrink-0 whitespace-nowrap">${_achWc(`🎁 領取 +${a.reward}⭐`, "w-3.5 h-3.5 inline-block object-contain shrink-0")}</button>`;
    } else if (unlocked && isClaimed) {
      actionHtml = `<span class="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 shrink-0 whitespace-nowrap">${_achWc("✅ 已領取", "w-3.5 h-3.5 inline-block object-contain shrink-0")}</span>`;
    }
    return `
      <div class="p-3 rounded-2xl border-2 ${unlocked ? (isClaimed ? "bg-emerald-50/70 border-emerald-300" : "bg-amber-50 border-amber-400") : "bg-stone-50 border-stone-200 opacity-75"} flex items-center justify-between gap-2.5">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 flex items-center justify-center shrink-0 text-2xl">${unlocked ? _achIc(a.icon, "w-7 h-7 object-contain") : _achIc("🔒", "w-7 h-7 object-contain opacity-80")}</div>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-sm font-black">${a.title}</span>
              <span class="inline-flex items-center text-[10px] font-black px-1.5 py-0.5 rounded-full border ${ts.badge}">${ts.label}</span>
            </div>
            <div class="text-xs text-stone-600 mt-0.5">${a.desc}</div>
          </div>
        </div>
        ${actionHtml}
      </div>
    `;
  }).join("");

  showModal("📖 冒險手冊｜成就勳章", `
    ${getBookHubBar("ach")}
    <div class="space-y-2.5 mt-2">
      <div class="p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-200 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs sm:text-sm font-black text-emerald-900 leading-snug min-w-0">
            ${_achWc(`🎯 共 ${ACHIEVEMENTS.length} 項成就（總獎金 ${ACHIEVEMENTS.reduce((s, a) => s + a.reward, 0).toLocaleString()} ⭐）`, "w-4 h-4 inline-block object-contain align-[-3px] shrink-0")}
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-xs font-black whitespace-nowrap shrink-0 border ${unclaimed.length > 0 ? "bg-rose-100 text-rose-800 border-rose-300" : "bg-white text-emerald-800 border-emerald-200"}">待領取 ${unclaimed.length} 項</span>
        </div>
        ${unclaimed.length > 0 ? `
          <button id="btn-claim-all-ach" class="sanrio-btn w-full py-1.5 px-3.5 rounded-xl bg-rose-100 hover:bg-rose-200 border border-rose-300 text-rose-900 text-xs font-black inline-flex items-center justify-center gap-1">
            ${_achWc(`🎁 一鍵領取全部 (+${unclaimedTotal} ⭐)`, "w-4 h-4 inline-block object-contain shrink-0")}
          </button>
        ` : ""}
      </div>
      <div class="flex items-center gap-2">
        <label for="sel-ach-cat" class="text-xs font-black text-emerald-900 whitespace-nowrap shrink-0">分類</label>
        <select id="sel-ach-cat" aria-label="篩選成就分類" class="flex-1 min-w-0 h-10 px-3 rounded-2xl border-2 border-emerald-200 bg-white text-sm font-black text-emerald-900 focus:outline-none focus:border-emerald-400 shadow-2xs">
          ${catOptionsHtml}
        </select>
      </div>
      <div class="space-y-2">${listHtml}</div>
    </div>
  `, false, { closeLabel: "🗺️ 返回地圖" });

  bindBookHubBar();
  const selAchCat = document.getElementById("sel-ach-cat");
  if (selAchCat) {
    selAchCat.addEventListener("change", () => {
      SFX.click();
      achCatFilter = selAchCat.value || "全部";
      openAchievementsModal();
    });
  }

  const claimAllBtn = document.getElementById("btn-claim-all-ach");
  if (claimAllBtn) {
    claimAllBtn.addEventListener("click", () => {
      SFX.win();
      if (!state.claimedAchievements) state.claimedAchievements = [];
      unclaimed.forEach(a => {
        if (!state.claimedAchievements.includes(a.id)) {
          state.claimedAchievements.push(a.id);
          state.stars += a.reward;
        }
      });
      if (typeof confetti === "function") confetti({ particleCount: 60, spread: 70, origin: { y: 0.5 } });
      saveState();
      renderHUD();
      openAchievementsModal();
    });
  }

  document.querySelectorAll(".ach-claim-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const aid = btn.getAttribute("data-claim-ach");
      const a = ACHIEVEMENTS.find(x => x.id === aid);
      if (!a) return;
      if (!state.claimedAchievements) state.claimedAchievements = [];
      if (!state.claimedAchievements.includes(aid)) {
        SFX.win();
        state.claimedAchievements.push(aid);
        state.stars += a.reward;
        saveState();
        renderHUD();
        openAchievementsModal();
      }
    });
  });
}

// ====== STAR HUB: GACHA (300 / 3000) + PARENT VOUCHERS + TRAINING ======
let lastGachaMsg = "";
let lastArtGachaMsg = "";
let gachaSubjectFilter = "全部";

function ensureParentVouchers() {
  if (!state) return { rewards: [], vouchers: [] };
  if (!Array.isArray(state.customRewards)) {
    state.customRewards = [];
  } else {
    state.customRewards = state.customRewards.filter(Boolean).map((r, i) => ({
      id: r.id || ("rw_" + i),
      icon: r.icon || "🎀",
      name: String(r.name || "親子小約定"),
      price: Math.max(100, Number(r.price) || 1000),
      enabled: r.enabled !== false,
      repeatable: r.repeatable !== false,
      note: String(r.note || "")
    }));
  }
  if (!Array.isArray(state.redeemedVouchers)) {
    state.redeemedVouchers = [];
  } else {
    state.redeemedVouchers = state.redeemedVouchers.filter(Boolean).map((v, i) => {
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
  return { rewards: state.customRewards, vouchers: state.redeemedVouchers };
}

let _pendingVoucherConfirmId = "";
let _voucherRedeemLock = false;

function openStarHubModal() {
  const tb = getTreasureBonuses();
  const unownedCount = TREASURES.length - tb.ownedCount;
  const tr = state.training || { ultLv: 0, atkLv: 0, shieldLv: 0 };
  const { rewards, vouchers } = ensureParentVouchers();

  const tabBtn = (id, label, iconImg = "") => `
    <button data-hub-tab="${id}" class="hub-tab-btn sanrio-btn flex-1 py-2 px-2.5 rounded-2xl border-2 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 ${starHubTab === id ? "bg-amber-100 border-amber-300 text-amber-950 shadow-2xs" : "bg-white border-pink-200 text-stone-700 hover:bg-pink-50"}">${iconImg ? `<img src="${iconImg}" alt="" class="w-5 h-5 object-contain shrink-0" />` : ""}<span class="truncate">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(label, "w-4 h-4 inline-block object-contain align-[-3px] mx-0.5") : label}</span></button>
  `;

  let contentHtml = "";
  if (starHubTab === "gacha") {
    const gachaPoolAll = TREASURES.filter(t => t.rarity !== "legendary" && t.rarity !== "mythic");
    const gachaPoolOwned = gachaPoolAll.filter(t => (state.treasures || []).includes(t.id));
    const gachaPoolSubj = gachaSubjectFilter === "全部" ? gachaPoolAll : gachaPoolAll.filter(t => t.subject === gachaSubjectFilter);
    const unownedSubjCR = gachaPoolSubj.filter(t => !(state.treasures || []).includes(t.id));
    const allCRFull = gachaPoolOwned.length >= gachaPoolAll.length;
    const _mkSubjBtn = (s) => `
      <button data-gacha-subj="${s}" class="gacha-subj-btn min-w-[68px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-black border transition-all ${gachaSubjectFilter === s ? "bg-purple-100 text-purple-900 border-purple-300 shadow-2xs" : "bg-white text-stone-700 border-purple-200 hover:bg-purple-50"}">${s}</button>
    `;
    const subjBtns = `
      <div class="flex flex-wrap justify-center gap-2">${["全部", "國語", "數學", "自然"].map(_mkSubjBtn).join("")}</div>
      <div class="flex flex-wrap justify-center gap-2">${["社會", "英文", "通用"].map(_mkSubjBtn).join("")}</div>
    `;

    contentHtml = `
      <div class="p-4 rounded-2xl bg-[#FFFDF9] border-2 border-[#E4D5F2] text-center space-y-2.5 shadow-2xs">
        <img src="./assets/images/${allCRFull ? "icon_mail_gift.webp" : "star_gacha_machine.webp"}?v=6.27.3" alt="星光扭蛋機" class="w-36 h-36 sm:w-44 sm:h-44 mx-auto object-contain" style="filter:drop-shadow(0 3px 6px rgba(95,60,85,0.14));" />
        <div class="text-base font-black text-purple-900">
          ${(() => {
            if (allCRFull) return `星光驚喜道具池（普／稀 ${gachaPoolAll.length} 件全收集！）`;
            const subjOwnedCnt = gachaPoolSubj.filter(t => (state.treasures || []).includes(t.id)).length;
            if (gachaSubjectFilter === "全部") return `學科星光扭蛋機（普／稀 ${gachaPoolOwned.length} / ${gachaPoolAll.length} 件）`;
            const fullTag = subjOwnedCnt >= gachaPoolSubj.length ? "・已集滿✨" : "";
            return `${gachaSubjectFilter}星光扭蛋機（普／稀 ${subjOwnedCnt} / ${gachaPoolSubj.length} 件${fullTag}）`;
          })()}
        </div>
        <p class="text-xs text-stone-600 leading-snug">
          ${allCRFull
            ? "普／稀寶物已集齊！每次 300 ⭐ 必得 2 個道具＋🥚孵蛋+3＋星光友誼+15！"
            : "指定學科抽<strong>普／稀寶物</strong>（傳說限英雄／魔王關），重複換道具或孵蛋＋40⭐！"}
        </p>
        ${!allCRFull ? `<div class="space-y-1.5 py-0.5">${subjBtns}</div>` : ""}
        ${lastGachaMsg ? `<div class="p-3 rounded-xl bg-white border-2 border-amber-300 text-xs sm:text-sm font-black text-amber-900">${lastGachaMsg}</div>` : ""}
        ${(() => {
          const td = getTodayStr();
          const gd = (state.gachaDiscountDaily && state.gachaDiscountDaily.date === td) ? state.gachaDiscountDaily : { date: td, used: 0 };
          const discCap = getCollectionBonuses().gachaDiscountCap || 3;
          const leftDisc = Math.max(0, discCap - (gd.used || 0));
          return `
            <button id="btn-gacha-quiz-200" ${leftDisc <= 0 ? "disabled" : ""} class="sanrio-btn w-full p-3 rounded-2xl font-black text-sm shadow-2xs ${leftDisc > 0 ? "bg-gradient-to-r from-[#D3EFE3] to-[#C6EAE4] hover:from-[#C3E7D8] hover:to-[#B5E2DA] border-2 border-[#7EC1AC] text-[#1D5B49]" : "bg-stone-200 text-stone-500 cursor-not-allowed"}">
              ${leftDisc > 0 ? `🧠 知識 7 折抽（答對 1 題只要 200 ⭐・稀有率提升！今日剩 ${leftDisc}/${discCap} 次）` : `✅ 今日 ${discCap} 次知識 7 折抽已用完（明天再來！）`}
            </button>`;
        })()}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button id="btn-gacha-300" class="sanrio-btn p-3 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#F9D3E2] hover:from-[#F9D2E1] hover:to-[#F6C3D7] border-2 border-[#E398B4] text-[#7D2B4C] font-black text-sm shadow-2xs">
            ${allCRFull ? "🎁 抽驚喜道具箱（300 ⭐）" : `🎲 ${gachaSubjectFilter}單抽（300 ⭐）`}
          </button>
          <button id="btn-gacha-3000" ${unownedSubjCR.length === 0 ? "disabled" : ""} class="sanrio-btn p-3 rounded-2xl font-black text-sm shadow-2xs ${unownedSubjCR.length === 0 ? "bg-stone-200 text-stone-500 cursor-not-allowed" : "bg-gradient-to-r from-[#FDECC8] to-[#FCE0D8] hover:from-[#FBE2B0] hover:to-[#FAD2C7] border-2 border-[#E4AE72] text-[#7A4212]"}">
            ${unownedSubjCR.length === 0 ? `👑 ${gachaSubjectFilter}普／稀已集齊！` : `🌟 ${gachaSubjectFilter}必中新寶（1,800 ⭐）`}
          </button>
        </div>
      </div>
    `;
  } else if (starHubTab === "art") {
    const ownedArts = state.ownedArts || [];
    const unownedArts = ART_CARDS.filter(a => !ownedArts.includes(a.id));
    const gachaIds = new Set(ART_CARDS.map(a => a.id));
    const allOwnedWallArts = (typeof getAllOwnedWallArts === "function")
      ? getAllOwnedWallArts()
      : ART_CARDS.filter(a => ownedArts.includes(a.id));
    const specialOwnedArts = allOwnedWallArts.filter(a => !gachaIds.has(a.id));
    const curWallObj = (typeof resolveWallArtObj === "function") ? resolveWallArtObj(state.wallArt) : null;
    const curWallId = curWallObj ? curWallObj.id : (state.wallArt || "");
    const rarityStyle = {
      R: "bg-sky-100 text-sky-700 border-sky-300",
      SR: "bg-purple-100 text-purple-700 border-purple-300",
      SSR: "bg-gradient-to-r from-amber-200 to-pink-200 text-rose-700 border-amber-400"
    };
    const renderOwnedArtCard = (a) => {
      const isWall = curWallId === a.id;
      const aRar = (typeof getPetRarityMeta === "function")
        ? getPetRarityMeta(a.rarity, { isMemorial: a.rarity === "紀念" })
        : { label: a.rarity, badgeCls: rarityStyle[a.rarity] || "" };
      return `
        <div class="p-2.5 rounded-2xl border-2 ${isWall ? "border-[#E59BB5] bg-[#FFF5F9]" : "border-pink-200 bg-white"} space-y-1.5">
          <div class="relative aspect-[4/3] rounded-xl overflow-hidden border border-pink-100 cursor-pointer art-zoom-btn ${a.rarity === "紀念" ? "bg-[#FFFDF9]" : ""}" data-art-id="${a.id}">
            <img referrerpolicy="no-referrer" loading="lazy" decoding="async" src="${a.img}" alt="${a.title}" class="w-full h-full ${a.rarity === "紀念" ? "object-contain p-1" : "object-cover"}" />
            <span class="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-black ${aRar.badgeCls}">${aRar.label}</span>
          </div>
          <div class="text-xs font-black text-stone-800 truncate">${typeof renderWallArtTitleHtml === "function" ? renderWallArtTitleHtml(a) : a.title}</div>
          <div class="flex gap-1">
            <button data-art-id="${a.id}" class="art-zoom-btn sanrio-btn flex-1 py-1 rounded-lg bg-[#E8F4FA] hover:bg-[#D5EAF5] border border-[#B5D6E8] text-[#1A5276] text-[11px] font-black inline-flex items-center justify-center gap-1"><img src="./assets/images/icons/icon_ui_search.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0 pointer-events-none select-none" /><span>欣賞</span></button>
            <button data-wall-art="${a.id}" class="art-wall-btn sanrio-btn flex-1 py-1 rounded-lg text-[11px] font-black inline-flex items-center justify-center gap-1 ${isWall ? "bg-[#FCE1EC] border border-[#E39BB8] text-[#7D2B4C]" : "bg-[#FFF4D6] hover:bg-[#FDE8B4] border border-[#E3C17A] text-[#6E3B09]"}"><img src="./assets/images/icons/icon_park_art.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0" /><span>${isWall ? "展示中" : "掛小屋"}</span></button>
          </div>
        </div>
      `;
    };
    const albumCards = ART_CARDS.map(a => {
      const has = ownedArts.includes(a.id);
      if (!has) {
        const aRar = (typeof getPetRarityMeta === "function")
          ? getPetRarityMeta(a.rarity, { isMemorial: a.rarity === "紀念" })
          : { label: a.rarity, badgeCls: rarityStyle[a.rarity] || "" };
        return `
          <div class="p-3 rounded-2xl border-2 border-dashed border-pink-200 bg-stone-50 text-center space-y-1.5 opacity-80">
            <div class="aspect-[4/3] rounded-xl bg-gradient-to-br from-pink-100/70 to-purple-100/70 flex flex-col items-center justify-center text-stone-400">
              <img src="${ASSETS.iconModalLock}" alt="未解鎖" loading="lazy" decoding="async" class="w-11 h-11 mx-auto object-contain drop-shadow-sm" />
              <span class="text-[11px] font-black mt-1">${aRar.label} 神秘插畫卡</span>
            </div>
            <div class="text-xs font-black text-stone-400">？？？</div>
          </div>
        `;
      }
      return renderOwnedArtCard(a);
    }).join("");
    const specialCardsHtml = specialOwnedArts.length > 0 ? `
      <div class="pt-1 space-y-2">
        <div class="flex items-center justify-between px-1">
          <div class="text-xs font-black text-amber-900 inline-flex items-center gap-1.5"><img src="./assets/images/icons/icon_mono_crown.webp" alt="" class="w-4 h-4 object-contain shrink-0 pointer-events-none select-none" /><span>榮譽＆紀念珍藏（${specialOwnedArts.length} 張）</span></div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">${specialOwnedArts.map(renderOwnedArtCard).join("")}</div>
      </div>
    ` : "";
    const allArtMsClaimed = [4, 8].every(n => (state.artMilestonesClaimed || []).includes(n));
    const milestoneHtml = allArtMsClaimed
      ? `<div class="px-3 py-1.5 rounded-xl bg-emerald-50/90 border border-emerald-200 text-[11px] font-black text-emerald-800 flex items-center justify-center gap-1.5"><img src="./assets/images/icons/icon_ui_check.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0 pointer-events-none select-none" /><span>相簿里程碑大獎已全領（4張 +500⭐・8張 +1,500⭐）</span></div>`
      : `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${[
            { n: 4, reward: 500, icon: "🎁", title: "收集 4 張插畫大獎" },
            { n: 8, reward: 1500, icon: "👑", title: "集滿 8 張全套相簿大獎" }
          ].map(ms => {
            const claimed = (state.artMilestonesClaimed || []).includes(ms.n);
            const ready = ownedArts.length >= ms.n && !claimed;
            return `
              <div class="p-2.5 rounded-2xl border-2 ${claimed ? "bg-emerald-50 border-emerald-200" : (ready ? "bg-amber-50 border-amber-400" : "bg-white border-pink-100")} flex items-center justify-between gap-2">
                <div class="text-xs font-black text-stone-800">${ms.icon} ${ms.title} <span class="text-amber-700">(+${ms.reward}⭐)</span></div>
                <button data-art-ms="${ms.n}" data-art-rw="${ms.reward}" ${ready ? "" : "disabled"} class="art-ms-btn sanrio-btn shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-black ${claimed ? "bg-emerald-200 text-emerald-800" : (ready ? "bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A]" : "bg-stone-100 text-stone-400")}">
                  ${claimed ? "✅ 已領取" : (ready ? "🎁 領取" : `${ownedArts.length}/${ms.n}`)}
                </button>
              </div>
            `;
          }).join("")}
        </div>`;

    contentHtml = `
      <div class="space-y-3">
        ${unownedArts.length === 0 ? `
        <div class="p-3 rounded-2xl bg-gradient-to-r from-[#FFF7E6] via-[#FFF1F6] to-[#F5EEFF] border-2 border-[#ECC98B] space-y-2 shadow-2xs">
          <div class="flex items-center justify-center gap-1.5 text-sm font-black text-[#6E3B09]">
            <img src="${ASSETS.badgePerfect}" alt="全套鑑賞" loading="lazy" decoding="async" class="w-6 h-6 object-contain shrink-0" />
            <span>三麗鷗夢幻畫廊（共 ${allOwnedWallArts.length} 張珍藏）</span>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button id="btn-art-slideshow" class="sanrio-btn p-2 rounded-2xl bg-gradient-to-r from-[#FBE0EC] to-[#E9DCFA] hover:from-[#F7CFE1] hover:to-[#DFCCF7] border-2 border-[#CBA0DE] text-[#5B2D7A] font-black text-xs shadow-2xs inline-flex items-center justify-center gap-1.5"><img src="./assets/images/icons/icon_ui_stage.webp" alt="" class="w-4 h-4 object-contain shrink-0 pointer-events-none select-none" /><span>幻燈片聽故事</span></button>
            <button id="btn-art-random-hang" class="sanrio-btn p-2 rounded-2xl bg-[#FFF3D6] hover:bg-[#FDE8BA] border-2 border-[#E3BE74] text-[#734A0E] font-black text-xs shadow-2xs inline-flex items-center justify-center gap-1.5"><img src="./assets/images/icons/icon_mode_monopoly.webp" alt="" class="w-4 h-4 object-contain shrink-0 pointer-events-none select-none" /><span>隨機換小屋掛畫</span></button>
          </div>
        </div>` : `
        <div class="p-4 rounded-2xl bg-gradient-to-br from-pink-50 via-amber-50 to-sky-50 border-2 border-pink-200 text-center space-y-2.5">
          <img src="./assets/images/art_gacha_machine.webp" alt="夢幻插畫扭蛋機" class="w-36 h-36 sm:w-44 sm:h-44 mx-auto object-contain" style="filter:drop-shadow(0 3px 6px rgba(95,60,85,0.14));" />
          <div class="text-base font-black text-pink-900">夢幻插畫扭蛋機（已收集 ${ownedArts.length} / ${ART_CARDS.length} 張）</div>
          <p class="text-xs text-stone-600 leading-snug">抽專屬繪本插畫掛在小屋牆上！重複自動返還 +150⭐ 與 +5 星光友誼。</p>
          ${lastArtGachaMsg ? `<div class="p-2.5 rounded-xl bg-white border-2 border-pink-300 text-xs sm:text-sm font-black text-pink-800">${lastArtGachaMsg}</div>` : ""}
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button id="btn-art-gacha-500" class="sanrio-btn p-2.5 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#F9D3E2] hover:from-[#F9D2E1] hover:to-[#F6C3D7] border-2 border-[#E398B4] text-[#7D2B4C] font-black text-xs shadow-2xs">🎲 隨機 500⭐</button>
            <button id="btn-art-gacha-2500" class="sanrio-btn p-2.5 rounded-2xl font-black text-xs bg-gradient-to-r from-[#FDECC8] to-[#FCE0D8] hover:from-[#FBE2B0] hover:to-[#FAD2C7] border-2 border-[#E4AE72] text-[#7A4212] shadow-2xs">🌟 必中新 2,500⭐</button>
          </div>
          ${allOwnedWallArts.length >= 2 ? `
          <div class="grid grid-cols-2 gap-2 pt-0.5">
            <button id="btn-art-slideshow" class="sanrio-btn py-1.5 px-2 rounded-xl bg-gradient-to-r from-[#FBE0EC] to-[#E9DCFA] hover:from-[#F7CFE1] hover:to-[#DFCCF7] border border-[#CBA0DE] text-[#5B2D7A] font-black text-[11px] inline-flex items-center justify-center gap-1"><img src="./assets/images/icons/icon_ui_stage.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0 pointer-events-none select-none" /><span>幻燈片聽故事</span></button>
            <button id="btn-art-random-hang" class="sanrio-btn py-1.5 px-2 rounded-xl bg-[#FFF3D6] hover:bg-[#FDE8BA] border border-[#E3BE74] text-[#734A0E] font-black text-[11px] inline-flex items-center justify-center gap-1"><img src="./assets/images/icons/icon_mode_monopoly.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0 pointer-events-none select-none" /><span>隨機換小屋掛畫</span></button>
          </div>` : ""}
        </div>` }
        ${milestoneHtml}
        <div class="space-y-2">
          <div class="flex items-center justify-between px-1">
            <div class="text-xs font-black text-pink-900 inline-flex items-center gap-1.5"><img src="./assets/images/icons/icon_mode_book.webp" alt="" class="w-4 h-4 object-contain shrink-0 pointer-events-none select-none" /><span>繪本扭蛋收藏（${ownedArts.length} / ${ART_CARDS.length}）</span></div>
          </div>
          <div class="grid grid-cols-2 gap-2.5">${albumCards}</div>
        </div>
        ${specialCardsHtml}
      </div>
    `;
  } else if (starHubTab === "voucher") {
    const enabledRewards = rewards.filter(r => r && r.enabled !== false);
    const confirmTarget = _pendingVoucherConfirmId ? enabledRewards.find(r => r.id === _pendingVoucherConfirmId) : null;
    const rewardCards = enabledRewards.length > 0 ? enabledRewards.map(r => {
      const alreadyClaimedOnce = (r.repeatable === false) && vouchers.some(v => v.rewardId === r.id || v.name === r.name);
      const canAfford = (state.stars || 0) >= r.price;
      const isConfirming = confirmTarget && confirmTarget.id === r.id;
      return `
        <div class="p-3 rounded-2xl border-2 ${alreadyClaimedOnce ? "border-stone-200 bg-stone-50 opacity-70" : (isConfirming ? "border-amber-400 bg-amber-50 shadow-sm" : "border-pink-200 bg-pink-50/40")} space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="text-2xl shrink-0">${escapeHtmlSafe(r.icon || "🎁")}</span>
              <div class="min-w-0">
                <div class="text-sm font-black text-stone-800 truncate">${escapeHtmlSafe(r.name)}</div>
                <div class="text-xs font-bold text-amber-700">需要 ⭐ ${r.price}${r.repeatable === false ? "・限換 1 次" : ""}</div>
                ${r.note ? `<div class="text-xs font-bold text-stone-500 truncate">${escapeHtmlSafe(r.note)}</div>` : ""}
              </div>
            </div>
            <div class="shrink-0">
              ${alreadyClaimedOnce
                ? `<span class="px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-black">✅ 已達成</span>`
                : (isConfirming ? "" : `<button data-redeem-id="${escapeHtmlSafe(r.id)}" ${canAfford ? "" : "disabled"} class="redeem-voucher-btn sanrio-btn px-3 py-1.5 rounded-xl text-xs font-black ${canAfford ? "bg-[#D6F3E6] hover:bg-[#D6F3E6] text-[#16543E]" : "bg-stone-200 text-stone-500 cursor-not-allowed"}">${canAfford ? "🎟️ 兌換" : "⭐ 不足"}</button>`)}
            </div>
          </div>
          ${isConfirming ? `
            <div class="p-2.5 rounded-xl bg-white border border-amber-300 space-y-2">
              <div class="text-xs font-black text-amber-950">確定要用 ⭐ ${r.price} 兌換「${escapeHtmlSafe(r.name)}」嗎？（換完還剩 ⭐ ${(state.stars || 0) - r.price}）</div>
              <div class="flex items-center justify-end gap-2">
                <button type="button" id="btn-voucher-cancel-confirm" class="sanrio-btn px-3 py-1.5 rounded-xl bg-stone-100 text-stone-700 text-xs font-black">先不用</button>
                <button type="button" id="btn-voucher-do-confirm" data-confirm-id="${escapeHtmlSafe(r.id)}" class="sanrio-btn px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#D6F3E6] to-[#D6F3E6] text-[#16543E] text-xs font-black shadow-xs border border-[#79C7A6]">✨ 確認兌換</button>
              </div>
            </div>
          ` : ""}
        </div>
      `;
    }).join("") : `
      <div class="p-5 rounded-2xl bg-gradient-to-br from-pink-50 via-amber-50 to-sky-50 border-2 border-dashed border-pink-200 text-center space-y-2">
        <img src="${ASSETS.iconModalTicket}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" />
        <div class="text-sm font-black text-pink-900">還沒設定親子小約定喔！</div>
        <p class="text-xs font-bold text-stone-600 leading-relaxed">請爸媽從首頁「⚙️ 家長」或「🛡️ 家長管理中心 → 🎫 親子兌換券」挑選範本或新增專屬獎勵，設定好就會出現在這裡～</p>
      </div>
    `;

    const voucherHistory = vouchers.length ? vouchers.slice(0, 8).map(v => `
      <div class="p-2.5 rounded-xl border ${v.fulfilled ? "bg-stone-50 border-stone-200 opacity-75" : "bg-amber-50 border-amber-300"} flex items-center justify-between gap-2 text-xs">
        <div class="min-w-0">
          <div class="font-black text-stone-800 truncate">${escapeHtmlSafe(v.icon || "🎟️")} ${escapeHtmlSafe(v.name)}</div>
          <div class="text-xs text-stone-500">${escapeHtmlSafe(v.time)}・序號 ${escapeHtmlSafe(v.code)}</div>
        </div>
        <span class="shrink-0 px-2.5 py-1 rounded-lg font-black text-xs ${v.fulfilled ? "bg-emerald-100 text-emerald-800" : "bg-amber-200 text-amber-950"}">
          ${v.fulfilled ? "✅ 已完成兌現" : "⏳ 待爸媽兌現"}
        </span>
      </div>
    `).join("") : `<div class="text-xs text-stone-500 text-center py-2">還沒有兌換紀錄，存夠星星來換一張跟爸媽約定吧！</div>`;

    contentHtml = `
      <div class="space-y-3">
        <div class="space-y-2">${rewardCards}</div>
        <div class="space-y-1.5">
          <div class="text-xs font-black text-amber-800">🧾 我的兌換券紀錄（由爸媽在「家長管理中心」確認兌現）</div>
          ${voucherHistory}
        </div>
      </div>
    `;
  } else {
    const hasCinnTr = !!state.cinnamonUnlocked;
    const studyCosts = [150, 350, 700, 1200, 1800];
    const combatCosts = [500, 1000, 2000, 2800, 4000];
    const purifyThresholds = [3, 10, 20, 35, 55];
    const hintThresholds = [2, 8, 18, 32, 50];
    const purifyPts = (state.purifyTotalCount || 0) + (state.perfectClearTotal || 0) * 2;
    const hintPts = (state.hintCorrectTotal || 0);

    const trainItems = [
      {
        key: "purifyLv", icon: "🧠", img: "./assets/images/icons/icon_train_review.webp", badge: "🌱 優先推薦・達標免費", isStudy: true,
        name: "重溫克星特訓", lv: tr.purifyLv || 0, costs: studyCosts,
        curPts: purifyPts, thresholds: purifyThresholds,
        ptsDesc: "淨化錯題 +1、全對通關 +2",
        desc: "每級讓重溫道場獎勵 +10%（滿級+50%）；3 級起每次重溫額外送 +1 孵蛋！"
      },
      {
        key: "hintLv", icon: "💡", img: "./assets/images/icons/icon_train_hint.webp", badge: "🌱 優先推薦・達標免費", isStudy: true,
        name: "速學提示特訓", lv: tr.hintLv || 0, costs: studyCosts,
        curPts: hintPts, thresholds: hintThresholds,
        ptsDesc: "看提示思考後答對 +1（每場最多 +2）",
        desc: "1/3/5 級各增加 +1 次免費提示；2 級起看提示思考答對額外 +1⭐！"
      },
      {
        key: "ultLv", icon: "🌟", img: "./assets/images/icons/icon_train_combo.webp", isStudy: false,
        name: hasCinnTr ? "三星合體技特訓" : "雙星合體技特訓", lv: tr.ultLv || 0, costs: combatCosts,
        desc: "每級讓大絕招額外 +12 攻擊！5 級發動大絕招時額外加碼 +5⭐！"
      },
      {
        key: "atkLv", icon: "⚔️", img: "./assets/images/icons/icon_train_attack.webp", isStudy: false,
        name: "智慧攻擊特訓", lv: tr.atkLv || 0, costs: combatCosts,
        desc: "每級讓全科答對基礎攻擊力額外 +3（滿級 +15 攻擊）！"
      },
      {
        key: "shieldLv", icon: "💖", img: "./assets/images/icons/icon_train_shield.webp", isStudy: false,
        name: "愛心護盾特訓", lv: tr.shieldLv || 0, costs: combatCosts,
        desc: "1–3 級各 +1 次回護盾；4 級開局護盾上限 +1；5 級每場首錯免扣護盾！"
      }
    ];

    const trainHtml = trainItems.map(it => {
      const isMax = it.lv >= 5;
      const cost = isMax ? 0 : it.costs[it.lv];
      const examCost = Math.round(cost * 0.8);
      const freeNeed = (!isMax && it.thresholds) ? it.thresholds[it.lv] : null;
      const canFree = freeNeed !== null && (it.curPts || 0) >= freeNeed;
      const pct = freeNeed ? Math.min(100, Math.round(((it.curPts || 0) / freeNeed) * 100)) : 0;
      return `
        <div class="p-3 rounded-2xl border-2 ${canFree ? "border-emerald-400 bg-emerald-50/80 shadow-sm" : (it.isStudy ? "border-teal-200 bg-teal-50/40" : "border-indigo-200 bg-indigo-50/40")} space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-start gap-2.5 min-w-0">
              ${it.img ? `<img src="${it.img}" alt="${it.name}" class="w-10 h-10 object-contain shrink-0 drop-shadow-xs" />` : `<span class="text-2xl shrink-0">${it.icon}</span>`}
              <div class="min-w-0">
                ${it.badge ? `<span class="inline-block mb-0.5 px-2 py-0.5 rounded-full text-[10px] font-black border ${canFree ? "bg-emerald-100 border-emerald-300 text-emerald-900" : "bg-teal-100 border-teal-200 text-teal-800"}">${canFree ? "🎁 已達標！立即 0⭐ 免費升級！" : it.badge}</span>` : ""}
                <div class="text-sm font-black text-stone-800">${it.name} <span class="text-xs text-indigo-700">${it.lv} 級 / 5</span></div>
                <div class="text-xs text-stone-600 leading-snug">${it.desc}</div>
              </div>
            </div>
          </div>
          ${(!isMax && freeNeed !== null) ? `
            <div class="space-y-1">
              <div class="flex items-center justify-between gap-2 text-[11px] font-bold text-teal-800">
                <span>📘 免費升級進度</span>
                <span class="px-2 py-0.5 rounded-full bg-white border border-teal-200 text-teal-900 font-black whitespace-nowrap shrink-0 tabular-nums">${Math.min(it.curPts || 0, freeNeed)} / ${freeNeed}</span>
              </div>
              <div class="w-full h-2 rounded-full bg-white border border-teal-200 overflow-hidden">
                <div class="h-full ${canFree ? "bg-[#D6F3E6]" : "bg-teal-400"} transition-all" style="width:${pct}%"></div>
              </div>
              <div class="text-[10.5px] font-bold text-teal-700/90">${it.ptsDesc}</div>
            </div>
          ` : ""}
          ${isMax
            ? `<div class="flex justify-end"><span class="px-3 py-1 rounded-xl bg-stone-200 text-stone-500 text-xs font-black">👑 已修練滿級</span></div>`
            : (canFree
                ? `<button data-train-free="${it.key}" class="train-free-btn sanrio-btn w-full py-2 rounded-xl bg-gradient-to-r from-emerald-100 to-teal-100 hover:from-emerald-200 hover:to-teal-200 border-2 border-emerald-300 text-emerald-900 text-xs font-black shadow-2xs">🎁 達標免費升級（0 ⭐）</button>`
                : `<div class="grid grid-cols-2 gap-1.5">
                     <button data-train-exam="${it.key}" data-exam-cost="${examCost}" data-train-name="${it.name}" class="train-exam-btn sanrio-btn py-2 px-2 rounded-xl bg-gradient-to-r from-amber-100 to-orange-100 hover:from-amber-200 hover:to-orange-200 border-2 border-amber-300 text-amber-950 text-xs font-black shadow-2xs whitespace-nowrap">🔥 考3題 8折 (${examCost}⭐)</button>
                     <button data-train-key="${it.key}" data-full-cost="${cost}" class="train-up-btn sanrio-btn py-2 px-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 border-2 border-indigo-300 text-indigo-900 text-xs font-black shadow-2xs whitespace-nowrap">⚡ ${cost}⭐ 直升</button>
                   </div>`
              )
          }
        </div>
      `;
    }).join("");
    contentHtml = `<div class="space-y-2.5">${trainHtml}</div>`;
  }

  showModal("🏠 小屋與樂園", `
    ${getHomeHubBar("hub")}
    <div class="space-y-3.5 mt-2">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        ${tabBtn("gacha", "寶物扭蛋", "./assets/images/icons/icon_park_gacha.webp")}
        ${tabBtn("art", "插畫扭蛋＆相簿", "./assets/images/icons/icon_park_art.webp")}
        ${tabBtn("voucher", "親子兌換券", "./assets/images/icons/icon_park_coupon.webp")}
        ${(() => {
          const pT = [3,10,20,35,55], hT = [2,8,18,32,50];
          const pLv = (tr && tr.purifyLv) || 0, hLv = (tr && tr.hintLv) || 0;
          const pPts = (state.purifyTotalCount || 0) + (state.perfectClearTotal || 0) * 2;
          const hPts = (state.hintCorrectTotal || 0);
          const hasFree = (pLv < 5 && pPts >= pT[pLv]) || (hLv < 5 && hPts >= hT[hLv]);
          const lbl = (state.cinnamonUnlocked ? "三星特訓室" : "雙星特訓室") + (hasFree ? " 🎁" : "");
          return tabBtn("train", lbl, "./assets/images/icons/icon_ui_grad_cap.webp");
        })()}
      </div>
      ${(typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe(contentHtml) : contentHtml}
    </div>
  `, true, { fullScreen: true, closeLabel: "🗺️ 返回地圖", hideFontBtn: true });

  bindHomeHubBar();
  document.querySelectorAll(".hub-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      starHubTab = btn.getAttribute("data-hub-tab");
      lastGachaMsg = "";
      openStarHubModal();
    });
  });

  const doArtGacha = (cost, guaranteeNew) => {
    if (state.stars < cost) {
      SFX.hit();
      lastArtGachaMsg = `⚠️ 星星不足！需要 ⭐ ${cost}（目前 ⭐ ${state.stars}）`;
      openStarHubModal();
      return;
    }
    if (!state.ownedArts) state.ownedArts = [];
    const unowned = ART_CARDS.filter(a => !state.ownedArts.includes(a.id));
    if (guaranteeNew && unowned.length === 0) return;
    state.stars -= cost;
    let pick;
    if (guaranteeNew) {
      pick = unowned[Math.floor(Math.random() * unowned.length)];
    } else {
      // R: 55%, SR: 33%, SSR: 12%
      const r = Math.random();
      const tier = r < 0.12 ? "SSR" : (r < 0.45 ? "SR" : "R");
      const pool = ART_CARDS.filter(a => a.rarity === tier);
      pick = pool[Math.floor(Math.random() * pool.length)];
    }
    const isNew = !state.ownedArts.includes(pick.id);
    if (isNew) {
      state.ownedArts.push(pick.id);
      if (!state.wallArt) state.wallArt = pick.id;
      SFX.win();
      lastArtGachaMsg = `🎉 抽中全新 [${(typeof getPetRarityMeta === "function" ? getPetRarityMeta(pick.rarity).label : pick.rarity)}]「${pick.title}」！已收藏進相簿！`;
    } else {
      state.stars += 150;
      state.bondExp = (state.bondExp || 0) + 5;
      SFX.click();
      lastArtGachaMsg = `✨ 抽中重複插畫「${pick.title}」，轉化為 +150 ⭐ 碎片＆+5 星光友誼！`;
    }
    saveState();
    renderHUD();
    openStarHubModal();
  };

  const artSlideBtn = document.getElementById("btn-art-slideshow");
  if (artSlideBtn) artSlideBtn.addEventListener("click", () => { SFX.click(); openArtSlideshowModal(0); });
  const artRandHangBtn = document.getElementById("btn-art-random-hang");
  if (artRandHangBtn) artRandHangBtn.addEventListener("click", () => {
    if (typeof openRandomWallArtModal === "function") {
      openRandomWallArtModal();
    } else {
      SFX.win();
      const all = (typeof getAllOwnedWallArts === "function") ? getAllOwnedWallArts() : ART_CARDS;
      const pool = all.filter(a => a.id !== (state.wallArt || ""));
      const pick = (pool.length ? pool : all)[Math.floor(Math.random() * (pool.length || all.length))];
      if (pick) {
        if (typeof setActiveRoomWallArt === "function") setActiveRoomWallArt(pick.id);
        else { state.wallArt = pick.id; saveState(); }
      }
      openStarHubModal();
    }
  });
  const a500 = document.getElementById("btn-art-gacha-500");
  if (a500) a500.addEventListener("click", () => doArtGacha(500, false));
  const a2500 = document.getElementById("btn-art-gacha-2500");
  if (a2500) a2500.addEventListener("click", () => doArtGacha(2500, true));

  document.querySelectorAll(".art-ms-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const n = Number(btn.dataset.artMs);
      const rw = Number(btn.dataset.artRw);
      if (!state.artMilestonesClaimed) state.artMilestonesClaimed = [];
      if (state.artMilestonesClaimed.includes(n) || (state.ownedArts || []).length < n) return;
      SFX.win();
      state.artMilestonesClaimed.push(n);
      state.stars += rw;
      lastArtGachaMsg = `🎉 領取相簿里程碑大獎（${n} 張）：獲得 +${rw} ⭐！`;
      saveState();
      renderHUD();
      openStarHubModal();
    });
  });

  document.querySelectorAll(".art-wall-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const aid = btn.dataset.wallArt;
      const curW = resolveWallArtObj(state.wallArt);
      setActiveRoomWallArt((curW && curW.id === aid) ? "" : aid);
      openStarHubModal();
    });
  });

  document.querySelectorAll(".art-zoom-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      openArtGalleryModal(btn.dataset.artId, false);
    });
  });

  document.querySelectorAll(".gacha-subj-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      gachaSubjectFilter = btn.getAttribute("data-gacha-subj") || "全部";
      lastGachaMsg = "";
      openStarHubModal();
    });
  });

  const g300 = document.getElementById("btn-gacha-300");
  if (g300) {
    g300.addEventListener("click", () => {
      if (state.stars < 300) { lastGachaMsg = "⚠️ 星星不足 300 ⭐，再去闖關存一點吧！"; openStarHubModal(); return; }
      state.stars -= 300;
      state.gachaPulls = (state.gachaPulls || 0) + 1;
      const allCR = TREASURES.filter(t => t.rarity !== "legendary" && t.rarity !== "mythic");
      const allCRFull = allCR.every(t => (state.treasures || []).includes(t.id));
      if (allCRFull) {
        const it1 = grantRandomBattleItem();
        const it2 = grantRandomBattleItem();
        if (typeof addPetEggProgress === "function") addPetEggProgress(3);
        state.bondExp = (state.bondExp || 0) + 15;
        SFX.win();
        lastGachaMsg = `🎁 驚喜道具箱開出：${it1.label} ＋ ${it2.label} ＋ 🥚孵蛋+3 ＋ 星光友誼+15！`;
      } else {
        const subPool = gachaSubjectFilter === "全部" ? allCR : allCR.filter(t => t.subject === gachaSubjectFilter);
        const rPool = Math.random() < 0.25 ? subPool.filter(t => t.rarity === "rare") : subPool.filter(t => t.rarity === "common");
        const finalPool = rPool.length > 0 ? rPool : subPool;
        const picked = finalPool[Math.floor(Math.random() * finalPool.length)];
        if (!(state.treasures || []).includes(picked.id)) {
          state.treasures.push(picked.id);
          syncEquippedTreasures(true);
          SFX.win();
          if (typeof confetti === "function") confetti({ particleCount: 50, spread: 60, origin: { y: 0.5 } });
          lastGachaMsg = `🎉 抽到全新【${picked.subject}・${picked.rarity === "rare" ? "稀有" : "普通"}】${picked.icon} ${picked.name}！（${picked.desc}）`;
        } else {
          state.stars += 40;
          state.bondExp = (state.bondExp || 0) + 5;
          SFX.click();
          if (Math.random() < 0.5) {
            const it = grantRandomBattleItem();
            lastGachaMsg = `♻️ 抽到重複「${picked.icon} ${picked.name}」，轉化為 ${it.label} ＋ +40 ⭐ ＋ +5 星光友誼！`;
          } else {
            if (typeof addPetEggProgress === "function") addPetEggProgress(2);
            lastGachaMsg = `♻️ 抽到重複「${picked.icon} ${picked.name}」，轉化為 🥚 孵蛋進度 +2 ＋ +40 ⭐ ＋ +5 星光友誼！`;
          }
        }
      }
      saveState();
      renderHUD();
      openStarHubModal();
    });
  }

  const g3000 = document.getElementById("btn-gacha-3000");
  if (g3000) {
    g3000.addEventListener("click", () => {
      if (state.stars < 1800) { lastGachaMsg = "⚠️ 指定必中扭蛋需要 1,800 ⭐，目前星星還不夠喔！"; openStarHubModal(); return; }
      const allCR = TREASURES.filter(t => t.rarity !== "legendary" && t.rarity !== "mythic");
      const subPool = gachaSubjectFilter === "全部" ? allCR : allCR.filter(t => t.subject === gachaSubjectFilter);
      const unowned = subPool.filter(t => !(state.treasures || []).includes(t.id));
      if (unowned.length === 0) return;
      state.stars -= 1800;
      state.gachaPulls = (state.gachaPulls || 0) + 1;
      const picked = unowned[Math.floor(Math.random() * unowned.length)];
      state.treasures.push(picked.id);
      syncEquippedTreasures(true);
      SFX.win();
      if (typeof confetti === "function") confetti({ particleCount: 70, spread: 70, origin: { y: 0.5 } });
      lastGachaMsg = `🌟 必中全新【${picked.subject}・${picked.rarity === "rare" ? "稀有" : "普通"}】${picked.icon} ${picked.name}！（${picked.desc}）`;
      saveState();
      renderHUD();
      openStarHubModal();
    });
  }

  document.querySelectorAll(".redeem-voucher-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      _pendingVoucherConfirmId = btn.getAttribute("data-redeem-id") || "";
      openStarHubModal();
    });
  });
  const cancelVBtn = document.getElementById("btn-voucher-cancel-confirm");
  if (cancelVBtn) {
    cancelVBtn.addEventListener("click", () => {
      SFX.click();
      _pendingVoucherConfirmId = "";
      openStarHubModal();
    });
  }
  const doConfirmVBtn = document.getElementById("btn-voucher-do-confirm");
  if (doConfirmVBtn) {
    doConfirmVBtn.addEventListener("click", () => {
      if (_voucherRedeemLock) return;
      const rid = doConfirmVBtn.getAttribute("data-confirm-id");
      const rw = (state.customRewards || []).find(x => x && x.id === rid && x.enabled !== false);
      if (!rw || (state.stars || 0) < rw.price) { _pendingVoucherConfirmId = ""; openStarHubModal(); return; }
      _voucherRedeemLock = true;
      try {
        SFX.win();
        state.stars -= rw.price;
        if (!Array.isArray(state.redeemedVouchers)) state.redeemedVouchers = [];
        const now = new Date();
        const timeStr = `${now.getMonth()+1}/${now.getDate()} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
        const code = "SR" + Math.floor(1000 + Math.random() * 9000);
        state.redeemedVouchers.unshift({
          id: "vc_" + Date.now(),
          rewardId: rw.id,
          icon: rw.icon || "🎟️",
          name: rw.name,
          price: rw.price,
          time: timeStr,
          code,
          fulfilled: false,
          used: false
        });
        _pendingVoucherConfirmId = "";
        if (typeof confetti === "function") confetti({ particleCount: 60, spread: 70, origin: { y: 0.5 } });
        saveState();
        renderHUD();
        openStarHubModal();
      } finally {
        _voucherRedeemLock = false;
      }
    });
  }

  const showGachaCapsuleReveal = (resultMsg, rarity, subjName) => {
    const triviaPool = [
      "💡 知識小彩蛋：每天花 5 分鐘重溫舊題目，記住的印象會比臨時抱佛腳更牢靠喔！",
      "💡 英文小撇步：記單字時把音節分開念（例如 ap-ple），拼字速度快兩倍！",
      "💡 數學小技巧：算加減法時先把數字湊成 10 或整十，心算又快又準！",
      "💡 閱讀小秘密：遇到不認識的國字，先看它的「部首」就能猜出大概意思喔！"
    ];
    const tipLine = triviaPool[Math.floor(Math.random() * triviaPool.length)];
    const capCol = rarity === "rare" ? "from-purple-400 to-pink-400 border-purple-500" : (rarity === "special" ? "from-amber-400 to-rose-400 border-amber-500" : "from-pink-300 to-sky-300 border-pink-400");
    let revealed = false;
    const doReveal = () => {
      if (revealed) return;
      revealed = true;
      SFX.win();
      if (typeof confetti === "function" && rarity !== "dup") confetti({ particleCount: 55, spread: 65, origin: { y: 0.55 } });
      showModal("🎉 扭蛋開獎結果！", `
        <div class="text-center space-y-3 py-2">
          <img src="${rarity === "dup" ? ASSETS.gachaRevealDup : ASSETS.gachaRevealNew}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />
          <div class="p-3 rounded-2xl bg-amber-50 border-2 border-amber-300 text-sm font-black text-amber-950 leading-relaxed">${resultMsg}</div>
          <div class="p-2.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs font-bold text-sky-900 text-left">${tipLine}</div>
          <button id="btn-gacha-ok" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] text-[#6E1F3F] border-2 border-[#DF8EAA] font-black text-sm">✨ 收下並回到扭蛋機</button>
        </div>
      `, false, { hideFontBtn: true });
      const okB = document.getElementById("btn-gacha-ok");
      if (okB) okB.addEventListener("click", () => { SFX.click(); openStarHubModal(); });
    };
    showModal("🎰 扭蛋轉動中...", `
      <div class="text-center space-y-4 py-4">
        <img src="${ASSETS.gachaCapsule}" alt="扭蛋膠囊" class="mx-auto w-24 h-24 object-contain sprite-cutout animate-bounce" />
        <div class="text-sm font-black text-purple-800">✨ 咕嚕咕嚕～彩色膠囊掉出來囉！</div>
        <button id="btn-gacha-skip" type="button" class="sanrio-btn px-4 py-1.5 rounded-full bg-stone-100 border border-stone-300 text-stone-700 text-xs font-black">⚡ 立刻開球</button>
      </div>
    `, false, { lockClose: true, hideFontBtn: true });
    const sk = document.getElementById("btn-gacha-skip");
    if (sk) sk.addEventListener("click", doReveal);
    setTimeout(doReveal, 950);
  };

  const gQuizBtn = document.getElementById("btn-gacha-quiz-200");
  if (gQuizBtn) {
    gQuizBtn.addEventListener("click", async () => {
      const td = getTodayStr();
      if (!state.gachaDiscountDaily || state.gachaDiscountDaily.date !== td) state.gachaDiscountDaily = { date: td, used: 0 };
      if ((state.gachaDiscountDaily.used || 0) >= (getCollectionBonuses().gachaDiscountCap || 3)) return;
      if (state.stars < 200) { lastGachaMsg = "⚠️ 星星不足 200 ⭐，再去闖關存一點吧！"; openStarHubModal(); return; }
      SFX.click();
      const hasWrong = Array.isArray(state.wrongBank) && state.wrongBank.length > 0;
      let pickedQ = null, wrongIdx = -1;
      if (hasWrong) {
        wrongIdx = Math.floor(Math.random() * state.wrongBank.length);
        pickedQ = state.wrongBank[wrongIdx];
      } else {
        const subjPoolNames = ["國語", "數學", "自然", "社會", "英文"];
        const wantSubj = subjPoolNames.includes(gachaSubjectFilter) ? gachaSubjectFilter : subjPoolNames[Math.floor(Math.random() * subjPoolNames.length)];
        let allQ = STAGES.flatMap(s => (s.questions || []).filter(q => !q.listenOnly).map(q => ({ ...q, subject: s.subject })));
        if (allQ.length === 0 && typeof ensureSubjectBankLoaded === "function") {
          const origHtml = gQuizBtn.innerHTML;
          gQuizBtn.disabled = true;
          gQuizBtn.textContent = "⏳ 載入挑戰題庫中…";
          try { await ensureSubjectBankLoaded(CLOUD_GRADE, wantSubj); } catch (e) {}
          gQuizBtn.disabled = false;
          gQuizBtn.innerHTML = origHtml;
          allQ = STAGES.flatMap(s => (s.questions || []).filter(q => !q.listenOnly).map(q => ({ ...q, subject: s.subject })));
        }
        const preferredQ = subjPoolNames.includes(gachaSubjectFilter) ? allQ.filter(q => q.subject === gachaSubjectFilter) : allQ;
        const srcQ = preferredQ.length > 0 ? preferredQ : allQ;
        pickedQ = srcQ[Math.floor(Math.random() * srcQ.length)];
      }
      if (!pickedQ) { lastGachaMsg = "⚠️ 題庫載入中，請再點一次試試看！"; openStarHubModal(); return; }
      const safeH = getSafeBattleHint(pickedQ);
      showModal("🧠 知識 7 折扭蛋挑戰（答對只要 200 ⭐！）", `
        <div class="space-y-3">
          <div class="p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-200 space-y-1.5">
            <div class="flex items-center justify-between text-xs font-black text-emerald-800">
              <span>${hasWrong ? "🔥 重溫題庫優先出題（答對同時完成重溫＋推重溫克星！）" : "📘 學科精選題（答錯不扣星！）"}</span>
              <button id="gq-speak" type="button" class="sanrio-btn px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px]">🔊 唸題</button>
            </div>
            <div class="text-sm sm:text-base font-black text-stone-800 leading-snug">${escapeHtmlSafe(pickedQ.q)}</div>
            <div class="text-[11px] font-bold text-amber-800 bg-amber-50 rounded-xl px-2.5 py-1 border border-amber-200">💡 提示：${escapeHtmlSafe(safeH)}</div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${pickedQ.opts.map((o, oi) => `<button data-gq-oi="${oi}" class="gq-opt-btn sanrio-btn text-left px-3 py-2.5 rounded-xl border-2 border-pink-200 bg-white hover:bg-pink-50 text-xs sm:text-sm font-black text-stone-800">${["A","B","C","D"][oi]}. ${escapeHtmlSafe(o)}</button>`).join("")}
          </div>
          <div id="gq-fb" class="hidden text-xs font-bold text-center p-2 rounded-xl"></div>
          <button id="gq-cancel" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-stone-100 text-stone-600 text-xs font-black">返回扭蛋機</button>
        </div>
      `);
      const spk = document.getElementById("gq-speak");
      if (spk) spk.addEventListener("click", () => speakText(pickedQ.q));
      const cnl = document.getElementById("gq-cancel");
      if (cnl) cnl.addEventListener("click", () => { if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio(); SFX.click(); openStarHubModal(); });
      let done = false;
      document.querySelectorAll(".gq-opt-btn").forEach(ob => ob.addEventListener("click", () => {
        if (done) return;
        done = true;
        const oi = Number(ob.dataset.gqOi);
        const fb = document.getElementById("gq-fb");
        if (oi === pickedQ.ans) {
          SFX.attack();
          state.stars -= 200;
          state.gachaDiscountDaily.used = (state.gachaDiscountDaily.used || 0) + 1;
          state.gachaPulls = (state.gachaPulls || 0) + 1;
          if (hasWrong && wrongIdx >= 0) {
            state.wrongBank.splice(wrongIdx, 1);
            state.purifyTotalCount = (state.purifyTotalCount || 0) + 1;
          }
          const allCR = TREASURES.filter(t => t.rarity !== "legendary" && t.rarity !== "mythic");
          const allCRFull = allCR.every(t => (state.treasures || []).includes(t.id));
          let msg = "", rar = "common";
          if (allCRFull) {
            const it1 = grantRandomBattleItem(), it2 = grantRandomBattleItem();
            if (typeof addPetEggProgress === "function") addPetEggProgress(3);
            state.bondExp = (state.bondExp || 0) + 15;
            msg = `🎁 知識 7 折驚喜箱：${it1.label} ＋ ${it2.label} ＋ 🥚孵蛋+3 ＋ 星光友誼+15！`;
            rar = "special";
          } else {
            const subPool = gachaSubjectFilter === "全部" ? allCR : allCR.filter(t => t.subject === gachaSubjectFilter);
            const rPool = Math.random() < 0.40 ? subPool.filter(t => t.rarity === "rare") : subPool.filter(t => t.rarity === "common");
            const finalPool = rPool.length > 0 ? rPool : subPool;
            const picked = finalPool[Math.floor(Math.random() * finalPool.length)];
            if (!(state.treasures || []).includes(picked.id)) {
              state.treasures.push(picked.id);
              syncEquippedTreasures(true);
              msg = `🎉 知識 7 折抽中全新【${picked.subject}・${picked.rarity === "rare" ? "稀有" : "普通"}】${picked.icon} ${picked.name}！（${picked.desc}）${hasWrong ? "｜✨ 同時淨化錯題 +1！" : ""}`;
              rar = picked.rarity;
            } else {
              state.stars += 40; state.bondExp = (state.bondExp || 0) + 5;
              const it = grantRandomBattleItem();
              msg = `♻️ 抽中重複「${picked.icon} ${picked.name}」，轉化為 ${it.label} ＋ +40 ⭐ ＋ +5 星光友誼！${hasWrong ? "｜✨ 同時完成重溫 +1！" : ""}`;
              rar = "dup";
            }
          }
          lastGachaMsg = msg;
          saveState(); renderHUD();
          showGachaCapsuleReveal(msg, rar, pickedQ.subject || "");
        } else {
          SFX.hit();
          if (fb) {
            fb.classList.remove("hidden");
            fb.className = "text-xs font-bold text-center p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700";
            fb.textContent = `❌ 沒關係（不扣星星！）：正解是「${pickedQ.opts[pickedQ.ans]}」。${pickedQ.explain || ""}`;
          }
        }
      }));
    });
  }

  document.querySelectorAll(".train-free-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-train-free");
      if (!state.training) state.training = { ultLv: 0, atkLv: 0, shieldLv: 0, purifyLv: 0, hintLv: 0 };
      const curLv = state.training[key] || 0;
      if (curLv >= 5) return;
      SFX.win();
      if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.55 } });
      state.training[key] = curLv + 1;
      saveState(); renderHUD(); openStarHubModal();
    });
  });

  document.querySelectorAll(".train-exam-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-train-exam");
      const examCost = Number(btn.getAttribute("data-exam-cost")) || 120;
      const tName = btn.getAttribute("data-train-name") || "特訓升級";
      if (state.stars < examCost) { btn.textContent = "⭐ 星星不足"; return; }
      SFX.click();
      const allQ = shuffle(STAGES.flatMap(s => (s.questions || []).filter(q => !q.listenOnly).map(q => ({ ...q, subject: s.subject })))).slice(0, 3);
      if (allQ.length < 3) return;
      let idx = 0, correct = 0;
      const renderExamQ = () => {
        if (idx >= 3) {
          if (correct >= 2) {
            if (!state.training) state.training = { ultLv: 0, atkLv: 0, shieldLv: 0, purifyLv: 0, hintLv: 0 };
            state.stars -= examCost;
            state.training[key] = Math.min(5, (state.training[key] || 0) + 1);
            SFX.win();
            if (typeof confetti === "function") confetti({ particleCount: 70, spread: 70, origin: { y: 0.5 } });
            saveState(); renderHUD();
            showModal("🏆 特訓進階挑戰通過！", `
              <div class="text-center space-y-3 py-2">
                <img src="${ASSETS.badgePerfect}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />
                <div class="text-base font-black text-emerald-800">答對 ${correct}/3 題！成功以 8 折（${examCost} ⭐）升級「${tName}」！</div>
                <button id="ex-ok" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#D6F0E4] text-[#1E5D46] border-2 border-[#7BC2A4] font-black text-sm">✨ 回到特訓室</button>
              </div>
            `);
            document.getElementById("ex-ok").addEventListener("click", () => { SFX.click(); openStarHubModal(); });
          } else {
            SFX.hit();
            showModal("💪 特訓差一點點！", `
              <div class="text-center space-y-3 py-2">
                <div class="text-4xl">🍮🐾</div>
                <div class="text-sm font-black text-amber-900">本輪答對 ${correct}/3 題（需答對 2 題以上），<strong>完全不扣星星</strong>！複習一下隨時再來考！</div>
                <button id="ex-back" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] text-[#6E1F3F] border-2 border-[#DF8EAA] font-black text-sm">回到特訓室</button>
              </div>
            `);
            document.getElementById("ex-back").addEventListener("click", () => { SFX.click(); openStarHubModal(); });
          }
          return;
        }
        const q = allQ[idx];
        showModal(`🔥 ${tName}・進階挑戰（第 ${idx + 1}/3 題｜已對 ${correct} 題）`, `
          <div class="space-y-3">
            <div class="p-3 rounded-2xl bg-amber-50 border-2 border-amber-200 text-sm font-black text-stone-800 leading-snug">${escapeHtmlSafe(q.q)}</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${q.opts.map((o, oi) => `<button data-ex-oi="${oi}" class="ex-opt-btn sanrio-btn text-left px-3 py-2.5 rounded-xl border-2 border-indigo-200 bg-white hover:bg-indigo-50 text-xs sm:text-sm font-black text-stone-800">${["A","B","C","D"][oi]}. ${escapeHtmlSafe(o)}</button>`).join("")}
            </div>
            <div id="ex-fb" class="hidden text-xs font-bold text-center p-2 rounded-xl"></div>
          </div>
        `, false, { lockClose: true });
        let locked = false;
        document.querySelectorAll(".ex-opt-btn").forEach(ob => ob.addEventListener("click", () => {
          if (locked) return;
          locked = true;
          const ok = Number(ob.dataset.exOi) === q.ans;
          const fb = document.getElementById("ex-fb");
          if (ok) { SFX.attack(); correct += 1; if (fb) { fb.classList.remove("hidden"); fb.className = "text-xs font-black text-center p-2 rounded-xl bg-emerald-50 text-emerald-700"; fb.textContent = "✅ 答對了！"; } }
          else { SFX.hit(); if (fb) { fb.classList.remove("hidden"); fb.className = "text-xs font-black text-center p-2 rounded-xl bg-rose-50 text-rose-700"; fb.textContent = `❌ 正解是「${q.opts[q.ans]}」`; } }
          setTimeout(() => { idx += 1; renderExamQ(); }, ok ? 650 : 1200);
        }));
      };
      renderExamQ();
    });
  });

  document.querySelectorAll(".train-up-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-train-key");
      if (!state.training) state.training = { ultLv: 0, atkLv: 0, shieldLv: 0, purifyLv: 0, hintLv: 0 };
      const curLv = state.training[key] || 0;
      const cost = Number(btn.getAttribute("data-full-cost")) || 500;
      if (curLv >= 5) return;
      if (state.stars < cost) { btn.textContent = "⭐ 星星不足"; return; }
      SFX.win();
      state.stars -= cost;
      state.training[key] = curLv + 1;
      saveState();
      renderHUD();
      openStarHubModal();
    });
  });
}

// ====== 8. TTS SPEECH, SHOP/COTTAGE, DAILY QUEST, TOWER & 2P CO-OP ======
function drawCottageWallArtOnCanvas(ctx, img, x, y, w, h) {
  if (!ctx || !img || !img.naturalWidth || !img.naturalHeight || w <= 0 || h <= 0) return;
  const minSide = Math.min(w, h);
  const outerR = Math.max(8, Math.round(minSide * 0.085));
  const borderW = Math.max(5, Math.round(minSide * 0.042));
  const padW = Math.max(3, Math.round(minSide * 0.025));
  const traceRoundRect = (rx, ry, rw, rh, rad) => {
    const r = Math.min(rad, rw / 2, rh / 2);
    ctx.beginPath();
    ctx.moveTo(rx + r, ry);
    ctx.lineTo(rx + rw - r, ry);
    ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
    ctx.lineTo(rx + rw, ry + rh - r);
    ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh);
    ctx.lineTo(rx + r, ry + rh);
    ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r);
    ctx.lineTo(rx, ry + r);
    ctx.quadraticCurveTo(rx, ry, rx + r, ry);
    ctx.closePath();
  };
  ctx.save();
  // 1. Soft drop shadow + outer rounded amber-200 border frame (exact outer box)
  ctx.shadowColor = "rgba(92, 61, 46, 0.22)";
  ctx.shadowBlur = Math.max(8, Math.round(minSide * 0.08));
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = Math.max(3, Math.round(minSide * 0.025));
  traceRoundRect(x, y, w, h, outerR);
  ctx.fillStyle = "#fde68a";
  ctx.fill();

  // 2. Inner crisp white mat (bg-white + p-0.5)
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const mx = x + borderW, my = y + borderW;
  const mw = Math.max(2, w - borderW * 2), mh = Math.max(2, h - borderW * 2);
  traceRoundRect(mx, my, mw, mh, Math.max(4, outerR - borderW * 0.6));
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  // 3. Clipped inner artwork area with white canvas backdrop + object-cover center crop
  const ix = x + borderW + padW, iy = y + borderW + padW;
  const iw = Math.max(2, w - (borderW + padW) * 2), ih = Math.max(2, h - (borderW + padW) * 2);
  traceRoundRect(ix, iy, iw, ih, Math.max(3, Math.round(outerR * 0.5)));
  ctx.clip();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(ix, iy, iw, ih);
  const coverScale = Math.max(iw / img.naturalWidth, ih / img.naturalHeight);
  const cw = img.naturalWidth * coverScale;
  const ch = img.naturalHeight * coverScale;
  ctx.drawImage(img, ix + (iw - cw) / 2, iy + (ih - ch) / 2, cw, ch);
  ctx.restore();
}

async function drawPolaroidCaptionLeftAsync(ctx, rawText, x, y, maxW, fontPx = 26) {
  const txt = String(rawText || "");
  if (!ctx || !txt) return;
  const iconMap = (typeof WATERCOLOR_ICON_MAP === "object" && WATERCOLOR_ICON_MAP) ? WATERCOLOR_ICON_MAP : {};
  const extraFallback = { "🌃": "./assets/images/icons/icon_cot_moon.webp", "🌌": "./assets/images/icons/icon_sky_planet.webp" };
  const getIconSrc = (tok) => iconMap[tok] || iconMap[tok.replace(/\uFE0F/g, "")] || extraFallback[tok] || "";
  const re = (typeof getWatercolorEmojiRegex === "function") ? getWatercolorEmojiRegex() : null;
  const tokens = [];
  const stripRawEmojis = (s) => String(s || "").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, "");

  if (re) {
    re.lastIndex = 0;
    let last = 0, m;
    while ((m = re.exec(txt)) !== null) {
      if (m.index > last) {
        const seg = stripRawEmojis(txt.slice(last, m.index));
        if (seg) tokens.push({ type: "text", val: seg });
      }
      const src = getIconSrc(m[1]);
      if (src) tokens.push({ type: "icon", src });
      last = m.index + m[0].length;
    }
    if (last < txt.length) {
      const seg = stripRawEmojis(txt.slice(last));
      if (seg) tokens.push({ type: "text", val: seg });
    }
  } else {
    tokens.push({ type: "text", val: stripRawEmojis(txt) });
  }

  // Also catch any remaining 🌃 if regex cache predates map update
  const flatTokens = [];
  tokens.forEach(tk => {
    if (tk.type !== "text") { flatTokens.push(tk); return; }
    const cleaned = tk.val.replace(/\s{2,}/g, " ");
    if (cleaned) flatTokens.push({ type: "text", val: cleaned });
  });

  const loadIcon = (url) => new Promise((res) => {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = url;
  });
  const loadedIcons = await Promise.all(flatTokens.map(tk => tk.type === "icon" ? loadIcon(tk.src) : Promise.resolve(null)));

  ctx.save();
  ctx.font = `900 ${fontPx}px 'Noto Sans TC', 'PingFang TC', sans-serif`;
  ctx.fillStyle = "#9d174d";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  const iconSz = Math.round(fontPx * 1.12);
  const iconPad = 5;
  let totalW = 0;
  flatTokens.forEach((tk, idx) => {
    if (tk.type === "icon") {
      if (loadedIcons[idx]) totalW += iconSz + iconPad;
    } else {
      totalW += ctx.measureText(tk.val).width;
    }
  });
  const scale = (totalW > maxW && totalW > 0) ? (maxW / totalW) : 1;
  if (scale < 1) {
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(-x, -y);
  }
  let cx = x;
  flatTokens.forEach((tk, idx) => {
    if (tk.type === "icon") {
      const im = loadedIcons[idx];
      if (im && im.naturalWidth > 0) {
        ctx.drawImage(im, cx, y - iconSz / 2 - 1, iconSz, iconSz);
        cx += iconSz + iconPad;
      }
    } else {
      ctx.fillText(tk.val, cx, y);
      cx += ctx.measureText(tk.val).width;
    }
  });
  ctx.restore();
}

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function getWeekKey() {
  const d = new Date();
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1 - day);
  const mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() + diff);
  return `${mon.getFullYear()}-${String(mon.getMonth()+1).padStart(2,'0')}-${String(mon.getDate()).padStart(2,'0')}`;
}

function ensureDaily() {
  const today = getTodayStr();
  if (!state.daily || state.daily.date !== today) {
    const oldStamps = (state.daily && Array.isArray(state.daily.stampedDates)) ? state.daily.stampedDates : [];
    const oldCrowns = (state.daily && Array.isArray(state.daily.crownDates)) ? state.daily.crownDates : [];
    state.daily = {
      date: today, clearCnt: 0, correctCnt: 0, combo3Cnt: 0,
      stampedDates: oldStamps, crownDates: oldCrowns,
      claimedTasks: [], claimedChests: [], rerollUsed: false, rerollSeed: 0,
      subjectClears: {}, perfectClearsToday: 0, purifyToday: 0, petInteractToday: 0,
      ttsToday: 0, highTierClearsToday: 0, luckyClearsToday: 0, specialClearsToday: 0
    };
  } else {
    if (!Array.isArray(state.daily.stampedDates)) state.daily.stampedDates = [];
    if (!Array.isArray(state.daily.crownDates)) state.daily.crownDates = [];
    if (!Array.isArray(state.daily.claimedTasks)) state.daily.claimedTasks = [];
    if (!Array.isArray(state.daily.claimedChests)) state.daily.claimedChests = [];
    if (!state.daily.subjectClears || typeof state.daily.subjectClears !== "object") state.daily.subjectClears = {};
    ["perfectClearsToday","purifyToday","petInteractToday","ttsToday","highTierClearsToday","luckyClearsToday","specialClearsToday","rerollSeed","friendMailSent","friendCookieClaimed"].forEach(k => {
      if (typeof state.daily[k] !== "number") state.daily[k] = 0;
    });
  }
  if (typeof state.daily.friendMailSent !== "number") state.daily.friendMailSent = 0;
  if (typeof state.daily.friendCookieClaimed !== "number") state.daily.friendCookieClaimed = 0;
  const wk = getWeekKey();
  if (!state.weekly || state.weekly.weekKey !== wk) {
    if (state.weekly && state.weekly.weekKey && state.weekly.weekKey !== wk) {
      if (!Array.isArray(state.weeklyHistory)) state.weeklyHistory = [];
      const oldW = state.weekly;
      if (!state.weeklyHistory.some(h => h && h.weekKey === oldW.weekKey)) {
        const oldTwFloors = (state.towerWeekly && state.towerWeekly.weekKey === oldW.weekKey) ? (state.towerWeekly.floorsCleared || 0) : 0;
        state.weeklyHistory.push({
          weekKey: oldW.weekKey,
          activeDays: Array.isArray(oldW.activeDays) ? oldW.activeDays.length : 0,
          correctCnt: Number(oldW.correctCnt || 0) || 0,
          subjects: Array.isArray(oldW.subjects) ? oldW.subjects.slice() : [],
          towerFloors: oldTwFloors
        });
        if (state.weeklyHistory.length > 4) state.weeklyHistory = state.weeklyHistory.slice(-4);
      }
    }
    state.weekly = {
      weekKey: wk, correctCnt: 0, subjects: [], modes: [], activeDays: [], claimed: [],
      dailyTasksDone: 0, petInteract: 0, eggProgress: 0, perfectClears: 0,
      purifyCnt: 0, combo3Cnt: 0, specialPlays: 0, themeSeed: 0, themeRerolled: false,
      parentMailSent: false,
      parentQuestClaimed: false,
      parentQuestClaimsUsed: 0,
      parentQuestLastClaimDate: ""
    };
  } else {
    ["subjects","modes","activeDays","claimed"].forEach(k => {
      if (!Array.isArray(state.weekly[k])) state.weekly[k] = [];
    });
    ["correctCnt","dailyTasksDone","petInteract","eggProgress","perfectClears","purifyCnt","combo3Cnt","specialPlays","themeSeed"].forEach(k => {
      if (typeof state.weekly[k] !== "number") state.weekly[k] = 0;
    });
    if (typeof state.weekly.themeRerolled !== "boolean") state.weekly.themeRerolled = false;
    if (typeof state.weekly.parentMailSent !== "boolean") state.weekly.parentMailSent = false;
    if (typeof state.weekly.parentQuestClaimsUsed !== "number") {
      state.weekly.parentQuestClaimsUsed = state.weekly.parentQuestClaimed ? 1 : 0;
    }
    if (typeof state.weekly.parentQuestLastClaimDate !== "string") {
      state.weekly.parentQuestLastClaimDate = "";
    }
    state.weekly.parentQuestClaimed = (state.weekly.parentQuestClaimsUsed >= 2);
  }
}

// v6.19.0: 過去 7 天少去科目溫柔邀請系統（零欠債、跨入口共享每日上限 1 次）
const GENTLE_SUBJECTS_LIST = ["國語", "數學", "自然", "社會", "英文"];

function _getPastLocalDateStrs(days = 7) {
  const out = [];
  const now = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  }
  return out;
}

function recordRecentSubjectPlay(subj, count = 1) {
  if (!state || !GENTLE_SUBJECTS_LIST.includes(subj)) return;
  if (!state.recentSubjLog || typeof state.recentSubjLog !== "object") state.recentSubjLog = {};
  const today = getTodayStr();
  if (!state.recentSubjLog[today] || typeof state.recentSubjLog[today] !== "object") {
    state.recentSubjLog[today] = {};
  }
  state.recentSubjLog[today][subj] = (Number(state.recentSubjLog[today][subj]) || 0) + Math.max(1, Number(count) || 1);
  // 僅保留近 14 天，維持存檔輕量
  const keepSet = new Set(_getPastLocalDateStrs(14));
  Object.keys(state.recentSubjLog).forEach(k => {
    if (!keepSet.has(k)) delete state.recentSubjLog[k];
  });
}

function getLeastPlayedSubjects7d() {
  if (!state) return [];
  const log = (state.recentSubjLog && typeof state.recentSubjLog === "object") ? state.recentSubjLog : {};
  const dates7 = _getPastLocalDateStrs(7);
  const totals = { "國語": 0, "數學": 0, "自然": 0, "社會": 0, "英文": 0 };
  let sumAll = 0;
  dates7.forEach(ds => {
    const dayObj = log[ds];
    if (!dayObj || typeof dayObj !== "object") return;
    GENTLE_SUBJECTS_LIST.forEach(s => {
      const v = Number(dayObj[s]) || 0;
      if (v > 0) { totals[s] += v; sumAll += v; }
    });
  });
  // 當週完全未上線則不留上週欠債，維持輕鬆零壓力
  if (sumAll <= 0) return [];
  const vals = GENTLE_SUBJECTS_LIST.map(s => totals[s]);
  const maxVal = Math.max(...vals);
  const minVal = Math.min(...vals);
  if (minVal === maxVal) return [];
  // 依近 7 天次數由少到多排序（同分時優先讓英文有機會在溫柔邀請名單中曝光）
  const tieOrder = { "英文": 0, "自然": 1, "社會": 2, "數學": 3, "國語": 4 };
  const sorted = GENTLE_SUBJECTS_LIST.slice().sort((a, b) => {
    if (totals[a] !== totals[b]) return totals[a] - totals[b];
    return (tieOrder[a] ?? 9) - (tieOrder[b] ?? 9);
  });
  return sorted.filter(s => totals[s] < maxVal).slice(0, 2);
}

function claimGentleSubjectInviteBonus(subj) {
  if (!state || !GENTLE_SUBJECTS_LIST.includes(subj)) return null;
  const today = getTodayStr();
  if (state.gentleInviteBonusDate === today) return null;
  const least = getLeastPlayedSubjects7d();
  if (!least.includes(subj)) return null;
  state.gentleInviteBonusDate = today;
  state.stars = (state.stars || 0) + 15;
  if (typeof addPetEggProgress === "function") addPetEggProgress(1);
  return {
    subj,
    stars: 15,
    egg: 1,
    text: `🌱 完成小夥伴「${subj}」溫柔散步邀請：額外 +15 ⭐・+1 🥚！`
  };
}

function markDailyAction(type, n = 1) {
  ensureDaily();
  const today = getTodayStr();
  if (type === "petInteract") {
    state.daily.petInteractToday += n;
    state.weekly.petInteract += n;
    if (!state.weekly.activeDays.includes(today)) state.weekly.activeDays.push(today);
  } else if (type === "tts") {
    state.daily.ttsToday += n;
  }
}

function fulfillSouvenirWishIfPending() {
  const w = (typeof ensurePetWishState === "function") ? ensurePetWishState() : (state && state.cottageSouvenirWish);
  if (w && !w.fulfilled) {
    w.fulfilled = true;
    return true;
  }
  return false;
}

function recordSpecialPlayProgress(modeKey = "special", correctDelta = 0) {
  ensureDaily();
  fulfillSouvenirWishIfPending();
  const today = getTodayStr();
  state.daily.specialClearsToday = (state.daily.specialClearsToday || 0) + 1;
  state.weekly.specialPlays = (state.weekly.specialPlays || 0) + 1;
  if (!state.weekly.activeDays.includes(today)) state.weekly.activeDays.push(today);
  if (modeKey && !state.weekly.modes.includes(modeKey)) state.weekly.modes.push(modeKey);
  if (correctDelta > 0) {
    state.daily.correctCnt = (state.daily.correctCnt || 0) + correctDelta;
    state.weekly.correctCnt = (state.weekly.correctCnt || 0) + correctDelta;
  }
}

function syncDailyProgress(isCorrect, isCombo3, isClear = false, meta = null) {
  ensureDaily();
  const today = getTodayStr();
  if (isCorrect) {
    state.daily.correctCnt += 1;
    state.weekly.correctCnt = (state.weekly.correctCnt || 0) + 1;
    if (meta && meta.isPurify) {
      state.daily.purifyToday += 1;
      state.weekly.purifyCnt = (state.weekly.purifyCnt || 0) + 1;
    }
  }
  if (isCombo3) {
    state.daily.combo3Cnt += 1;
    state.weekly.combo3Cnt = (state.weekly.combo3Cnt || 0) + 1;
  }
  if (isClear) {
    state.daily.clearCnt += 1;
    if (!state.weekly.activeDays.includes(today)) state.weekly.activeDays.push(today);
    const modeTag = (meta && meta.isPurify) ? "purify" : "stage";
    if (!state.weekly.modes.includes(modeTag)) state.weekly.modes.push(modeTag);
    if (meta) {
      if (meta.subject && ["國語","數學","自然","社會","英文"].includes(meta.subject)) {
        state.daily.subjectClears[meta.subject] = (state.daily.subjectClears[meta.subject] || 0) + 1;
        if (!state.weekly.subjects.includes(meta.subject)) state.weekly.subjects.push(meta.subject);
        recordRecentSubjectPlay(meta.subject, 1);
      }
      if (meta.isPerfect) {
        state.daily.perfectClearsToday += 1;
        state.weekly.perfectClears = (state.weekly.perfectClears || 0) + 1;
      }
      if (meta.isHighTier) state.daily.highTierClearsToday += 1;
      if (meta.isLuckyDouble) state.daily.luckyClearsToday += 1;
    }
  }
}

function applyDailyStampReward(isCrownUpgrade = false) {
  const d = state.daily;
  const w = state.weekly;
  const today = d.date;
  const msgs = [];
  let sumStars = 0, sumEgg = 0, gotItem = 0;
  if (isCrownUpgrade && !d.crownDates.includes(today)) {
    d.crownDates.push(today);
    msgs.push("👑 升級閃亮皇冠章！");
  }
  if (!d.stampedDates.includes(today)) {
    d.stampedDates.push(today);
    if (!w.activeDays.includes(today)) w.activeDays.push(today);
    const totalStamps = d.stampedDates.length;
    const dayInCycle = ((totalStamps - 1) % 7) + 1;
    msgs.push(isCrownUpgrade ? "👑 今日皇冠印章已蓋！" : "🐾 今日乖寶寶印章已蓋！");
    if (dayInCycle === 5) {
      state.stars += 100; sumStars += 100;
      msgs.push("🎉 集點第 5 天加贈 +100 ⭐！");
    } else if (dayInCycle === 7) {
      const recent7 = d.stampedDates.slice(-7);
      const crownsInCycle = recent7.filter(dt => (d.crownDates || []).includes(dt)).length;
      const isDeluxe = crownsInCycle >= 3;
      const giftStars = isDeluxe ? 300 : 200;
      const giftEggs = isDeluxe ? 4 : 3;
      const giftItems = isDeluxe ? 2 : 1;
      state.stars += giftStars; sumStars += giftStars;
      if (typeof addPetEggProgress === "function") { addPetEggProgress(giftEggs); sumEgg += giftEggs; }
      for (let gi = 0; gi < giftItems; gi++) { if (typeof grantRandomBattleItem === "function") { grantRandomBattleItem(); gotItem += 1; } }
      msgs.push(isDeluxe ? `👑 皇冠豪華大禮包：+${giftStars} ⭐、孵蛋 +${giftEggs}、隨機道具 ×${giftItems}！` : `🎁 7 天星光大禮包：+${giftStars} ⭐、孵蛋 +${giftEggs}、隨機道具！`);
    } else {
      state.stars += 20; sumStars += 20;
      if (typeof addPetEggProgress === "function") { addPetEggProgress(1); sumEgg += 1; }
      msgs.push("✨ 每日蓋章小確幸：+20 ⭐、孵蛋 +1！");
    }
  }
  return { sumStars, sumEgg, gotItem, msgs };
}

function buildTodayDailyQuests() {
  ensureDaily();
  const d = state.daily;
  const dow = new Date().getDay();
  const daySubjMap = { 1: "國語", 2: "數學", 3: "自然", 4: "社會", 5: "英文" };
  const daySubjIcons = { "國語": "🌸", "數學": "💎", "自然": "🌿", "社會": "⛵", "英文": "🪄" };
  const targetSubj = daySubjMap[dow] || "";
  const gNum = (typeof getGradeMeta === "function") ? getGradeMeta(CLOUD_GRADE).num : 4;
  const isLowGrade = gNum <= 2;

  const t1 = {
    id: "d1", hero: "purin", accent: "#f59e0b", avBg: "#fef3c7",
    name: "熱身小冒險：過關任意 2 場",
    cur: Math.min(2, d.clearCnt), goal: 2,
    rewardStars: 30, rewardEgg: 0, rewardExp: 0, go: "map"
  };

  const t2 = targetSubj
    ? {
        id: "d2", hero: "pochacco", accent: "#0ea5e9", avBg: "#e0f2fe",
        name: `今日${daySubjIcons[targetSubj] || ""}${targetSubj}日：過關 1 場${targetSubj}`,
        cur: Math.min(1, d.subjectClears[targetSubj] || 0), goal: 1,
        rewardStars: 50, rewardEgg: 0, rewardExp: 0, go: "subj:" + targetSubj
      }
    : {
        id: "d2", hero: "pochacco", accent: "#0ea5e9", avBg: "#e0f2fe",
        name: "週末雙倍樂：過關 1 場幸運雙倍關",
        cur: Math.min(1, d.luckyClearsToday || 0), goal: 1,
        rewardStars: 50, rewardEgg: 0, rewardExp: 0, go: "map"
      };

  const seedBase = Number(String(d.date || "").replace(/-/g, "")) || 1;
  const dueWrongCnt = (typeof getDueWrongEntries === "function") ? getDueWrongEntries().length : (state.wrongBank || []).length;
  const hasWrongs = (state.wrongBank || []).length >= 3 || dueWrongCnt >= 1;
  const funTask = isLowGrade
    ? { id: "d3_tts", name: "請布丁狗唸 1 次題目或單字", cur: Math.min(1, d.ttsToday || 0), goal: 1, rewardStars: 40, rewardEgg: 2, rewardExp: 0, go: "map" }
    : { id: "d3_special", name: "玩 1 場特別挑戰小遊戲", cur: Math.min(1, d.specialClearsToday || 0), goal: 1, rewardStars: 40, rewardEgg: 2, rewardExp: 0, go: "special" };

  const t3Pool = [
    funTask,
    { id: "d3_pet", name: "回小屋摸摸寵物互動 1 次", cur: Math.min(1, d.petInteractToday || 0), goal: 1, rewardStars: 40, rewardEgg: 2, rewardExp: 0, go: "cottage" },
    { id: "d3_perf", name: "達成 1 次全對零失誤過關", cur: Math.min(1, d.perfectClearsToday || 0), goal: 1, rewardStars: 40, rewardEgg: 2, rewardExp: 0, go: "map" },
    { id: "d3_purify", name: (hasWrongs ? (dueWrongCnt > 0 ? `記憶小鬧鐘到期 ${dueWrongCnt} 題：複習 3 題` : "在記憶小鬧鐘重溫 3 題") : "在戰鬥中打出 1 次 3 連擊"), cur: (hasWrongs ? Math.min(3, d.purifyToday || 0) : Math.min(1, d.combo3Cnt || 0)), goal: (hasWrongs ? 3 : 1), rewardStars: 40, rewardEgg: 2, rewardExp: 0, go: (hasWrongs ? "purify" : "map") }
  ];
  const t3Pick = t3Pool[(seedBase + (d.rerollSeed || 0)) % t3Pool.length];
  const t3 = {
    ...t3Pick, id: "d3",
    hero: state.cinnamonUnlocked ? "cinnamon" : "purin",
    accent: "#ec4899", avBg: "#fce7f3",
    canReroll: !d.rerollUsed && !d.claimedTasks.includes("d3")
  };

  const hasEliteUnlocked = STAGES.some(s => (s.tier === "elite" || s.tier === "hero") && isStageUnlocked(s));
  const t4Done = hasEliteUnlocked ? ((d.highTierClearsToday || 0) >= 1 || (d.correctCnt || 0) >= 10) : ((d.correctCnt || 0) >= 10);
  const t4 = hasEliteUnlocked
    ? {
        id: "d4", hero: "captain", accent: "#8b5cf6", avBg: "#ede9fe",
        name: "打贏 1 關菁英以上 或 答對 10 題",
        cur: t4Done ? 1 : 0, goal: 1,
        progLabel: (d.highTierClearsToday || 0) >= 1 ? "菁英已破關 ✓" : `答對 ${Math.min(10, d.correctCnt || 0)}/10 題`,
        progRatio: t4Done ? 1 : Math.min(0.95, (d.correctCnt || 0) / 10),
        rewardStars: 60, rewardEgg: 0, rewardExp: 80, go: "world3"
      }
    : {
        id: "d4", hero: "captain", accent: "#8b5cf6", avBg: "#ede9fe",
        name: "答題小高手：今日累計答對 10 題",
        cur: Math.min(10, d.correctCnt || 0), goal: 10,
        rewardStars: 60, rewardEgg: 0, rewardExp: 80, go: "map"
      };

  return [t1, t2, t3, t4];
}

function getWeeklyThemePool() {
  ensureDaily();
  const w = state.weekly;
  const subjN = (w.subjects || []).length;
  const modeN = (w.modes || []).length;
  const petN = w.petInteract || 0;
  const eggN = w.eggProgress || 0;
  const perfN = w.perfectClears || 0;
  const purN = w.purifyCnt || 0;
  const spN = w.specialPlays || 0;
  const dqN = w.dailyTasksDone || 0;
  return [
    {
      key: "explore", badge: "🌈 多元探險週",
      name: "本週驚喜：多元探險週",
      sub: `體驗 3 種學科(${Math.min(3, subjN)}/3) 或 3 種玩法(${Math.min(3, modeN)}/3)`,
      cur: (subjN >= 3 || modeN >= 3) ? 1 : 0, goal: 1,
      progRatio: Math.min(1, Math.max(subjN / 3, modeN / 3)),
      progText: subjN >= modeN ? `${Math.min(3, subjN)}/3 學科` : `${Math.min(3, modeN)}/3 玩法`
    },
    {
      key: "cottage", badge: "🐾 小屋暖心週",
      name: "本週驚喜：小屋暖心週",
      sub: `摸寵物互動 3 次(${Math.min(3, petN)}/3) 或 孵蛋 +6(${Math.min(6, eggN)}/6)`,
      cur: (petN >= 3 || eggN >= 6) ? 1 : 0, goal: 1,
      progRatio: Math.min(1, Math.max(petN / 3, eggN / 6)),
      progText: (eggN / 6) >= (petN / 3) ? `孵蛋 ${Math.min(6, eggN)}/6` : `互動 ${Math.min(3, petN)}/3`
    },
    {
      key: "precision", badge: "🛡️ 閃耀精準週",
      name: "本週驚喜：閃耀精準週",
      sub: `全對零失誤 2 次(${Math.min(2, perfN)}/2) 或 重溫 5 題(${Math.min(5, purN)}/5)`,
      cur: (perfN >= 2 || purN >= 5) ? 1 : 0, goal: 1,
      progRatio: Math.min(1, Math.max(perfN / 2, purN / 5)),
      progText: (purN / 5) >= (perfN / 2) ? `重溫 ${Math.min(5, purN)}/5` : `零失誤 ${Math.min(2, perfN)}/2`
    },
    {
      key: "arcade", badge: "🎮 遊樂場派對週",
      name: "本週驚喜：遊樂場派對週",
      sub: `玩 2 場特別挑戰(${Math.min(2, spN)}/2) 或 解 6 個每日任務(${Math.min(6, dqN)}/6)`,
      cur: (spN >= 2 || dqN >= 6) ? 1 : 0, goal: 1,
      progRatio: Math.min(1, Math.max(spN / 2, dqN / 6)),
      progText: (spN / 2) >= (dqN / 6) ? `小遊戲 ${Math.min(2, spN)}/2` : `任務 ${Math.min(6, dqN)}/6`
    }
  ];
}

function buildWeeklyQuests() {
  ensureDaily();
  const w = state.weekly;
  const wkNum = Number(String(w.weekKey || "").replace(/\D/g, "")) || 0;
  const pool = getWeeklyThemePool();
  const picked = pool[(wkNum + (w.themeSeed || 0)) % pool.length];
  const daysN = (w.activeDays || []).length;
  const dqN = w.dailyTasksDone || 0;
  return {
    themeBadge: picked.badge,
    quests: [
      {
        id: "w1", hero: "purin", accent: "#f59e0b", avBg: "#fef3c7",
        name: "本週知識累積王", sub: "全模式累計答對 50 題（主線/小遊戲皆算）",
        cur: Math.min(50, w.correctCnt || 0), goal: 50,
        progRatio: Math.min(1, (w.correctCnt || 0) / 50), progText: `${Math.min(50, w.correctCnt || 0)}/50`,
        desc: "+200 ⭐", stars: 200, egg: 0, item: false, canSwapTheme: false
      },
      {
        id: "w2", hero: state.cinnamonUnlocked ? "cinnamon" : "purin", accent: "#8b5cf6", avBg: "#ede9fe",
        name: picked.name, sub: picked.sub,
        cur: picked.cur, goal: picked.goal,
        progRatio: picked.progRatio, progText: picked.progText,
        desc: "+150 ⭐ +🥚5", stars: 150, egg: 5, item: false,
        canSwapTheme: !w.themeRerolled && !(w.claimed || []).includes("w2")
      },
      {
        id: "w3", hero: "pochacco", accent: "#0ea5e9", avBg: "#e0f2fe",
        name: "本週勤學星光獎", sub: `上線滿 3 天(${Math.min(3, daysN)}/3) 或 完成 8 每日任務(${Math.min(8, dqN)}/8)`,
        cur: (daysN >= 3 || dqN >= 8) ? 1 : 0, goal: 1,
        progRatio: Math.min(1, Math.max(daysN / 3, dqN / 8)),
        progText: (daysN / 3) >= (dqN / 8) ? `${Math.min(3, daysN)}/3 天` : `${Math.min(8, dqN)}/8 任務`,
        desc: "+300 ⭐ +道具", stars: 300, egg: 0, item: true, canSwapTheme: false
      }
    ]
  };
}

let _dailyModalTab = "";

function openDailyModal(forcedTab = null) {
  ensureDaily();
  const d = state.daily;
  const w = state.weekly;
  const tasks = buildTodayDailyQuests();
  const doneCount = tasks.filter(t => t.cur >= t.goal || d.claimedTasks.includes(t.id)).length;
  const activityScore = doneCount * 25;
  const stampCount = d.stampedDates.length;
  const cyclePos = stampCount === 0 ? 0 : (((stampCount - 1) % 7) + 1);
  const dow = new Date().getDay();
  const isWeekend = (dow === 0 || dow === 6);
  const stampChestScore = isWeekend ? 50 : 75;

  const weeklyBuilt = buildWeeklyQuests();
  const weeklyList = weeklyBuilt.quests;
  const claimableTaskCnt = tasks.filter(t => t.cur >= t.goal && !d.claimedTasks.includes(t.id)).length;
  const projScore = Math.min(100, (d.claimedTasks.length + claimableTaskCnt) * 25);
  const claimableChestCnt = [50, 75, 100].filter(sc => projScore >= sc && !d.claimedChests.includes(sc)).length;
  const claimableWeeklyCnt = weeklyList.filter(wq => wq.cur >= wq.goal && !(w.claimed || []).includes(wq.id)).length;
  const totalClaimableAll = claimableTaskCnt + claimableChestCnt + claimableWeeklyCnt;
  const dailyTabBadge = claimableTaskCnt + claimableChestCnt;

  if (forcedTab) _dailyModalTab = forcedTab;
  else if (!_dailyModalTab) _dailyModalTab = (dailyTabBadge === 0 && claimableWeeklyCnt > 0) ? "weekly" : "today";
  const curTab = _dailyModalTab === "weekly" ? "weekly" : "today";

  // Scheme 1 + 2 Hybrid Banner selection (weekday=wood, weekend=candy, weekly=star, or user-chosen override)
  const stylePref = state.dailyBulletinStyle || "auto";
  const activeBoardKey = stylePref === "auto"
    ? (curTab === "weekly" ? "star" : (isWeekend ? "candy" : "wood"))
    : stylePref;
  const boardMeta = {
    wood:  { img: ASSETS.bulletinWood,  corkBg: "#fdf6e7", corkBorder: "#d9a570", dotCol: "#ead9be", label: "森系木屋" },
    candy: { img: ASSETS.bulletinCandy, corkBg: "#fff1f5", corkBorder: "#f472b6", dotCol: "#fbcfe8", label: "粉彩糖果" },
    star:  { img: ASSETS.bulletinStar,  corkBg: "#f5f3ff", corkBorder: "#a78bfa", dotCol: "#ddd6fe", label: "星光學院" }
  }[activeBoardKey] || { img: ASSETS.bulletinWood, corkBg: "#fdf6e7", corkBorder: "#d9a570", dotCol: "#ead9be", label: "森系木屋" };

  const getAvatarUrl = (heroKey) => {
    if (heroKey === "captain") return (typeof getHeroSkinImg === "function") ? getHeroSkinImg(state.hero || "purin", state.activeSkin || "default") : HEROES[state.hero || "purin"].img;
    if (heroKey === "cinnamon") return (typeof getHeroSkinImg === "function") ? getHeroSkinImg("cinnamon", state.activeSkin || "default") : HEROES.cinnamon.img;
    if (heroKey === "pochacco") return (typeof getHeroSkinImg === "function") ? getHeroSkinImg("pochacco", state.activeSkin || "default") : HEROES.pochacco.img;
    return (typeof getHeroSkinImg === "function") ? getHeroSkinImg("purin", state.activeSkin || "default") : HEROES.purin.img;
  };

  const totalCorrectAll = state.totalCorrect || 0;
  const nextMilestone = totalCorrectAll < 100 ? 100 : (Math.ceil((totalCorrectAll + 1) / 100) * 100);
  const capId = state.hero || "purin";
  const capName = HEROES[capId] ? HEROES[capId].name.split("｜")[0] : "布丁狗";
  const capImg = getAvatarUrl("captain");

  // v6.50.29: 每日自動輪替夥伴 4:1 水彩橫幅＋角色動態記憶台詞
  const _daySeed = Number(String(d.date || "").replace(/\D/g, "")) || new Date().getDate();
  const _dutyPool = [
    { id: "purin",    name: "布丁狗", img: "./assets/images/banner_daily_purin.webp?v=6.50.29",    padL: "pl-[41%]", border: "#E6C27A", badgeCls: "bg-[#FFF2CC] text-[#7A4A0A] border-[#E5B85B]" },
    { id: "pochacco", name: "帕恰狗", img: "./assets/images/banner_daily_pochacco.webp?v=6.50.29", padL: "pl-[38%]", border: "#9AD2C0", badgeCls: "bg-[#DDF5EC] text-[#1A5942] border-[#8ECBB5]" },
    { id: "cinnamon", name: "大耳狗", img: "./assets/images/banner_daily_cinna.webp?v=6.50.29",    padL: "pl-[38%]", border: "#B7C5EC", badgeCls: "bg-[#EAE6FC] text-[#45327A] border-[#B6A7E6]" }
  ];
  const _dutyNow = _dutyPool[_daySeed % _dutyPool.length];
  const _bestTw = Number(state.bestTowerFloor || 0);
  const _streakNow = Number(state.winStreak || 0);
  let _memLine = `已累計答對 ${totalCorrectAll.toLocaleString()} 題囉！`;
  if (_bestTw >= 51 && (_daySeed % 3 === 0)) {
    _memLine = `星穹裏塔爬到第 ${_bestTw} 層太神啦！`;
  } else if (_streakNow >= 5 && (_daySeed % 2 === 0)) {
    _memLine = `目前 ${_streakNow} 連勝超帥！今天繼續保持手感吧！`;
  }

  let bannerRightHtml = "";
  if (curTab === "today") {
    if (doneCount >= 4) {
      bannerRightHtml = `
        <span class="inline-block px-2 py-0.5 rounded-full border text-[10.5px] font-black ${_dutyNow.badgeCls}">今日值日生・${_dutyNow.name}</span>
        <div class="text-[13.5px] sm:text-base font-black text-[#7A2044] leading-snug mt-1">🎉 今日 4/4 全制霸！${_memLine}</div>
        <div class="text-xs font-bold text-stone-600 leading-snug mt-0.5">再答對 ${nextMilestone - totalCorrectAll} 題就突破 ${nextMilestone} 題大關！</div>`;
    } else {
      const needStampTasks = Math.max(0, (isWeekend ? 2 : 3) - doneCount);
      const tipLine = needStampTasks > 0
        ? `再玩 ${needStampTasks} 個任務就能蓋${isWeekend ? "週末輕鬆" : "今日"}印章喔！`
        : `今日印章條件已達成 ✓！衝 4/4 可升級👑皇冠章`;
      bannerRightHtml = `
        <span class="inline-block px-2 py-0.5 rounded-full border text-[10.5px] font-black ${_dutyNow.badgeCls}">今日值日生・${_dutyNow.name}</span>
        <div class="text-[13.5px] sm:text-base font-black text-[#5C3A1C] leading-snug mt-1">${_memLine}</div>
        <div class="text-xs font-bold text-stone-600 leading-snug mt-0.5">${tipLine}</div>`;
    }
  } else {
    const leftTo5 = ((5 - (stampCount % 7)) + 7) % 7;
    const stampTip = leftTo5 === 0
      ? "下次蓋章就能帶走第 5 天 +100⭐ 驚喜禮！"
      : `累計不歸零！再集 ${leftTo5} 天領 +100⭐`;
    bannerRightHtml = `
      <span class="inline-block px-2.5 py-0.5 rounded-full bg-violet-100 border border-violet-300 text-violet-800 text-[11px] font-black">${weeklyBuilt.themeBadge}</span>
      <div class="text-sm sm:text-base font-black text-indigo-800 leading-snug mt-1">已累積 ${stampCount} 個乖寶寶印章！</div>
      <div class="text-xs sm:text-[13px] font-bold text-stone-600 leading-snug mt-0.5">${stampTip}</div>`;
  }
  if (typeof renderWatercolorHtmlSafe === "function") bannerRightHtml = renderWatercolorHtmlSafe(bannerRightHtml, "w-3.5 h-3.5 inline-block object-contain align-[-2px] shrink-0");

  // v6.50.30: 今日免費驚喜（依解鎖進度與續關狀態動態顯示，純享樂零催促）
  const _todayStrG = (typeof getTodayStr === "function") ? getTodayStr() : (d.date || "");
  const _roomKeysNow = (state.cottageRooms && typeof state.cottageRooms === "object") ? Object.keys(state.cottageRooms) : [];
  const _hasTeaUnlock = _roomKeysNow.length >= 2 || !!(state.cottageRooms && state.cottageRooms.room2);
  const _hasWishUnlock = _roomKeysNow.length >= 3 || !!(state.cottageRooms && state.cottageRooms.room3);
  const _unreadMailCnt = (typeof getUnreadMailboxCount === "function") ? getUnreadMailboxCount() : 0;
  const _luckyIdsNow = (typeof getDailyBonusStageIds === "function") ? getDailyBonusStageIds() : [];
  const _unclaimedLuckyId = _luckyIdsNow.find(lid => typeof isDailyDoubleClaimed === "function" ? !isDailyDoubleClaimed(lid) : true) || _luckyIdsNow[0] || "";
  const _luckyAllDone = _luckyIdsNow.length > 0 && _luckyIdsNow.every(lid => typeof isDailyDoubleClaimed === "function" && isDailyDoubleClaimed(lid));
  const _twSavedNow = (typeof getTowerSavedRun === "function") ? getTowerSavedRun() : null;
  const _twWeekNow = (typeof ensureTowerWeekly === "function") ? ensureTowerWeekly() : null;
  const _hasTowerResume = !!(_twSavedNow && _twWeekNow && _twSavedNow.weekKey === _twWeekNow.weekKey);
  const _giftCards = [];
  if (_hasTeaUnlock) {
    _giftCards.push({ id: "tea", icon: "./assets/images/tea/tea_purin_01.webp", label: "下午茶", done: false, sub: "小屋開派對" });
  }
  if (_hasWishUnlock) {
    _giftCards.push({ id: "wish", icon: "./assets/images/icons/icon_cot_wish.webp", label: "流星許願", done: false, sub: "許願領好禮" });
  }
  if (!_hasTeaUnlock && !_hasWishUnlock) {
    _giftCards.push({ id: "cottage", icon: "./assets/images/icons/icon_ui_house.webp", label: "冒險小屋", done: false, sub: "陪夥伴玩" });
  }
  _giftCards.push({ id: "lucky", icon: "./assets/images/icons/icon_ui_star.webp", label: "雙倍關卡", done: _luckyAllDone, sub: _luckyAllDone ? "已收成" : "星星雙倍領" });
  if (_hasTowerResume) {
    _giftCards.push({ id: "tower", icon: "./assets/images/icons/icon_mode_tower.webp", label: `第${_twSavedNow.towerFloor || 1}層續關`, done: false, sub: "接著爬塔" });
  }
  if (_unreadMailCnt > 0) {
    _giftCards.push({ id: "mail", icon: "./assets/images/icon_mail_new.webp", label: `新信 (${_unreadMailCnt})`, done: false, sub: "快拆信！" });
  }
  const _giftColsCls = _giftCards.length >= 4 ? "grid-cols-4" : (_giftCards.length === 2 ? "grid-cols-2" : "grid-cols-3");
  const _giftStripHtml = curTab === "today" ? `
    <div class="p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#ECD5B4] space-y-1.5 shadow-2xs">
      <div class="flex items-center justify-between text-[11px] font-black text-[#7A4A0A]">
        <span>🎁 今日好康驚喜（點一下就去）</span>
        <span class="text-[10px] font-bold text-stone-500">每天刷新</span>
      </div>
      <div class="grid ${_giftColsCls} gap-1.5">
        ${_giftCards.map(g => `
          <button type="button" data-daily-gift="${g.id}" class="btn-daily-gift sanrio-btn p-1.5 rounded-xl border-2 text-center flex flex-col items-center justify-center gap-0.5 relative ${g.done ? "bg-emerald-50/75 border-emerald-200 opacity-75" : "bg-[#FFFBF0] hover:bg-[#FFF3D6] border-[#E8C988] shadow-2xs"}">
            ${g.done ? `<span class="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 text-white text-[9px] font-black flex items-center justify-center">✓</span>` : ""}
            <img src="${g.icon}" alt="${g.label}" class="w-8 h-8 object-contain" />
            <div class="text-[11px] font-black text-stone-800 leading-tight whitespace-nowrap">${g.label}</div>
            <div class="text-[9.5px] font-bold ${g.done ? "text-emerald-700" : "text-amber-800"} leading-none">${g.sub}</div>
          </button>`).join("")}
      </div>
    </div>` : "";

  const oneClickBannerHtml = window._lastDailyClaimSummary
    ? `<div class="p-2.5 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-xs font-black text-emerald-900 text-center">${escapeHtmlSafe(window._lastDailyClaimSummary)}</div>`
    : "";
  window._lastDailyClaimSummary = "";

  let bodyHtml = "";
  if (curTab === "today") {
    const chests = [
      { score: 50,  need: 2, img: "./assets/images/icons/icon_chest_bronze.webp", label: "銅寶箱",   desc: isWeekend ? "+40⭐・今日蓋章" : "+40⭐" },
      { score: 75,  need: 3, img: "./assets/images/icons/icon_chest_silver.webp", label: "銀寶箱",   desc: isWeekend ? "+60⭐・蛋+2" : "+60⭐・蛋+2・蓋章" },
      { score: 100, need: 4, img: "./assets/images/icons/icon_chest_gold.webp",   label: "金皇冠箱", desc: "+80⭐・+100 經驗" }
    ];
    const _wcDq = (s, cls) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, cls || "w-3.5 h-3.5 inline-block object-contain align-[-2px]") : s;
    const chestsHtml = chests.map(c => {
      const unlocked = activityScore >= c.score;
      const claimed = d.claimedChests.includes(c.score);
      const chestVisual = claimed
        ? `<div class="relative inline-flex items-center justify-center"><img src="${c.img}" alt="${c.label}" class="w-14 h-14 sm:w-16 sm:h-16 mx-auto object-contain opacity-55 grayscale-[30%]" /><span class="absolute -bottom-0.5 -right-0.5 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[9.5px] font-black shadow-xs">✓ 已領</span></div>`
        : `<img src="${c.img}" alt="${c.label}" class="w-14 h-14 sm:w-16 sm:h-16 mx-auto object-contain ${unlocked ? "drop-shadow-[0_0_10px_rgba(251,191,36,0.85)] scale-105" : "drop-shadow-2xs opacity-90"} transition-transform" />`;
      return `
        <button data-chest-score="${c.score}" ${(!unlocked || claimed) ? "disabled" : ""}
          class="dq-chest-btn sanrio-btn pt-2 pb-2 px-1.5 rounded-2xl border-2 text-center transition-all flex flex-col items-center justify-between ${claimed ? "bg-emerald-50/90 border-emerald-300" : (unlocked ? "bg-gradient-to-b from-amber-100 via-yellow-50 to-rose-100 border-amber-400 shadow-md dq-chest-glow" : "bg-white border-stone-200")}">
          <div class="my-0.5 flex items-center justify-center">${chestVisual}</div>
          <div class="text-xs font-black ${unlocked && !claimed ? "text-amber-900" : "text-stone-800"}">${c.label}</div>
          <div class="text-[10px] font-bold leading-tight mt-0.5 whitespace-nowrap ${unlocked && !claimed ? "text-rose-600" : "text-stone-500"}">${claimed ? "已入袋" : (unlocked ? "✨ 點此開箱！" : _wcDq(c.desc, "w-3 h-3 inline-block object-contain align-[-2px]"))}</div>
        </button>`;
    }).join("");

    const sortedTasks = [...tasks].sort((a, b) => {
      const ra = d.claimedTasks.includes(a.id) ? 0 : (a.cur >= a.goal ? 2 : 1);
      const rb = d.claimedTasks.includes(b.id) ? 0 : (b.cur >= b.goal ? 2 : 1);
      return rb - ra;
    });

    const tasksHtml = sortedTasks.map(t => {
      const done = t.cur >= t.goal;
      const claimed = d.claimedTasks.includes(t.id);
      if (claimed) {
        return `
          <div class="px-3 py-2 rounded-xl bg-emerald-50/90 border-2 border-emerald-200 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <img src="${getAvatarUrl(t.hero)}" class="w-6 h-6 object-contain shrink-0 opacity-85" alt="hero" />
              <span class="text-xs font-black text-emerald-900 truncate inline-flex items-center gap-1">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(`✅ ${t.name}`, "w-3.5 h-3.5 inline-block object-contain shrink-0") : `✅ ${t.name}`}</span>
            </div>
            <span class="px-2 py-0.5 rounded-lg bg-[#D6F0E4] text-[#1E5D46] border border-[#7BC2A4] text-[10px] font-black shrink-0">已領</span>
          </div>`;
      }
      const pct = t.progRatio !== undefined ? Math.round(t.progRatio * 100) : Math.min(100, Math.round((t.cur / Math.max(1, t.goal)) * 100));
      const progTxt = t.progLabel || `${t.cur} / ${t.goal}`;
      const rwDesc = `+${t.rewardStars}⭐${t.rewardEgg ? ` +🥚${t.rewardEgg}` : ""}${t.rewardExp ? ` +${t.rewardExp} 經驗` : ""}`;
      const rightHtml = done
        ? `<button data-dq-claim="${t.id}" class="dq-claim-btn sanrio-btn px-3 py-2 rounded-xl bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] text-[#6E1F3F] border border-[#DF8EAA] text-xs font-black whitespace-nowrap shadow animate-pulse">🎁 領取</button>`
        : `<button data-dq-go="${t.go}" class="dq-go-btn sanrio-btn px-2.5 py-2 rounded-xl bg-white hover:bg-pink-50 border-2 border-pink-300 text-pink-700 text-xs font-black whitespace-nowrap">前往 ➜</button>`;
      return `
        <div class="relative py-2.5 pr-2.5 pl-3.5 rounded-2xl border-2 ${done ? "bg-amber-50 border-amber-400 shadow-sm" : "bg-white border-amber-200/80 shadow-xs"} flex items-center justify-between gap-2 overflow-hidden">
          <div class="absolute left-0 top-0 bottom-0 w-1.5" style="background:${t.accent};"></div>
          <div class="w-11 h-11 rounded-full flex items-center justify-center shrink-0 border-2" style="background:${t.avBg};border-color:${t.accent};">
            <img src="${getAvatarUrl(t.hero)}" class="w-9 h-9 object-contain" alt="委託小夥伴" />
          </div>
          <div class="min-w-0 flex-1 space-y-1">
            <div class="text-xs sm:text-sm font-black text-stone-800 leading-snug">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(t.name, "w-4 h-4 inline-block object-contain align-[-3px] mx-0.5") : t.name}</div>
            <div class="flex items-center gap-2">
              <div class="flex-1 h-2 rounded-full bg-stone-100 overflow-hidden border border-stone-200">
                <div class="h-full rounded-full transition-all" style="width:${pct}%;background:${done ? "#10b981" : t.accent};"></div>
              </div>
              <span class="text-[10px] font-black text-stone-500 shrink-0">${progTxt}</span>
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-black text-amber-900">${rwDesc}</span>
              ${t.canReroll ? `<button id="btn-dq-reroll" class="px-2 py-0.5 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 text-[10px] font-black text-indigo-700">🎲 換一題</button>` : ""}
            </div>
          </div>
          ${rightHtml}
        </div>`;
    }).join("");

    const _dqNextHint = doneCount >= 4
      ? "🎉 今日 4/4 全制霸・三寶箱全解鎖！"
      : (doneCount === 3
          ? "👑 再完成 1 個就能開金皇冠箱 (+80⭐)！"
          : (doneCount === 2
              ? (isWeekend ? "✨ 再 1 個開銀寶箱 (+60⭐・孵蛋+2)！" : "🐾 再 1 個開銀寶箱＋蓋今日印章！")
              : (doneCount === 1
                  ? (isWeekend ? "🎁 再 1 個開銅寶箱＋蓋今日印章！" : "🎁 再 1 個就能開銅寶箱 (+40⭐)！")
                  : (isWeekend ? "🎉 週末完成 2 個就開銅寶箱＋蓋章！" : "🐾 再解 2 個開銅寶箱・3 個蓋章！"))));
    const _dqTrackPct = doneCount <= 0 ? 0 : (doneCount === 1 ? 10 : (doneCount === 2 ? 22 : (doneCount === 3 ? 55 : 100)));
    const _dqNodesHtml = [
      { need: 2, pos: "16.6%", reached: doneCount >= 2 },
      { need: 3, pos: "50%",   reached: doneCount >= 3 },
      { need: 4, pos: "83.3%", reached: doneCount >= 4 }
    ].map(n => `<span style="left:${n.pos};" class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 text-[10px] font-black flex items-center justify-center shadow-2xs transition-all ${n.reached ? "bg-amber-400 border-white text-white scale-110" : "bg-white border-amber-300 text-amber-700"}">${n.reached ? "✓" : n.need}</span>`).join("");
    bodyHtml = `
      <div class="p-2.5 rounded-2xl bg-white/95 border-2 border-amber-300 space-y-2 shadow-xs">
        <div class="flex items-center justify-between gap-1 text-xs font-black flex-wrap">
          <span class="text-amber-900">${_wcDq(`⭐ 今日完成 ${doneCount} / 4 個任務`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</span>
          <span class="text-[10.5px] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${doneCount >= 4 ? "bg-emerald-100 text-emerald-800" : (isWeekend ? "bg-pink-100 text-pink-700" : "bg-sky-100 text-sky-800")}">${_wcDq(_dqNextHint, "w-3.5 h-3.5 inline-block object-contain shrink-0")}</span>
        </div>
        <div class="pt-1.5 pb-1">
          <div class="relative w-full h-3 rounded-full bg-amber-50 border border-amber-200 overflow-visible">
            <div class="h-full rounded-full bg-gradient-to-r from-amber-400 via-pink-400 to-amber-300 transition-all duration-500" style="width:${_dqTrackPct}%;"></div>
            ${_dqNodesHtml}
          </div>
        </div>
        <div class="grid grid-cols-3 gap-1.5">${chestsHtml}</div>
      </div>
      <div class="space-y-2">${tasksHtml}</div>`;
  } else {
    const avP7 = (typeof ASSETS !== "undefined" && ASSETS.avatarPurin) ? ASSETS.avatarPurin : "./assets/avatar_purin.webp";
    const avPo7 = (typeof ASSETS !== "undefined" && ASSETS.avatarPochacco) ? ASSETS.avatarPochacco : "./assets/avatar_pochacco.webp";
    const avC7 = (typeof ASSETS !== "undefined" && ASSETS.avatarCinnamon) ? ASSETS.avatarCinnamon : "./assets/avatar_cinnamon.webp";
    const needTodayTasks = isWeekend ? 2 : 3;
    const canManualStampNow = doneCount >= needTodayTasks && !d.stampedDates.includes(d.date);
    const curCycleStart = Math.floor(stampCount / 7) * 7;
    const curCycleDates = d.stampedDates.slice(curCycleStart);
    const crownsThisCycle = curCycleDates.filter(dt => (d.crownDates || []).includes(dt)).length;
    const deluxeActive = crownsThisCycle >= 3;
    const themeStamps = [
      { img: avP7, round: true, day: "第1天", lbl: "布丁章", rew: "+20⭐・蛋+1" },
      { img: avPo7, round: true, day: "第2天", lbl: "帕恰章", rew: "+20⭐・蛋+1" },
      { img: state.cinnamonUnlocked ? avC7 : "./assets/images/icons/icon_mono_sparkle.webp", round: !!state.cinnamonUnlocked, day: "第3天", lbl: state.cinnamonUnlocked ? "大耳章" : "星光章", rew: "+20⭐・蛋+1" },
      { img: "./assets/images/icons/icon_t_butterfly.webp", round: false, day: "第4天", lbl: "蝴蝶章", rew: "+20⭐・蛋+1" },
      { img: "./assets/images/icons/icon_mono_gift.webp", round: false, day: "第5天", lbl: "驚喜禮", rew: "+100⭐", bonus: true },
      { img: "./assets/images/icons/icon_mono_rainbow.webp", round: false, day: "第6天", lbl: "彩虹章", rew: "+20⭐・蛋+1" },
      { img: "./assets/images/icons/icon_mono_gift.webp", round: false, day: "第7天", lbl: deluxeActive ? "皇冠豪華禮包" : "星光大禮包", rew: deluxeActive ? "+300⭐・蛋+4・道具×2" : "+200⭐・蛋+3・道具×1", grand: true }
    ];
    const renderStampCell = (ts, i) => {
      const filled = i < cyclePos;
      const isNextReady = canManualStampNow && i === cyclePos;
      const slotDate = filled ? curCycleDates[i] : "";
      const isCrownSlot = !!(slotDate && (d.crownDates || []).includes(slotDate));
      const circleCls = filled
        ? "w-10 h-10 rounded-full bg-gradient-to-br from-amber-50 to-pink-100 border-2 border-pink-400 flex items-center justify-center relative stamp-circle-stamped"
        : (isNextReady
            ? "w-10 h-10 rounded-full bg-amber-100 border-2 border-amber-500 flex items-center justify-center relative"
            : "w-10 h-10 rounded-full bg-white/80 border-2 border-dashed border-stone-300 flex items-center justify-center relative");
      const imgCls = filled
        ? `w-8 h-8 ${ts.round ? "rounded-full object-cover" : "object-contain"}`
        : (isNextReady
            ? `w-8 h-8 ${ts.round ? "rounded-full object-cover" : "object-contain"}`
            : `w-7 h-7 ${ts.round ? "rounded-full object-cover" : "object-contain"} opacity-35 grayscale-[45%]`);
      const crownPin = isCrownSlot ? `<img src="./assets/images/icons/icon_mono_crown.webp" alt="皇冠" class="w-4 h-4 object-contain absolute -top-1.5 -right-1.5 drop-shadow-xs" />` : "";
      const tagAttr = isNextReady ? `id="btn-stamp-today-cell" type="button"` : "";
      const tagOpen = isNextReady ? `<button ${tagAttr}` : `<div`;
      const tagClose = isNextReady ? `</button>` : `</div>`;
      if (ts.grand) {
        return `${tagOpen} class="col-span-2 p-2 rounded-2xl border-2 text-left flex items-center gap-2.5 transition-all ${isNextReady ? "sanrio-btn bg-gradient-to-r from-amber-100 via-yellow-50 to-pink-100 border-amber-400 stamp-slot-ready cursor-pointer" : (filled ? "bg-gradient-to-r from-amber-100 to-rose-100 border-amber-400" : "bg-gradient-to-r from-rose-50/90 via-amber-50/80 to-yellow-50/90 border-amber-300")}">
          <div class="${circleCls} shrink-0"><img src="${ts.img}" decoding="sync" alt="${ts.lbl}" class="${imgCls}" />${crownPin}</div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1 flex-wrap"><span class="text-[10px] font-black text-amber-700 whitespace-nowrap shrink-0">${ts.day}</span><span class="text-xs font-black text-rose-800 leading-tight whitespace-nowrap">${ts.lbl}</span></div>
            <div class="text-[10px] font-bold text-amber-900 leading-tight mt-0.5">${isNextReady ? "✨ 點我蓋章領大禮！" : ts.rew}</div>
          </div>
        ${tagClose}`;
      }
      return `${tagOpen} class="p-1.5 rounded-2xl border-2 text-center flex flex-col items-center justify-center gap-0.5 transition-all ${isNextReady ? "sanrio-btn bg-gradient-to-b from-amber-100 to-rose-50 border-amber-400 stamp-slot-ready cursor-pointer" : (filled ? "bg-amber-50/95 border-amber-300" : (ts.bonus ? "bg-rose-50/80 border-rose-200" : "bg-[#FFFDF9] border-stone-200"))}">
        <div class="text-[9.5px] font-black ${filled || isNextReady ? "text-amber-800" : "text-stone-400"}">${ts.day}</div>
        <div class="${circleCls}"><img src="${ts.img}" decoding="sync" alt="${ts.lbl}" class="${imgCls}" />${crownPin}</div>
        <div class="text-[9.5px] font-black leading-tight ${isNextReady ? "text-rose-600" : (filled || ts.bonus ? "text-amber-900" : "text-stone-500")}">${isNextReady ? "點我蓋章!" : ts.rew}</div>
      ${tagClose}`;
    };
    const stampsTopHtml = themeStamps.slice(0, 4).map((ts, i) => renderStampCell(ts, i)).join("");
    const stampsBotHtml = themeStamps.slice(4).map((ts, i) => renderStampCell(ts, i + 4)).join("");

    const sortedWeekly = [...weeklyList].sort((a, b) => {
      const ra = (w.claimed || []).includes(a.id) ? 0 : (a.cur >= a.goal ? 2 : 1);
      const rb = (w.claimed || []).includes(b.id) ? 0 : (b.cur >= b.goal ? 2 : 1);
      return rb - ra;
    });

    const weeklyHtml = sortedWeekly.map(wq => {
      const done = wq.cur >= wq.goal;
      const claimed = (w.claimed || []).includes(wq.id);
      if (claimed) {
        return `
          <div class="px-3 py-2 rounded-xl bg-emerald-50/90 border-2 border-emerald-200 flex items-center justify-between gap-2">
            <span class="text-xs font-black text-emerald-900 truncate">✅ ${wq.name}</span>
            <span class="px-2 py-0.5 rounded-lg bg-[#D6F0E4] text-[#1E5D46] border border-[#7BC2A4] text-[10px] font-black shrink-0">已領</span>
          </div>`;
      }
      const pct = Math.min(100, Math.round((wq.progRatio || 0) * 100));
      return `
        <div class="relative p-2.5 pl-3.5 rounded-2xl border-2 ${done ? "bg-indigo-50 border-indigo-400 shadow-sm" : "bg-white border-purple-200 shadow-xs"} flex items-center justify-between gap-2 overflow-hidden">
          <div class="absolute left-0 top-0 bottom-0 w-1.5" style="background:${wq.accent};"></div>
          <div class="w-11 h-11 rounded-full flex items-center justify-center shrink-0 border-2" style="background:${wq.avBg};border-color:${wq.accent};">
            <img src="${getAvatarUrl(wq.hero)}" class="w-9 h-9 object-contain" alt="每週委託" />
          </div>
          <div class="min-w-0 flex-1 space-y-1">
            <div class="text-xs sm:text-sm font-black text-stone-800 leading-tight">${wq.name}</div>
            <div class="text-[11px] font-bold text-stone-500 leading-snug">${wq.sub}</div>
            <div class="flex items-center gap-2">
              <div class="flex-1 h-2 rounded-full bg-stone-100 overflow-hidden border border-stone-200">
                <div class="h-full rounded-full transition-all" style="width:${pct}%;background:${done ? "#10b981" : wq.accent};"></div>
              </div>
              <span class="text-[10px] font-black text-stone-600 shrink-0">${wq.progText}</span>
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-black text-amber-900">${wq.desc}</span>
              ${wq.canSwapTheme ? `<button id="btn-wq-reroll" class="px-2 py-0.5 rounded-full bg-purple-50 hover:bg-purple-100 border border-purple-300 text-[10px] font-black text-purple-700">🎲 換主題</button>` : ""}
            </div>
          </div>
          ${done
            ? `<button data-wq-claim="${wq.id}" class="wq-claim-btn sanrio-btn px-3 py-2 rounded-xl bg-[#E2E4FA] hover:bg-[#D4D7F8] text-[#373982] border border-[#9AA0DF] text-xs font-black shrink-0 shadow animate-pulse">🎁 領大獎</button>`
            : `<span class="px-2 py-1 rounded-xl bg-stone-100 text-stone-500 text-[10px] font-black shrink-0">進行中</span>`}
        </div>`;
    }).join("");

    bodyHtml = `
      <div class="p-3 rounded-2xl bg-gradient-to-b from-[#FFFDF7] to-[#FFF8EC] border-2 border-amber-300 space-y-2 shadow-xs">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs sm:text-sm font-black text-amber-900">🐾 7 日乖寶寶印章本</span>
          <span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-black text-amber-900">累計 ${stampCount} 天不歸零</span>
        </div>
        <div class="grid grid-cols-4 gap-1.5">${stampsTopHtml}</div>
        <div class="grid grid-cols-4 gap-1.5">${stampsBotHtml}</div>
        <div class="flex items-center justify-center gap-1.5 flex-wrap pt-0.5">
          <span class="px-2 py-0.5 rounded-full bg-white border border-amber-200 text-[10px] font-bold text-stone-600">平日 3 任務／週末 2 任務即可蓋章</span>
          <span class="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-800">👑 本輪皇冠章 ${crownsThisCycle}/3（滿 3 升級豪華禮包）</span>
        </div>
      </div>
      <div class="space-y-2">
        <div class="flex items-center justify-between px-1 text-xs font-black text-purple-900">
          <span>🏆 每週大委託（全模式自動累積）</span>
          <span class="text-[10px] text-purple-600">週一刷新・${w.weekKey}</span>
        </div>
        ${weeklyHtml}
      </div>`;
    if (typeof renderWatercolorHtmlSafe === "function") bodyHtml = renderWatercolorHtmlSafe(bodyHtml, "w-3.5 h-3.5 inline-block object-contain align-[-2px] shrink-0");
  }

  showModal("📖 冒險手冊｜今日導覽＆每週委託", `
    ${getBookHubBar("daily")}
    <div class="space-y-2.5 mt-2">
      <div class="grid grid-cols-2 gap-1 p-1 rounded-full bg-pink-50 border-2 border-pink-200">
        <button id="dq-tab-today" class="sanrio-btn py-1.5 px-2 rounded-full text-xs sm:text-sm font-black relative flex items-center justify-center gap-1 border ${curTab === "today" ? "bg-pink-100 text-pink-900 border-pink-300 shadow-2xs" : "bg-white/80 text-pink-800 border-transparent"}">
          <span class="inline-flex items-center gap-1">${renderWatercolorTextHtml(`📋 今日導覽 (${doneCount}/4)`, "w-4 h-4 inline-block object-contain shrink-0")}</span>
          ${dailyTabBadge > 0 ? `<span class="px-1.5 py-0.2 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-[10px] border border-white">${dailyTabBadge}</span>` : ""}
        </button>
        <button id="dq-tab-weekly" class="sanrio-btn py-1.5 px-2 rounded-full text-xs sm:text-sm font-black relative flex items-center justify-center gap-1 border ${curTab === "weekly" ? "bg-violet-100 text-violet-900 border-violet-300 shadow-2xs" : "bg-white/80 text-violet-900 border-transparent"}">
          <span class="inline-flex items-center gap-1">${renderWatercolorTextHtml("🏆 集點＆每週", "w-4 h-4 inline-block object-contain shrink-0")}</span>
          ${claimableWeeklyCnt > 0 ? `<span class="px-1.5 py-0.2 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-[10px] border border-white">${claimableWeeklyCnt}</span>` : ""}
        </button>
      </div>

      ${curTab === "today" ? `
      <div class="relative w-full rounded-2xl overflow-hidden border-2 shadow-sm" style="border-color:${_dutyNow.border};aspect-ratio:4/1;min-height:86px;background-image:url('${_dutyNow.img}');background-size:cover;background-position:left center;">
        <div class="absolute inset-0 flex items-center ${_dutyNow.padL} pr-2.5 py-1.5">
          <div class="min-w-0 flex-1 text-left">${bannerRightHtml}</div>
        </div>
      </div>` : `
      <div class="relative w-full rounded-2xl overflow-hidden border-2 shadow-sm" style="border-color:${boardMeta.corkBorder};aspect-ratio:21/9;background-image:url('${boardMeta.img}');background-size:100% 100%;">
        <button id="btn-cycle-bulletin" class="sanrio-btn absolute top-2 right-2 z-20 px-2 py-0.5 rounded-full bg-white/95 border border-amber-400 text-[10px] font-black text-amber-900 shadow-xs inline-flex items-center gap-0.5">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(`🎨 ${stylePref === "auto" ? "換框" : boardMeta.label}`, "w-3 h-3 inline-block object-contain shrink-0") : `🎨 ${stylePref === "auto" ? "換框" : boardMeta.label}`}</button>
        <div class="absolute inset-0 flex items-center justify-center gap-3 px-[10%] py-2">
          <img src="${capImg}" class="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow shrink-0" alt="${capName}" />
          <div class="min-w-0 flex-1 text-left">${bannerRightHtml}</div>
        </div>
      </div>`}

      ${_giftStripHtml}

      <div class="p-2.5 rounded-2xl border-[3px] space-y-2.5 shadow-inner" style="background-color:${boardMeta.corkBg};border-color:${boardMeta.corkBorder};background-image:radial-gradient(${boardMeta.dotCol} 1.5px, transparent 1.5px);background-size:18px 18px;">
        ${oneClickBannerHtml}
        ${totalClaimableAll > 0 ? `
          <button id="btn-daily-claim-all" class="sticky top-0 z-10 sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-pink-100 via-rose-100 to-amber-100 hover:from-pink-200 hover:to-amber-200 border-2 border-pink-300 text-pink-900 font-black text-sm shadow-sm flex items-center justify-center gap-1.5">
            ${(typeof renderStickerIconHtml === "function") ? renderStickerIconHtml("🎁", "w-5 h-5 inline-block object-contain shrink-0") : "🎁"}<span>一鍵全領所有已完成獎勵（共 ${totalClaimableAll} 項）</span>
          </button>` : ""}
        ${bodyHtml}
      </div>
    </div>
  `, false, { closeLabel: "🗺️ 返回地圖" });

  bindBookHubBar();

  document.getElementById("dq-tab-today").addEventListener("click", () => { SFX.click(); openDailyModal("today"); });
  document.getElementById("dq-tab-weekly").addEventListener("click", () => { SFX.click(); openDailyModal("weekly"); });
  const _cycBulBtn = document.getElementById("btn-cycle-bulletin");
  if (_cycBulBtn) {
    _cycBulBtn.addEventListener("click", () => {
      SFX.click();
      const order = ["auto", "wood", "candy", "star"];
      const nxt = order[(order.indexOf(state.dailyBulletinStyle || "auto") + 1) % order.length];
      state.dailyBulletinStyle = nxt;
      saveState();
      openDailyModal(curTab);
    });
  }
  document.querySelectorAll(".btn-daily-gift").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const gid = btn.getAttribute("data-daily-gift");
      if (gid === "tea" || gid === "wish" || gid === "cottage") {
        if (typeof openShopAndCottageModal === "function") openShopAndCottageModal();
      } else if (gid === "tower") {
        closeModal(true);
        if (typeof resumeTowerRun === "function") resumeTowerRun();
      } else if (gid === "mail") {
        if (typeof openMailboxModal === "function") openMailboxModal();
      } else if (gid === "lucky") {
        if (_unclaimedLuckyId && typeof startStage === "function") {
          closeModal(true);
          startStage(_unclaimedLuckyId);
        } else {
          closeModal(true);
          const lb = document.getElementById("daily-lucky-bar");
          if (lb && typeof lb.scrollIntoView === "function") lb.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  });

  const claimAllDailyBtn = document.getElementById("btn-daily-claim-all");
  if (claimAllDailyBtn) {
    claimAllDailyBtn.addEventListener("click", () => {
      let cnt = 0, sumStars = 0, sumEgg = 0, sumExp = 0, gotItem = 0;
      const extraMsgs = [];
      tasks.forEach(t => {
        if (t.cur >= t.goal && !d.claimedTasks.includes(t.id)) {
          d.claimedTasks.push(t.id);
          w.dailyTasksDone = (w.dailyTasksDone || 0) + 1;
          state.stars = (state.stars || 0) + (t.rewardStars || 0);
          sumStars += (t.rewardStars || 0);
          if (t.rewardEgg && typeof addPetEggProgress === "function") { addPetEggProgress(t.rewardEgg); sumEgg += t.rewardEgg; }
          if (t.rewardExp) { grantExp(t.rewardExp); sumExp += t.rewardExp; }
          cnt++;
        }
      });
      const newScore = Math.min(100, d.claimedTasks.length * 25);
      [50, 75, 100].forEach(sc => {
        if (newScore >= sc && !d.claimedChests.includes(sc)) {
          d.claimedChests.push(sc);
          cnt++;
          if (sc === 50) { state.stars += 40; sumStars += 40; }
          else if (sc === 75) { state.stars += 60; sumStars += 60; if (typeof addPetEggProgress === "function") { addPetEggProgress(2); sumEgg += 2; } }
          else if (sc === 100) { state.stars += 80; sumStars += 80; grantExp(100); sumExp += 100; }
          if (sc >= stampChestScore) {
            const stRes = applyDailyStampReward(sc === 100);
            sumStars += stRes.sumStars; sumEgg += stRes.sumEgg; gotItem += stRes.gotItem;
            stRes.msgs.forEach(m => { if (!extraMsgs.includes(m)) extraMsgs.push(m); });
          }
        }
      });
      weeklyList.forEach(wq => {
        if (wq.cur >= wq.goal && !(w.claimed || []).includes(wq.id)) {
          w.claimed.push(wq.id);
          state.weeklyQuestsDone = (state.weeklyQuestsDone || 0) + 1;
          state.stars += (wq.stars || 0); sumStars += (wq.stars || 0);
          if (wq.egg && typeof addPetEggProgress === "function") { addPetEggProgress(wq.egg); sumEgg += wq.egg; }
          if (wq.item && typeof grantRandomBattleItem === "function") { grantRandomBattleItem(); gotItem++; }
          cnt++;
        }
      });
      if (cnt > 0) {
        const parts = [];
        if (sumStars > 0) parts.push(`+${sumStars} ⭐`);
        if (sumExp > 0) parts.push(`+${sumExp} 經驗`);
        if (sumEgg > 0) parts.push(`🥚 孵蛋 +${sumEgg}`);
        if (gotItem > 0) parts.push(`🎒 道具 +${gotItem}`);
        extraMsgs.forEach(m => parts.push(m));
        window._lastDailyClaimSummary = `🎉 一鍵領完 ${cnt} 項獎勵！${parts.join("、")}`;
        if (typeof confetti === "function") confetti({ particleCount: 70, spread: 75, origin: { y: 0.55 } });
        saveState();
        renderHUD();
        SFX.win();
        openDailyModal(curTab);
      }
    });
  }

  const rerollBtn = document.getElementById("btn-dq-reroll");
  if (rerollBtn) {
    rerollBtn.addEventListener("click", () => {
      SFX.click();
      d.rerollUsed = true;
      d.rerollSeed = (d.rerollSeed || 0) + 1;
      saveState();
      openDailyModal("today");
    });
  }
  const manualStampBtn = document.getElementById("btn-stamp-today-cell");
  if (manualStampBtn) {
    manualStampBtn.addEventListener("click", () => {
      SFX.win();
      const stRes = applyDailyStampReward(doneCount >= 4);
      if (typeof confetti === "function") confetti({ particleCount: 55, spread: 68, origin: { y: 0.55 } });
      window._lastDailyClaimSummary = stRes.msgs.join(" ");
      saveState(); renderHUD();
      openDailyModal("weekly");
    });
  }
  const wRerollBtn = document.getElementById("btn-wq-reroll");
  if (wRerollBtn) {
    wRerollBtn.addEventListener("click", () => {
      SFX.click();
      w.themeRerolled = true;
      w.themeSeed = (w.themeSeed || 0) + 1;
      saveState();
      openDailyModal("weekly");
    });
  }

  document.querySelectorAll(".dq-go-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const go = btn.getAttribute("data-dq-go");
      closeModal();
      if (go === "cottage") openShopAndCottageModal();
      else if (go === "purify") { if (typeof openMemoryAlarmModal === "function") openMemoryAlarmModal(); else startPurifyMode(); }
      else if (go === "special") openSpecialHubModal();
      else if (go === "world3") {
        switchWorld(3);
        const ms = document.getElementById("world-map-section");
        if (ms) ms.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (go && go.startsWith("subj:")) openSubjectStagesModal(go.slice(5));
    });
  });

  document.querySelectorAll(".dq-claim-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tid = btn.getAttribute("data-dq-claim");
      const t = tasks.find(x => x.id === tid);
      if (!t || t.cur < t.goal || d.claimedTasks.includes(tid)) return;
      d.claimedTasks.push(tid);
      w.dailyTasksDone = (w.dailyTasksDone || 0) + 1;
      state.stars = (state.stars || 0) + t.rewardStars;
      if (t.rewardEgg && typeof addPetEggProgress === "function") addPetEggProgress(t.rewardEgg);
      if (t.rewardExp) grantExp(t.rewardExp);
      saveState();
      renderHUD();
      SFX.win();
      openDailyModal("today");
    });
  });

  document.querySelectorAll(".dq-chest-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const sc = Number(btn.getAttribute("data-chest-score"));
      if (activityScore < sc || d.claimedChests.includes(sc)) return;
      d.claimedChests.push(sc);
      let extraMsg = "";
      if (sc === 50) { state.stars += 40; extraMsg = "銅寶箱 +40 ⭐"; }
      else if (sc === 75) { state.stars += 60; if (typeof addPetEggProgress === "function") addPetEggProgress(2); extraMsg = "銀寶箱 +60 ⭐、孵蛋 +2"; }
      else if (sc === 100) { state.stars += 80; grantExp(100); extraMsg = "金寶箱 +80 ⭐、+100 經驗"; }
      if (sc >= stampChestScore) {
        const stRes = applyDailyStampReward(sc === 100);
        if (stRes.msgs.length) extraMsg += "｜" + stRes.msgs.join(" ");
      }
      window._lastDailyClaimSummary = `🎁 開啟成功！獲得 ${extraMsg}`;
      if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.6 } });
      saveState();
      renderHUD();
      SFX.win();
      openDailyModal("today");
    });
  });

  document.querySelectorAll(".wq-claim-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const wid = btn.getAttribute("data-wq-claim");
      const wq = weeklyList.find(x => x.id === wid);
      if (!wq || wq.cur < wq.goal || w.claimed.includes(wid)) return;
      w.claimed.push(wid);
      state.weeklyQuestsDone = (state.weeklyQuestsDone || 0) + 1;
      state.stars += wq.stars;
      if (wq.egg && typeof addPetEggProgress === "function") addPetEggProgress(wq.egg);
      if (wq.item && typeof grantRandomBattleItem === "function") grantRandomBattleItem();
      window._lastDailyClaimSummary = `🏆 領取每週大獎「${wq.name}」：${wq.desc}！`;
      saveState();
      renderHUD();
      SFX.win();
      openDailyModal("weekly");
    });
  });
}

let activeUtterance = null;
let cachedTtsVoices = [];
function warmTtsVoices() {
  try {
    if ("speechSynthesis" in window && window.speechSynthesis.getVoices) {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length) cachedTtsVoices = v;
    }
  } catch (_) {}
}
if ("speechSynthesis" in window) {
  warmTtsVoices();
  try { window.speechSynthesis.onvoiceschanged = warmTtsVoices; } catch (_) {}
}

function pickBestTtsVoice(targetLang, isEn) {
  warmTtsVoices();
  const voices = cachedTtsVoices || [];
  if (!voices.length) return null;
  const tl = targetLang.toLowerCase();
  const short = isEn ? "en" : "zh";
  // Prefer localService voices on Android/iOS PWA so offline/standalone never hangs
  return voices.find(v => v.localService && v.lang && v.lang.toLowerCase().replace("_", "-").startsWith(tl))
    || voices.find(v => v.lang && v.lang.toLowerCase().replace("_", "-").startsWith(tl))
    || voices.find(v => v.localService && v.lang && v.lang.toLowerCase().startsWith(short))
    || voices.find(v => v.lang && v.lang.toLowerCase().startsWith(short))
    || null;
}

let _ttsDelayTimer = null;
function _wakeSpeakerForTts() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!window._ttsAudioCtx) window._ttsAudioCtx = new AC();
    const ctx = window._ttsAudioCtx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch (e) {}
}
function _dispatchSafeTts(u, _isRetry = false) {
  if (_ttsDelayTimer) { clearTimeout(_ttsDelayTimer); _ttsDelayTimer = null; }
  const isAndroid = /Android/i.test(navigator.userAgent || "");
  if (!isAndroid) _wakeSpeakerForTts();
  const ss = window.speechSynthesis;
  const wasBusy = !!(ss.speaking || ss.pending);
  if (wasBusy) {
    try { ss.cancel(); } catch (_) {}
  }
  if (ss.paused) {
    try { ss.resume(); } catch (_) {}
  }
  activeUtterance = u;
  let started = false;
  let watchdog = null;
  const clearWatch = () => { if (watchdog) { clearTimeout(watchdog); watchdog = null; } };
  const retryWithoutVoice = () => {
    clearWatch();
    if (!_isRetry && u.voice) {
      try {
        const u2 = new SpeechSynthesisUtterance(u.text);
        u2.lang = u.lang;
        u2.rate = u.rate;
        u2.volume = 1.0;
        _dispatchSafeTts(u2, true);
      } catch (_) {}
    }
  };
  u.onstart = () => { started = true; clearWatch(); };
  u.onend = () => { clearWatch(); activeUtterance = null; };
  u.onerror = () => { activeUtterance = null; retryWithoutVoice(); };
  if (isAndroid && !_isRetry && u.voice) {
    watchdog = setTimeout(() => {
      if (!started && activeUtterance === u) {
        try { ss.cancel(); } catch (_) {}
        retryWithoutVoice();
      }
    }, 650);
  }
  if (wasBusy) {
    _ttsDelayTimer = setTimeout(() => {
      _ttsDelayTimer = null;
      try { ss.speak(u); } catch (e) {}
    }, isAndroid ? 120 : 90);
  } else {
    try { ss.speak(u); } catch (e) {}
  }
}


// ====== 🔊 v6.6.11 Unified Neural MP3 Audio Player (en-US-AvaNeural + Seamless TTS Fallback) ======
let _enAudioMap = null;
let _enAudioPlayer = null;
let _enPlaySeq = 0;
let _enActiveFname = "";
let _activeSpeakBtnEl = null;
let _speakPulseTimer = null;

function flashSpeakBtn(btnEl, durationMs = 1350) {
  try {
    if (_activeSpeakBtnEl && _activeSpeakBtnEl !== btnEl) {
      _activeSpeakBtnEl.classList.remove("tts-speaking-pulse");
    }
    if (_speakPulseTimer) { clearTimeout(_speakPulseTimer); _speakPulseTimer = null; }
    _activeSpeakBtnEl = btnEl || null;
    if (btnEl) {
      btnEl.classList.add("tts-speaking-pulse");
      _speakPulseTimer = setTimeout(() => {
        if (btnEl) btnEl.classList.remove("tts-speaking-pulse");
        if (_activeSpeakBtnEl === btnEl) _activeSpeakBtnEl = null;
        _speakPulseTimer = null;
      }, durationMs);
    }
  } catch (e) {}
}

function stopAllSpeechAndAudio() {
  _enPlaySeq += 1;
  try { if (_ttsDelayTimer) { clearTimeout(_ttsDelayTimer); _ttsDelayTimer = null; } } catch (e) {}
  try { if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel(); } catch (e) {}
  try {
    if (_enAudioPlayer) {
      _enAudioPlayer.onended = null;
      _enAudioPlayer.onerror = null;
      if (!_enAudioPlayer.paused) _enAudioPlayer.pause();
    }
  } catch (e) {}
  if (_activeSpeakBtnEl) {
    _activeSpeakBtnEl.classList.remove("tts-speaking-pulse");
    _activeSpeakBtnEl = null;
  }
}

function _normEnAudioKey(text) {
  return String(text || "")
    .trim()
    .toLowerCase()
    .replace(/^[?!.,'"()\s]+|[?!.,'"()\s]+$/g, "")
    .replace(/\s+/g, " ");
}
(function loadEnAudioManifest() {
  try {
    fetch("./assets/audio/en/index.json", { cache: "no-cache" })
      .then(r => (r && r.ok ? r.json() : null))
      .then(d => { if (d && d.map && typeof d.map === "object") _enAudioMap = d.map; })
      .catch(() => {});
  } catch (e) {}
})();
function _tryPlayEnMp3(text, isSlow, fallbackFn) {
  try {
    if (!_enAudioMap) return false;
    const key = _normEnAudioKey(text);
    const fname = key && _enAudioMap[key];
    if (!fname) return false;
    const mySeq = ++_enPlaySeq;
    try { if (_ttsDelayTimer) { clearTimeout(_ttsDelayTimer); _ttsDelayTimer = null; } } catch (e) {}
    try { if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel(); } catch (e) {}
    if (!_enAudioPlayer) {
      _enAudioPlayer = new Audio();
      _enAudioPlayer.preload = "auto";
    }
    const a = _enAudioPlayer;
    const _slowPreset = (typeof state !== "undefined" && state && state.enSlowPreset) || "std";
    const _mp3SlowRate = _slowPreset === "slow" ? 0.56 : (_slowPreset === "fast" ? 0.72 : 0.64);
    const targetRate = isSlow ? _mp3SlowRate : 1.0;
    const applyRate = () => {
      if (mySeq !== _enPlaySeq) return;
      try {
        a.preservesPitch = true;
        a.mozPreservesPitch = true;
        a.webkitPreservesPitch = true;
        a.defaultPlaybackRate = targetRate;
        if (Math.abs(a.playbackRate - targetRate) > 0.01) a.playbackRate = targetRate;
      } catch (e) {}
    };
    const clearPulse = () => {
      if (mySeq === _enPlaySeq && _activeSpeakBtnEl) {
        _activeSpeakBtnEl.classList.remove("tts-speaking-pulse");
        _activeSpeakBtnEl = null;
      }
    };
    const safeFallback = (err) => {
      if (mySeq !== _enPlaySeq) return;
      if (err && (err.name === "AbortError" || /interrupted|aborted/i.test(String(err.message || "")))) return;
      if (typeof fallbackFn === "function") fallbackFn();
    };
    a.onerror = null;
    a.onended = clearPulse;
    a.onloadedmetadata = applyRate;
    a.onplay = applyRate;
    a.onplaying = applyRate;
    a.defaultPlaybackRate = targetRate;
    const sameFile = (_enActiveFname === fname && a.readyState >= 2);
    a.pause();
    if (sameFile) {
      try { a.currentTime = 0; } catch (e) {}
    } else {
      _enActiveFname = fname;
      a.src = `./assets/audio/en/${fname}`;
    }
    a.onerror = () => safeFallback();
    applyRate();
    const p = a.play();
    if (p && typeof p.then === "function") {
      p.then(applyRate).catch(safeFallback);
    }
    return true;
  } catch (e) {
    return false;
  }
}

function speakText(text, langOverride, rateOverride) {
  if (!text) return;
  _enPlaySeq += 1; try { if (_enAudioPlayer && !_enAudioPlayer.paused) _enAudioPlayer.pause(); } catch (e) {}
  state.ttsUses = (state.ttsUses || 0) + 1;
  if (typeof markDailyAction === "function") markDailyAction("tts", 1);
  saveState();
  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;
  try {
    let clean = String(text)
      .replace(/（\s*　*\s*）/g, "什麼")
      .replace(/[＿_]{2,}/g, "什麼")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
      .replace(/[【】〈〉《》「」『』]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean) return;

    const zhCount = (clean.match(/[\u4e00-\u9fff]/g) || []).length;
    const enCount = (clean.match(/[A-Za-z]/g) || []).length;
    let useEnglish = false;
    if (typeof langOverride === "string" && /^en/i.test(langOverride)) {
      useEnglish = true;
    } else if (typeof langOverride === "string" && /^zh/i.test(langOverride)) {
      useEnglish = false;
    } else {
      useEnglish = (enCount >= 1 && zhCount === 0) || (enCount >= 4 && enCount > zhCount * 1.5);
    }

    let speakStr = clean;
    if (useEnglish && zhCount > 0) {
      const engMatch = clean.match(/[A-Za-z][A-Za-z0-9\s',.?!-]{1,}/g);
      if (engMatch) speakStr = engMatch.join(" ").trim();
    }

    if (!useEnglish) {
      // 1. Math fractions & operators FIRST (before any polyphone map, and never split '/' or strip parentheses!)
      speakStr = speakStr
        .replace(/½/g, "2分之1").replace(/⅓/g, "3分之1").replace(/⅔/g, "3分之2")
        .replace(/¼/g, "4分之1").replace(/¾/g, "4分之3").replace(/⅕/g, "5分之1")
        .replace(/(\d+)\s*又\s*(\d+)\s*[\/／]\s*(\d+)/g, "$1又$3分之$2")
        .replace(/(\d+)\s*[\/／]\s*(\d+)/g, "$2分之$1")
        .replace(/\s*[≧≥]\s*/g, "大於等於")
        .replace(/\s*[≦≤]\s*/g, "小於等於")
        .replace(/\s*[＞>]\s*/g, "大於")
        .replace(/\s*[＜<]\s*/g, "小於")
        .replace(/\s*[×]\s*/g, "乘以")
        .replace(/\s*[÷]\s*/g, "除以")
        .replace(/\s*[＋+]\s*/g, "加")
        .replace(/\s*[－−]\s*/g, "減")
        .replace(/([\d分之])\s*-\s*(?=\d)/g, "$1減")
        .replace(/\s*[＝=]\s*/g, "等於");
      // 1b. Apply SANRIO_TTS_FIX.wordMap safely without stripping parentheses or splitting '/'
      if (window.SANRIO_TTS_FIX && window.SANRIO_TTS_FIX.wordMap) {
        const wm = window.SANRIO_TTS_FIX.wordMap;
        const wmKeys = Object.keys(wm).sort((a, b) => b.length - a.length);
        for (const k of wmKeys) {
          if (speakStr.includes(k)) speakStr = speakStr.split(k).join(wm[k]);
        }
      }
      // 2. Taiwan MOE polyphone & standard pronunciation TTS map (display text stays untouched!)
      const ZH_TTS_FIX_LIST = [
        ["穿著", "穿卓"], ["著陸", "卓陸"], ["沉著", "沉卓"], ["衣著", "衣卓"],
        ["一暴十寒", "一曝十寒"], ["暴露", "曝露"], ["提防", "低防"], ["龜裂", "軍裂"],
        ["埋怨", "蠻怨"], ["參差不齊", "村疵不齊"], ["血泊", "血坡"], ["湖泊", "湖坡"],
        ["背書包", "杯書包"], ["背著", "杯著"], ["盛飯", "成飯"], ["盛水", "成水"],
        ["負荷", "負賀"], ["露臉", "漏臉"], ["露一手", "漏一手"], ["繫鞋帶", "記鞋帶"],
        ["繫領帶", "記領帶"], ["屏息", "丙息"], ["屏氣凝神", "丙氣凝神"],
        ["果實累累", "果實雷雷"], ["累贅", "雷贅"], ["薄片", "雹片"], ["薄紙", "雹紙"],
        ["和麵", "貨麵"], ["攪和", "攪貨"], ["差一點", "岔一點"], ["差不多", "岔不多"],
        ["出差", "出拆"], ["郵差", "郵拆"], ["便宜", "駢宜"], ["倒數", "道數"],
        ["垃圾", "樂色"], ["高麗菜", "高梨菜"], ["主角", "主決"], ["角色", "決色"],
        ["拾級而上", "設級而上"], ["稱心如意", "秤心如意"], ["差強人意", "插強人意"],
        ["不屈不撓", "不屈不饒"], ["百折不撓", "百折不饒"], ["鍥而不捨", "切而不捨"],
        ["妄自菲薄", "妄自匪薄"], ["如法炮製", "如法袍製"], ["大腹便便", "大腹駢駢"],
        ["圖窮匕見", "圖窮比現"], ["葉公好龍", "設公號龍"], ["拔苗助長", "拔苗助掌"],
        ["教學相長", "教學相掌"], ["好高騖遠", "號高霧遠"], ["不省人事", "不醒人事"],
        ["曲高和寡", "曲高賀寡"], ["隨聲附和", "隨聲附賀"], ["面面相覷", "面面相去"],
        ["膾炙人口", "快智人口"], ["按圖索驥", "按圖索計"], ["自怨自艾", "自怨自意"],
        ["不脛而走", "不靜而走"], ["如履薄冰", "如履博冰"], ["一丘之貉", "一丘之和"],
        ["刈包", "掛包"], ["蚵仔煎", "俄阿煎"], ["蚵仔麵線", "俄阿麵線"], ["蚵仔", "俄阿"],
        ["碗粿", "碗果"], ["客家粄條", "客家板條"], ["粄條", "板條"],
        ["油炸", "油閘"], ["炸雞", "閘雞"], ["炸春捲", "閘春捲"], ["炸天婦羅", "閘天婦羅"],
        ["炸的", "閘的"], ["炸得", "閘得"], ["能炸", "能閘"], ["小炸雞", "小閘雞"],
        ["刨冰", "報冰"], ["剉冰", "錯冰"], ["勾芡", "勾欠"],
        ["乾炒", "甘炒"], ["乾拌麵", "甘拌麵"], ["乾飯", "甘飯"]
      ];
      speakStr = speakStr.replace(/[（(][A-Za-z0-9\s\-',.!?]+[）)]/g, "");
      for (const [srcW, ttsW] of ZH_TTS_FIX_LIST) {
        if (speakStr.includes(srcW)) speakStr = speakStr.split(srcW).join(ttsW);
      }
    }
    const _isEnSlow = useEnglish && (typeof rateOverride === "number" && rateOverride > 0 && rateOverride <= 0.76);
    const _dispatchTtsFallback = () => {
      const ttsSafeStr = useEnglish
        ? speakStr.replace(/\b([A-Za-z])\.([A-Za-z])\./g, "$1 $2").replace(/\b([A-Za-z])\.([A-Za-z])\b/g, "$1 $2").replace(/\s+/g, " ").trim()
        : speakStr;
      const isAndroid = /Android/i.test(navigator.userAgent || "");
      const finalStr = (useEnglish && !isAndroid) ? (", " + ttsSafeStr) : ttsSafeStr;
      const u = new SpeechSynthesisUtterance(finalStr);
      const targetLang = useEnglish ? "en-US" : "zh-TW";
      u.lang = targetLang;
      if (useEnglish) {
        if (typeof rateOverride === "number" && rateOverride > 0) {
          u.rate = (rateOverride <= 0.76) ? getEnSlowRate() : (rateOverride >= 0.88 ? getEnNormRate() : rateOverride);
        } else {
          u.rate = getEnNormRate();
        }
      } else {
        u.rate = (typeof rateOverride === "number" && rateOverride > 0) ? rateOverride : 0.95;
      }
      const v = pickBestTtsVoice(targetLang, useEnglish);
      if (v) u.voice = v;
      u.volume = 1.0;
      _dispatchSafeTts(u);
    };
    if (useEnglish && _tryPlayEnMp3(speakStr, _isEnSlow, _dispatchTtsFallback)) return;
    _dispatchTtsFallback();
  } catch (e) {}
}

function calcDepthZ(bottomPct) {
  return Math.max(5, Math.min(58, Math.round(55 - bottomPct)));
}

let cottagePos = {
  lead: { left: 26, bottom: 11, face: 1 },
  partner: { left: 52, bottom: 13, face: -1 },
  third: { left: 72, bottom: 15, face: -1 }
};
let cottageRoleHeroes = { lead: "purin", partner: "pochacco", third: null };
let cottageLastFlew = {};
let selectedFurnId = null;
let cottageBonusOpen = false;
let cottageDecorOpen = false;
let cottagePolaroidMode = false;
let _lastFurnEggTs = 0;
let _snackConfirmTimer = null;
let _snackCooldownUntil = 0;

// v6.4.0 Inline Sanrio Pastel Sticker SVGs (zero external assets, pure GPU)
const SANRIO_STICKER_SVGS = {
  pudding: `<svg viewBox="0 0 28 28" width="22" height="22"><path d="M6 21 C5 21 5 17 7 11 C8 8 10 7 14 7 C18 7 20 8 21 11 C23 17 23 21 22 21 Z" fill="#FDE047" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 11 C9 8 11 7 14 7 C17 7 19 8 20 11 C18.5 12.6 16.5 11 14 12.2 C11.5 11 9.5 12.6 8 11 Z" fill="#B45309"/><circle cx="14" cy="5.5" r="2.2" fill="#FB7185" stroke="#FFFFFF" stroke-width="1"/><circle cx="10.5" cy="15" r="1.1" fill="#FFFBEB"/></svg>`,
  heartPink: `<svg viewBox="0 0 28 28" width="22" height="22"><path d="M14 23 C14 23 5 17.2 5 11.2 C5 8 7.5 6 10.3 6 C12.1 6 13.4 7 14 8.2 C14.6 7 15.9 6 17.7 6 C20.5 6 23 8 23 11.2 C23 17.2 14 23 14 23 Z" fill="#F9A8D4" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round"/><circle cx="10" cy="10.2" r="1.4" fill="#FFFFFF" opacity="0.9"/></svg>`,
  heartSky: `<svg viewBox="0 0 28 28" width="22" height="22"><path d="M14 23 C14 23 5 17.2 5 11.2 C5 8 7.5 6 10.3 6 C12.1 6 13.4 7 14 8.2 C14.6 7 15.9 6 17.7 6 C20.5 6 23 8 23 11.2 C23 17.2 14 23 14 23 Z" fill="#7DD3FC" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round"/><circle cx="10" cy="10.2" r="1.4" fill="#FFFFFF" opacity="0.9"/></svg>`,
  starGold: `<svg viewBox="0 0 28 28" width="22" height="22"><path d="M14 3.5 C15.2 9.5 18.5 12.8 24.5 14 C18.5 15.2 15.2 18.5 14 24.5 C12.8 18.5 9.5 15.2 3.5 14 C9.5 12.8 12.8 9.5 14 3.5 Z" fill="#FCD34D" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/><circle cx="12.5" cy="12.5" r="1.2" fill="#FFFBEB"/></svg>`,
  starSky: `<svg viewBox="0 0 28 28" width="22" height="22"><path d="M14 3.5 C15.2 9.5 18.5 12.8 24.5 14 C18.5 15.2 15.2 18.5 14 24.5 C12.8 18.5 9.5 15.2 3.5 14 C9.5 12.8 12.8 9.5 14 3.5 Z" fill="#93C5FD" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/><circle cx="12.5" cy="12.5" r="1.2" fill="#FFFFFF"/></svg>`,
  pawBlue: `<svg viewBox="0 0 28 28" width="22" height="22"><circle cx="14" cy="17.5" r="5" fill="#7DD3FC" stroke="#FFFFFF" stroke-width="2"/><circle cx="8" cy="11.5" r="2.5" fill="#FDA4AF" stroke="#FFFFFF" stroke-width="1.6"/><circle cx="12" cy="8.5" r="2.5" fill="#FDA4AF" stroke="#FFFFFF" stroke-width="1.6"/><circle cx="16.5" cy="8.5" r="2.5" fill="#FDA4AF" stroke="#FFFFFF" stroke-width="1.6"/><circle cx="20.2" cy="11.5" r="2.5" fill="#FDA4AF" stroke="#FFFFFF" stroke-width="1.6"/></svg>`,
  cloudBlush: `<svg viewBox="0 0 28 28" width="22" height="22"><path d="M8 20 C5.2 20 3.5 18 3.5 15.5 C3.5 13.3 5 11.5 7.2 11.2 C7.8 8.2 10.5 6 13.8 6 C17.3 6 20 8.5 20.5 11.6 C22.8 12 24.5 13.8 24.5 16 C24.5 18.3 22.7 20 20 20 Z" fill="#F0F9FF" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="10.2" cy="15.8" rx="1.8" ry="1.1" fill="#FBCFE8"/><ellipse cx="17.8" cy="15.8" rx="1.8" ry="1.1" fill="#FBCFE8"/></svg>`,
  notePink: `<svg viewBox="0 0 28 28" width="22" height="22"><path d="M11 20 V7 L22 5 V17" fill="none" stroke="#F472B6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8.5" cy="20.5" r="3.4" fill="#F9A8D4" stroke="#FFFFFF" stroke-width="1.6"/><circle cx="19.5" cy="17.5" r="3.4" fill="#F9A8D4" stroke="#FFFFFF" stroke-width="1.6"/></svg>`,
  noteSky: `<svg viewBox="0 0 28 28" width="22" height="22"><path d="M12 21 V6 C16 7 20 9 20 12" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/><circle cx="9.5" cy="20.5" r="3.8" fill="#7DD3FC" stroke="#FFFFFF" stroke-width="1.6"/></svg>`,
  sleepZ: `<svg viewBox="0 0 36 28" width="28" height="22"><text x="3" y="22" font-size="14" font-weight="900" fill="#C084FC" stroke="#FFFFFF" stroke-width="2.5" paint-order="stroke">z</text><text x="16" y="15" font-size="16" font-weight="900" fill="#A78BFA" stroke="#FFFFFF" stroke-width="2.5" paint-order="stroke">Z</text></svg>`,
  puffCream: `<svg viewBox="0 0 32 24" width="24" height="18"><path d="M8 19 C4 19 3 14 6 12 C6 8 11 6 15 8 C19 6 25 8 25 12 C28 13 28 19 23 19 Z" fill="#FFFBEB" stroke="#FCD34D" stroke-width="2" stroke-linejoin="round"/></svg>`,
  dreamPudding: `<svg viewBox="0 0 64 46" width="54" height="39"><circle cx="16" cy="40" r="2.8" fill="#FFFFFF" stroke="#F9A8D4" stroke-width="1.5"/><circle cx="23" cy="34" r="4" fill="#FFFFFF" stroke="#F9A8D4" stroke-width="1.5"/><path d="M16 28 C10 28 8 22 12 18 C11 12 17 7 24 9 C28 4 38 4 42 9 C49 7 55 13 53 19 C57 22 55 28 48 28 Z" fill="#FFFFFF" stroke="#F9A8D4" stroke-width="2" stroke-linejoin="round"/><path d="M27 24 C26 24 26 20 28 16 C29 14 31 13 33 13 C35 13 37 14 38 16 C40 20 40 24 39 24 Z" fill="#FDE047" stroke="#92400E" stroke-width="1.2"/><path d="M28.5 16 C29.5 14 31 13 33 13 C35 13 36.5 14 37.5 16 C36 17 34.5 16 33 17 C31.5 16 30 17 28.5 16 Z" fill="#B45309"/><circle cx="33" cy="11.5" r="1.6" fill="#FB7185"/><text x="45" y="15" font-size="10" font-weight="900" fill="#A855F7">z</text></svg>`,
bowPink: `<svg viewBox="0 0 36 36" class="w-full h-full"><path d="M18 18 C12 10,4 11,6 18 C4 25,12 26,18 18 Z" fill="#f472b6" stroke="#db2777" stroke-width="2"/><path d="M18 18 C24 10,32 11,30 18 C32 25,24 26,18 18 Z" fill="#f472b6" stroke="#db2777" stroke-width="2"/><circle cx="18" cy="18" r="4" fill="#fbcfe8" stroke="#db2777" stroke-width="2"/></svg>`,
  flowerPink: `<svg viewBox="0 0 36 36" class="w-full h-full"><circle cx="18" cy="9" r="5" fill="#fbcfe8" stroke="#ec4899" stroke-width="1.6"/><circle cx="26.5" cy="15" r="5" fill="#fbcfe8" stroke="#ec4899" stroke-width="1.6"/><circle cx="23" cy="25" r="5" fill="#fbcfe8" stroke="#ec4899" stroke-width="1.6"/><circle cx="13" cy="25" r="5" fill="#fbcfe8" stroke="#ec4899" stroke-width="1.6"/><circle cx="9.5" cy="15" r="5" fill="#fbcfe8" stroke="#ec4899" stroke-width="1.6"/><circle cx="18" cy="18" r="4.5" fill="#fde047" stroke="#eab308" stroke-width="1.5"/></svg>`,
  candyMint: `<svg viewBox="0 0 36 36" class="w-full h-full"><polygon points="4,13 11,18 4,23" fill="#a7f3d0" stroke="#10b981" stroke-width="1.6"/><polygon points="32,13 25,18 32,23" fill="#a7f3d0" stroke="#10b981" stroke-width="1.6"/><rect x="10" y="11" width="16" height="14" rx="7" fill="#6ee7b7" stroke="#059669" stroke-width="1.8"/><path d="M14 14 Q18 12 22 14" stroke="#ffffff" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`
};

function spawnSanrioStickers(targetEl, who = "purin") {
  const stg = document.getElementById("cottage-stage");
  if (!stg || !targetEl) return;
  targetEl.classList.remove("cottage-boing");
  void targetEl.offsetWidth;
  targetEl.classList.add("cottage-boing");
  // Strictly cap at 6 active stickers on screen to keep 60fps even when kids mash-tap
  const active = stg.querySelectorAll(".sanrio-sticker-fx");
  if (active.length >= 6) return;
  const sets = {
    purin: ["pudding", "heartPink", "starGold"],
    pochacco: ["pawBlue", "starSky", "heartPink"],
    cinnamon: ["cloudBlush", "heartSky", "starGold"],
    minipet: ["heartPink", "starGold", "bowPink", "flowerPink", "candyMint"]
  };
  const pool = sets[who] || sets.purin;
  const sRect = stg.getBoundingClientRect();
  const tRect = targetEl.getBoundingClientRect();
  const cx = tRect.left - sRect.left + tRect.width * 0.5;
  const cy = tRect.top - sRect.top + tRect.height * 0.22;
  pool.forEach((key, idx) => {
    if (stg.querySelectorAll(".sanrio-sticker-fx").length >= 6) return;
    const sp = document.createElement("span");
    sp.className = "sanrio-sticker-fx";
    sp.innerHTML = SANRIO_STICKER_SVGS[key] || SANRIO_STICKER_SVGS.heartPink;
    const spread = (idx - (pool.length - 1) / 2) * 18;
    sp.style.left = Math.round(cx - 11 + spread * 0.55) + "px";
    sp.style.top = Math.round(cy) + "px";
    sp.style.setProperty("--dx", Math.round(spread) + "px");
    sp.style.setProperty("--rot", (idx % 2 === 0 ? "-14deg" : "14deg"));
    stg.appendChild(sp);
    setTimeout(() => { if (sp.parentNode) sp.remove(); }, 1380);
  });
}

function launchSanrioPuddingFx(onDone) {
  const stg = document.getElementById("cottage-stage");
  const leadEl = document.getElementById("cottage-pet-lead");
  if (!stg || !leadEl) { if (onDone) onDone(); return; }
  const sRect = stg.getBoundingClientRect();
  const tRect = leadEl.getBoundingClientRect();
  const startX = sRect.width * 0.48;
  const startY = sRect.height - 18;
  const endX = (tRect.left - sRect.left) + tRect.width * 0.45;
  const endY = (tRect.top - sRect.top) + tRect.height * 0.35;
  const fly = document.createElement("span");
  fly.className = "cottage-pudding-fly";
  fly.innerHTML = SANRIO_STICKER_SVGS.pudding;
  fly.style.left = Math.round(startX - 14) + "px";
  fly.style.top = Math.round(startY - 14) + "px";
  fly.style.setProperty("--tx", Math.round(endX - startX) + "px");
  fly.style.setProperty("--ty", Math.round(endY - startY) + "px");
  stg.appendChild(fly);
  setTimeout(() => {
    if (fly.parentNode) fly.remove();
    spawnSanrioStickers(leadEl, state.hero || "purin");
    if (onDone) onDone();
  }, 570);
}

function getCottageSnackState() {
  const td = getTodayStr();
  if (!state.cottageSnack || state.cottageSnack.date !== td) {
    state.cottageSnack = { date: td, freeUsed: false, paidCount: 0 };
  }
  return state.cottageSnack;
}
function formatCottageBubbleHtml(rawMsg) {
  const txt = String(rawMsg || "").trim();
  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m])));
  const leadEmojiRe = /^(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\uFE0F?)\s*/u;
  const bodyNoLead = txt.replace(leadEmojiRe, "");
  const iconCls = "w-4 h-4 inline-block object-contain align-[-3px] mr-1 shrink-0";
  let emblemHtml = "";

  // 1. Match 8 mini-pets by custom or default name first (distinguishes Mint vs Pink hamster accurately!)
  if (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) {
    const matchedPet = MINI_PETS.find(p => {
      const disp = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(p) : p.name;
      return (disp && bodyNoLead.startsWith(disp)) || (p.name && bodyNoLead.startsWith(p.name));
    });
    if (matchedPet && typeof renderPetEmblemHtml === "function") {
      emblemHtml = renderPetEmblemHtml(matchedPet, iconCls);
    }
  }
  // 2. Match 3 main dogs by name
  if (!emblemHtml && typeof renderHeroEmblemHtml === "function") {
    if (bodyNoLead.startsWith("布丁狗")) emblemHtml = renderHeroEmblemHtml("purin", iconCls);
    else if (bodyNoLead.startsWith("帕恰狗")) emblemHtml = renderHeroEmblemHtml("pochacco", iconCls);
    else if (bodyNoLead.startsWith("大耳狗")) emblemHtml = renderHeroEmblemHtml("cinnamon", iconCls);
  }
  // 3. Fallback: match leading emoji to hero/pet emblem when text omits name
  if (!emblemHtml) {
    const mLead = txt.match(leadEmojiRe);
    if (mLead) {
      const tok = mLead[0].trim();
      if (tok === "🍮" && typeof renderHeroEmblemHtml === "function") emblemHtml = renderHeroEmblemHtml("purin", iconCls);
      else if (tok === "🐾" && typeof renderHeroEmblemHtml === "function") emblemHtml = renderHeroEmblemHtml("pochacco", iconCls);
      else if ((tok === "☁️" || tok === "☁") && typeof renderHeroEmblemHtml === "function") emblemHtml = renderHeroEmblemHtml("cinnamon", iconCls);
      else if (typeof MINI_PETS !== "undefined" && typeof renderPetEmblemHtml === "function") {
        const byIcon = MINI_PETS.find(p => p.icon === tok);
        if (byIcon) emblemHtml = renderPetEmblemHtml(byIcon, iconCls);
      }
    }
  }

  const targetText = emblemHtml ? bodyNoLead : txt;
  const renderedBody = (typeof renderWatercolorTextHtml === "function")
    ? renderWatercolorTextHtml(targetText, "w-3.5 h-3.5 inline-block object-contain align-[-2px]")
    : esc(targetText);
  return `${emblemHtml}${renderedBody}`;
}

function showCottageBubble(msg) {
  if (window._cottageCompanionQuizActive) return 0;
  const b = document.getElementById("cottage-pet-bubble");
  if (!b) return 2400;
  const txt = String(msg || "");
  b.innerHTML = formatCottageBubbleHtml(txt);
  b.classList.remove("hidden");
  const dur = Math.max(2400, Math.min(4000, 1500 + txt.length * 70));
  clearTimeout(window._cottageBubbleTimer);
  window._cottageBubbleTimer = setTimeout(() => { if (b) b.classList.add("hidden"); }, dur);
  return dur;
}

function getFurnCoords(item) {
  const saved = (state.furniturePos && state.furniturePos[item.id]) ? state.furniturePos[item.id] : null;
  return {
    left: (saved && typeof saved.left === "number") ? saved.left : item.defLeft,
    bottom: (saved && typeof saved.bottom === "number") ? saved.bottom : item.defBottom,
    width: item.defWidth,
    scale: (saved && typeof saved.scale === "number") ? saved.scale : 1.0,
    flipX: !!(saved && saved.flipX)
  };
}

function clampFurnCoords(leftPct, bottomPct, widthPct) {
  const maxLeft = Math.max(2, 98 - widthPct);
  return {
    left: Math.round(Math.max(2, Math.min(maxLeft, leftPct)) * 10) / 10,
    bottom: Math.round(Math.max(3, Math.min(35, bottomPct)) * 10) / 10
  };
}

// ====== v6.4.18: 6 PET PERSONALITIES + FOOD ENGLISH WORDS + 3-TIER DIALOGUE + SOUVENIR WISH ======
const FOOD_ENGLISH_MENU = [
  { en: "rice", zh: "米飯", icon: "🍚" },
  { en: "noodles", zh: "麵", icon: "🍜" },
  { en: "beef noodles", zh: "牛肉麵", icon: "🍜" },
  { en: "fried rice", zh: "蛋炒飯", icon: "🍚" },
  { en: "bread", zh: "麵包", icon: "🍞" },
  { en: "toast", zh: "吐司", icon: "🍞" },
  { en: "sandwich", zh: "三明治", icon: "🥪" },
  { en: "hamburger", zh: "漢堡", icon: "🍔" },
  { en: "pizza", zh: "披薩", icon: "🍕" },
  { en: "hot dog", zh: "熱狗", icon: "🌭" },
  { en: "dumplings", zh: "水餃", icon: "🥟" },
  { en: "corn soup", zh: "玉米濃湯", icon: "🥣" },
  { en: "apple", zh: "蘋果", icon: "🍎" },
  { en: "banana", zh: "香蕉", icon: "🍌" },
  { en: "orange", zh: "柳橙", icon: "🍊" },
  { en: "watermelon", zh: "西瓜", icon: "🍉" },
  { en: "grapes", zh: "葡萄", icon: "🍇" },
  { en: "apple pie", zh: "蘋果派", icon: "🥧" },
  { en: "strawberry cake", zh: "草莓蛋糕", icon: "🍰" },
  { en: "cookie", zh: "餅乾", icon: "🍪" },
  { en: "ice cream", zh: "冰淇淋", icon: "🍨" },
  { en: "pudding", zh: "焦糖布丁", icon: "🍮" },
  { en: "water", zh: "水", icon: "💧" },
  { en: "milk", zh: "牛奶", icon: "🥛" },
  { en: "milk tea", zh: "奶茶", icon: "🧋" },
  { en: "juice", zh: "果汁", icon: "🧃" },
  { en: "hot chocolate", zh: "熱可可", icon: "☕" },
  { en: "pancake", zh: "鬆餅", icon: "🥞" },
  { en: "cupcakes", zh: "杯子蛋糕", icon: "🧁" },
  { en: "strawberry", zh: "草莓", icon: "🍓" },
  { en: "candy", zh: "糖果", icon: "🍬" },
  { en: "donut", zh: "甜甜圈", icon: "🍩" },
  { en: "French fries", zh: "薯條", icon: "🍟" },
  { en: "fried egg", zh: "荷包蛋", icon: "🍳" },
  { en: "sushi", zh: "壽司", icon: "🍣" },
  { en: "spaghetti", zh: "義大利麵", icon: "🍝" },
  { en: "rice ball", zh: "御飯糰", icon: "🍙" },
  { en: "popcorn", zh: "爆米花", icon: "🍿" },
  { en: "chocolate", zh: "巧克力", icon: "🍫" }
];
const HAMSTER_DAILY_ENGLISH = [
  { en: "Good morning!", zh: "早安！" },
  { en: "How are you?", zh: "你好嗎？" },
  { en: "You can do it!", zh: "你可以的！" },
  { en: "Good job!", zh: "做得好！" },
  { en: "Let's go!", zh: "出發吧！" },
  { en: "Have a nice day!", zh: "祝你有美好的一天！" }
];
const CHINCHILLA_DAILY_ENGLISH = [
  { en: "Thank you!", zh: "謝謝你！" },
  { en: "You're welcome.", zh: "不客氣。" },
  { en: "Excuse me.", zh: "不好意思。" },
  { en: "Take care!", zh: "小心保重！" },
  { en: "Sweet dreams!", zh: "祝好夢！" },
  { en: "Nice to meet you!", zh: "很高興認識你！" }
];
function getTodayFoodWord() {
  const d = Number(String(getTodayStr()).replace(/-/g, "")) || 1;
  return FOOD_ENGLISH_MENU[d % FOOD_ENGLISH_MENU.length];
}
function getRandomFoodWord() {
  return FOOD_ENGLISH_MENU[Math.floor(Math.random() * FOOD_ENGLISH_MENU.length)];
}
function getTodayPetEnglish(list) {
  const d = Number(String(getTodayStr()).replace(/-/g, "")) || 1;
  return list[d % list.length];
}
const COTTAGE_CITIES = [
  { id: "new_taipei", name: "新北", lat: 25.012, lon: 121.465 },
  { id: "taipei",     name: "台北", lat: 25.033, lon: 121.565 },
  { id: "taoyuan",    name: "桃園", lat: 24.993, lon: 121.301 },
  { id: "taichung",   name: "台中", lat: 24.147, lon: 120.673 },
  { id: "tainan",     name: "台南", lat: 22.999, lon: 120.227 },
  { id: "kaohsiung",  name: "高雄", lat: 22.627, lon: 120.301 },
  { id: "hualien",    name: "花蓮", lat: 23.991, lon: 121.601 }
];
function getSelectedCityObj() {
  const cid = (state && state.weatherCity) || "new_taipei";
  return COTTAGE_CITIES.find(c => c.id === cid) || COTTAGE_CITIES[0];
}
function resolveSouvenirWishPetId() {
  const owned = Object.keys(state.ownedMiniPets || {}).filter(id => state.ownedMiniPets[id] > 0);
  if (!owned.length) return "pochacco";
  const active = (state.activeMiniPets || []).filter(id => state.ownedMiniPets && state.ownedMiniPets[id] > 0);
  if (active.includes("pet_hood_dog")) return "pet_hood_dog";
  if (active.length) return active[0];
  if (owned.includes("pet_hood_dog")) return "pet_hood_dog";
  return owned[0];
}
function getSouvenirWishPetName(petId) {
  if (petId === "pochacco") return "帕恰狗";
  const p = MINI_PETS.find(x => x.id === petId);
  return p ? getMiniPetDisplayName(p) : "帕恰狗";
}
function getSouvenirWishPetIcon(petId) {
  if (petId === "pochacco") return "🐾";
  const p = MINI_PETS.find(x => x.id === petId);
  return (p && p.icon) ? p.icon : "🐾";
}
function renderSouvenirWishPetEmblemHtml(petId, cls = "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") {
  if (petId === "pochacco") {
    return (typeof renderHeroEmblemHtml === "function")
      ? renderHeroEmblemHtml("pochacco", cls)
      : `<img src="./assets/images/icons/icon_emblem_pochacco.webp" alt="帕恰狗" class="${cls}" />`;
  }
  const p = (typeof MINI_PETS !== "undefined") ? MINI_PETS.find(x => x.id === petId) : null;
  if (p && p.emblemImg) {
    return `<img src="${p.emblemImg}" alt="${escapeHtmlSafe(p.name || "")}" class="${cls}" />`;
  }
  return (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(getSouvenirWishPetIcon(petId), cls) : getSouvenirWishPetIcon(petId);
}
function renderSouvenirWishFoodIconHtml(wish, cls = "w-5 h-5 inline-block object-contain align-[-4px] mr-0.5 shrink-0 rounded") {
  if (wish && wish.itemImg) {
    return `<img src="${wish.itemImg}" alt="${escapeHtmlSafe(wish.itemEn || "")}" class="${cls}" />`;
  }
  const ic = (wish && wish.itemIcon) ? wish.itemIcon : "🍽️";
  return (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(ic, cls) : ic;
}
function pickTodayWishFood() {
  const d = Number(String(getTodayStr()).replace(/-/g, "")) || 1;
  // 35% chance (7 of every 20 days) to pick from unlocked or wishlisted Vol. 1 Taiwan Food Dex
  const fPass = (state && state.twFoodPassport) || {};
  const dex = Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX) ? window.SANRIO_TAIWAN_FOOD_POKEDEX : [];
  if (dex.length > 0 && (d % 20) < 7) {
    const idSet = new Set();
    const addIds = (src) => {
      if (Array.isArray(src)) src.forEach(x => idSet.add(x));
      else if (src && typeof src === "object") Object.keys(src).forEach(k => { if (src[k]) idSet.add(k); });
    };
    addIds(fPass.eaten);
    addIds(fPass.want);
    const pool = dex.filter(item => idSet.has(item.id) && item.en);
    if (pool.length > 0) {
      const pick = pool[d % pool.length];
      return { en: pick.en, zh: pick.zh || pick.en, icon: pick.fallbackEmoji || "🍽️", img: pick.image || "" };
    }
  }
  const fw = getTodayFoodWord();
  return { en: fw.en, zh: fw.zh, icon: fw.icon, img: "" };
}
function ensurePetWishState() {
  const today = getTodayStr();
  const fw = pickTodayWishFood();
  const targetPetId = resolveSouvenirWishPetId();
  if (!state.cottageSouvenirWish || state.cottageSouvenirWish.date !== today) {
    state.cottageSouvenirWish = { date: today, petId: targetPetId, itemEn: fw.en, itemZh: fw.zh, itemIcon: fw.icon, itemImg: fw.img || "", accepted: false, fulfilled: false, claimed: false };
  } else if (state.cottageSouvenirWish.petId !== "pochacco" && !(state.ownedMiniPets && state.ownedMiniPets[state.cottageSouvenirWish.petId] > 0)) {
    state.cottageSouvenirWish.petId = targetPetId;
  }
  return state.cottageSouvenirWish;
}

function ensureCottagePokedexLoaded() {
  if (typeof window === "undefined") return;
  if (!window._cottageDexLoadTriggered) window._cottageDexLoadTriggered = {};
  const jobs = [
    { key: "food", pass: state.twFoodPassport, litK: "eaten", wishK: "want", glob: "SANRIO_TAIWAN_FOOD_POKEDEX", loader: "loadTaiwanFoodPokedexBank" },
    { key: "costume", pass: state.costumePassport, litK: "worn", wishK: "wish", glob: "SANRIO_COSTUMES_POKEDEX", loader: "loadCostumePokedexBank" },
    { key: "plant", pass: state.plantPassport, litK: "seen", wishK: "wish", glob: "SANRIO_PLANTS_POKEDEX", loader: "loadPlantPokedexBank" },
    { key: "animal", pass: state.animalPassport, litK: "seen", wishK: "wish", glob: "SANRIO_ANIMALS_POKEDEX", loader: "loadAnimalPokedexBank" },
    { key: "sky", pass: state.skyPassport, litK: "seen", wishK: "wish", glob: "SANRIO_SKY_POKEDEX", loader: "loadSkyPokedexBank" },
    { key: "landmark", pass: state.landmarksPassport, litK: "seen", wishK: "wish", glob: "SANRIO_LANDMARKS_POKEDEX", loader: "loadLandmarksPokedexBank" }
  ];
  jobs.forEach(j => {
    if (Array.isArray(window[j.glob]) || window._cottageDexLoadTriggered[j.key]) return;
    const p = j.pass || {};
    const hasAny = (Array.isArray(p[j.litK]) && p[j.litK].length > 0) || (Array.isArray(p[j.wishK]) && p[j.wishK].length > 0);
    if (hasAny && typeof window[j.loader] === "function") {
      window._cottageDexLoadTriggered[j.key] = true;
      try { Promise.resolve(window[j.loader]()).catch(() => {}); } catch (e) {}
    }
  });
}

function getCottagePokedexSnapshot() {
  const cleanName = (raw) => String(raw || "").split("/")[0].trim();
  const resolveList = (ids, bankArr) => {
    if (!Array.isArray(ids) || !ids.length || !Array.isArray(bankArr) || !bankArr.length) return [];
    const byId = new Map();
    bankArr.forEach(item => { if (item && item.id) byId.set(item.id, cleanName(item.zh || item.name || "")); });
    const out = [];
    ids.forEach(id => {
      const nm = byId.get(id);
      if (nm) out.push(nm);
    });
    return out;
  };
  const fPass = state.twFoodPassport || {};
  const cPass = state.costumePassport || {};
  const pPass = state.plantPassport || {};
  const aPass = state.animalPassport || {};
  const sPass = state.skyPassport || {};
  const lPass = state.landmarksPassport || {};
  const snap = {
    food:     { lit: resolveList(fPass.eaten, window.SANRIO_TAIWAN_FOOD_POKEDEX), wish: resolveList(fPass.want, window.SANRIO_TAIWAN_FOOD_POKEDEX) },
    costume:  { lit: resolveList(cPass.worn, window.SANRIO_COSTUMES_POKEDEX),     wish: resolveList(cPass.wish, window.SANRIO_COSTUMES_POKEDEX) },
    plant:    { lit: resolveList(pPass.seen, window.SANRIO_PLANTS_POKEDEX),       wish: resolveList(pPass.wish, window.SANRIO_PLANTS_POKEDEX) },
    animal:   { lit: resolveList(aPass.seen, window.SANRIO_ANIMALS_POKEDEX),      wish: resolveList(aPass.wish, window.SANRIO_ANIMALS_POKEDEX) },
    sky:      { lit: resolveList(sPass.seen, window.SANRIO_SKY_POKEDEX),          wish: resolveList(sPass.wish, window.SANRIO_SKY_POKEDEX) },
    landmark: { lit: resolveList(lPass.seen, window.SANRIO_LANDMARKS_POKEDEX),    wish: resolveList(lPass.wish, window.SANRIO_LANDMARKS_POKEDEX) }
  };
  snap.allLit = [
    ...snap.food.lit, ...snap.costume.lit, ...snap.plant.lit,
    ...snap.animal.lit, ...snap.sky.lit, ...snap.landmark.lit
  ];
  return snap;
}

function getPetDynamicLine(pet) {
  const nm = getMiniPetDisplayName(pet);
  const fw = getTodayFoodWord();
  const rf = getRandomFoodWord();
  const lv = (state.ownedMiniPets && state.ownedMiniPets[pet.id]) || 1;
  const wObj = COTTAGE_WEATHERS.find(x => x.id === (state.activeWeather || "none")) || COTTAGE_WEATHERS[0];
  const wEnMap = { sunny: "It's sunny today!", rainy: "It's rainy today!", cherry: "Look at the flowers!", star: "Look at the stars!", rainbow: "I see a rainbow!", snow: "It's snowy today!" };
  const wEn = wEnMap[wObj.id] || "Have a cozy day!";
  const bgObj = (typeof COTTAGE_THEMES !== "undefined") ? COTTAGE_THEMES.find(b => b.id === state.activeBg) : null;
  const bgName = bgObj ? bgObj.name : "溫馨小屋";
  const bgHint = (bgName.includes("海") || bgName.includes("沙灘")) ? "聽得到海浪聲好涼快喔！"
    : ((bgName.includes("雪") || bgName.includes("冬")) ? "雪地場景好夢幻，記得多穿一點喔～"
    : ((bgName.includes("星") || bgName.includes("夜")) ? "在星空房間看星星超浪漫！" : `在「${bgName}」跟大家在一起好開心！`));
  const bInfo = (typeof getBondInfo === "function") ? getBondInfo(state.bondExp || 0) : { lv: 1, title: "初見面小夥伴" };
  const streak = state.winStreak || 0;
  const tot = state.totalCorrect || 0;
  const dex = getCottagePokedexSnapshot();
  const foodPool = dex.food.lit.length ? dex.food.lit : dex.food.wish;
  const dogFoodItem = foodPool.length ? foodPool[Math.floor(Math.random() * foodPool.length)] : "香噴噴的小點心";
  const mintPetObj = (typeof MINI_PETS !== "undefined") ? MINI_PETS.find(x => x.id === "pet_mint_hamster") : null;
  const mintName = mintPetObj ? getMiniPetDisplayName(mintPetObj) : "倉倉妹";
  const pools = {
    pet_hood_dog: [
      `好想跟主人一起吃熱騰騰的 ${fw.en}（${fw.zh}）！`,
      `今天好想點一份 ${rf.icon} ${rf.en}（${rf.zh}）來吃，汪！`,
      `去闖 1 關回來就一起吃 ${fw.en} 吧！`,
      `肚子餓了嗎？英文「${rf.zh}」就是 ${rf.en} 喔！`,
      `汪！點到我啦～今天的小屋空氣裡有甜甜的味道耶！`,
      `只要看到小主人來找我，我的尾巴就會搖得像小風車一樣！`,
      `肚子有點餓了嗎？要不要一起去看看${dogFoodItem}呀，汪？`,
      `剛剛伸懶腰的時候，小帽帽差點歪一邊，好險我站穩了！`,
      `不管在小屋裡散步還是發呆，能跟小主人在一起最開心了～`,
      `再摸摸我的頭一下吧！充飽元氣，等一下一起去逛逛！`
    ],
    pet_mint_hamster: [
      `Good morning! 答錯沒關係，我陪你慢慢看一定行！`,
      `You can do it!（你可以的！）今天已經累計答對 ${tot} 題囉！`,
      `Good job! 呼呼～不管什麼難題，我都會陪著你！`,
      `How are you? 今天精神還不錯嗎？Let's go!`
    ],
    pet_pink_hamster: [
      `只要看到小主人跟妹妹開心的笑容，我就覺得好幸福喔～`,
      `我最喜歡收集閃亮亮的小星星跟愛心，全部都要送給你！`,
      `累了的話就靠過來休息一下吧，姐姐會溫柔地陪著你喔。`,
      `不知道${mintName}有沒有乖乖吃點心？我剛剛偷偷幫她留了一顆草莓糖～`,
      `今天的小屋充滿了暖暖的愛心魔法，待在這裡真舒服呢！`,
      `不管你想去哪裡冒險，姐姐都會在背後輕輕為你加油打氣喔！`
    ],
    pet_chinchilla: [
      `Thank you!（謝謝你）每次有你來小屋我都好開心。`,
      `Take care!（小心保重）累了就先披上暖暖圍巾休息喔…`,
      `咪嗚～ ${wEn} 在基地裡好舒服。`,
      `Sweet dreams!（祝好夢）有空再來跟我們聊聊天。`
    ],
    pet_berry_cat: [
      `哼、才不是在等你！鈴鐺剛響了代表要掉寶喔！`,
      `我跟帕恰狗誰跑得比較快？當然是我！`,
      `草莓帽戴好了！快帶我去尋寶啦～`
    ],
    pet_cloud_duck: [
      `呱呱！${streak >= 2 ? `已經 ${streak} 連勝了好厲害！` : "拍拍翅膀為你加油！"}`,
      `今天不管去玩哪一關，我都是頭號啦啦隊！`,
      `呱！看到大家都在小屋裡好開心喔！`
    ],
    pet_star_unicorn: [
      `✨ 今天的幸運點心是「${fw.zh}」喔！`,
      `星光占卜說：你下一關一定會閃亮過關！`,
      `夜空星星正在閃爍，夢想一定會實現～`
    ],
    pet_lucky_pony: [
      `噠噠噠！背上的金元寶亮晶晶，今天一定大豐收！`,
      `努力存星星的小主人最棒了，我會把滿滿福氣搬回小屋喔！`,
      `哼哼～小銅錢叮噹響，等等去散步一定能叼回閃亮寶物！`
    ]
  };
  if (pools[pet.id]) {
    pools[pet.id].push(`${bgHint}（${bInfo.lv} 級 ${bInfo.title}最棒了！）`);
    if (lv >= 5) pools[pet.id].push(`👑 我已經滿等囉！今天也會全力守護主人！`);
  }
  if (lv >= 5 && Math.random() < 0.25 && pet.maxQuote) return `${pet.icon} ${nm}：${pet.maxQuote}`;
  const list = pools[pet.id] || [pet.quote];
  if (!window._lastPetClickLineById) window._lastPetClickLineById = {};
  const lastLine = window._lastPetClickLineById[pet.id] || "";
  const freshList = list.length > 1 ? list.filter(x => x !== lastLine) : list;
  const picked = freshList[Math.floor(Math.random() * freshList.length)];
  window._lastPetClickLineById[pet.id] = picked;
  return `${pet.icon} ${nm}：${picked}`;
}

function runCottageBubbleRelay(line1, line2 = null, line3 = null) {
  const dur1 = showCottageBubble(line1) || 2400;
  if (line2) {
    addCottageTimer(() => {
      if (!cottageWalkActive) return;
      const dur2 = showCottageBubble(line2) || 2400;
      if (line3) {
        addCottageTimer(() => {
          if (!cottageWalkActive) return;
          showCottageBubble(line3);
        }, dur2 + 150);
      }
    }, dur1 + 150);
  }
}

function getCottageMoodContext() {
  const today = getTodayStr();
  const note = (state.chalkOwnerNote && state.chalkOwnerNote.date === today && state.chalkOwnerNote.text) ? state.chalkOwnerNote.text : "";
  const lowKeywords = ["累", "煩", "難過", "生氣", "哭", "考不好", "不想", "討厭", "壓力", "討抱", "低落"];
  const noteLow = lowKeywords.some(k => note.includes(k));
  const ret = state.justReturnedFromBattle;
  const recentRet = (ret && ret.at && (Date.now() - ret.at) < 600000) ? ret : null;
  const retTough = !!(recentRet && (recentRet.result === "tough" || recentRet.result === "retreat" || recentRet.fastWrong));
  const retWin = !!(recentRet && recentRet.result === "win");
  const hr = new Date().getHours();
  const isNight = (hr >= 21 || hr < 7);
  const comfortShown = window._cottageComfortShownCount || 0;
  const inCottageMs = Date.now() - (window._cottageEnteredAt || Date.now());
  const idleMs = Date.now() - (window._cottageLastUserInteractAt || Date.now());
  const didHomeCare = (state.lastPurinWakeDate === today || state.chalkLikeRewardDate === today);
  return {
    isLowMood: (noteLow || retTough) && comfortShown < 2,
    noteLow,
    retTough,
    retWin,
    recentRet,
    isNight,
    inCottageMs,
    idleMs,
    didHomeCare
  };
}

function build260CottageSkits(ctx, petById, fw, rf1, rf2) {
  const cinOk = !!state.cinnamonUnlocked;
  const wId = state.activeWeather || "none";
  const hasFurn = (state.placedFurniture || []).length >= 3;
  const streak = state.winStreak || 0;
  const threeDogPool = [];
  const petPool = [];
  const pushSkit = (pool, id, l1, l2, tags = [], l3 = null) => { pool.push({ id, l1, l2, l3, tags }); };

  // === ① 三狗純舒壓日常 + 無厘頭耍寶 + 互動小引導 (70 組) ===
  const dogPure = [
    ["🍮 布丁狗：今天的沙發好像特別軟…", "🐾 帕恰狗：那是因為你剛剛又在上面滾了兩圈吧！"],
    ["🐾 帕恰狗：我剛剛數了天上的雲，一共有七朵！", "🍮 布丁狗：第八朵被我誤看成棉花糖了啦～"],
    ["🍮 布丁狗：咦？我的貝雷帽不見了！", "🐾 帕恰狗：哈哈！它一直好端端戴在你頭上喔！"],
    ["🐾 帕恰狗：你看！我會單腳站著轉圈圈！", "🍮 布丁狗：轉太快會變小陀螺喔，慢一點啦～"],
    ["🍮 布丁狗：肚子咕嚕咕嚕叫了…", "🐾 帕恰狗：剛才明明才吃過點心耶！"],
    ["🐾 帕恰狗：我發現地板有一塊陽光特別暖！", "🍮 布丁狗：那塊歸我睡午覺，旁邊那塊留給你～"],
    ["🍮 布丁狗：為什麼我的耳朵左右邊一樣軟呢？", "🐾 帕恰狗：因為兩邊都裝滿了布丁的幸福感呀！"],
    ["🐾 帕恰狗：要不要來比賽誰眨眼睛比較慢？", "🍮 布丁狗：我…（閉上眼睛睡著了）"],
    ["🍮 布丁狗：剛才好像聽到窗外有小鳥在唱歌。", "🐾 帕恰狗：牠們一定是在稱讚我們小屋很溫馨！"],
    ["🐾 帕恰狗：我剛才追自己的尾巴轉了三圈！", "🍮 布丁狗：結果頭暈暈的對不對，快坐下休息～"],
    ["🍮 布丁狗：如果下雨天不能出門，在屋裡發呆也很棒。", "🐾 帕恰狗：我們還可以一起排排坐看窗外！"],
    ["🐾 帕恰狗：猜猜看我左手藏了什麼？", "🍮 布丁狗：一定是藏了一顆沒分給我的小餅乾！"],
    ["🍮 布丁狗：今天想當一顆靜靜不動的焦糖布丁…", "🐾 帕恰狗：那我就在旁邊當守護布丁的小衛兵！"],
    ["🐾 帕恰狗：剛才風吹過來，我的耳朵差點飛起來！", "🍮 布丁狗：還好你有抓緊地板，不然就要飛去外太空了～"],
    ["🍮 布丁狗：點一下我的肚子看看會發生什麼事？", "🐾 帕恰狗：嘿嘿，小主人快試試看布丁狗的軟肚子！"],
    ["🐾 帕恰狗：好想跟小主人擊掌喔！點一下我吧～", "🍮 布丁狗：擊掌完記得也摸摸我的頭喔！"],
    ["🍮 布丁狗：如果家具擺成迷宮，我們會不會迷路？", "🐾 帕恰狗：不會啦，跟著點心的香味走就找得到出口！"],
    ["🐾 帕恰狗：我覺得今天的小屋亮晶晶的！", "🍮 布丁狗：因為小主人把這裡整理得超溫暖呀～"],
    ["🍮 布丁狗：剛才夢到我們在海邊吃香蕉冰…", "🐾 帕恰狗：哇！那我也要分一口才行！"],
    ["🐾 帕恰狗：你覺得我跑得比較快，還是雲飄得比較快？", "🍮 布丁狗：風大的時候雲會贏，沒風的時候你一定贏！"],
    ["🍮 布丁狗：偷偷告訴你，我最喜歡軟綿綿的抱枕。", "🐾 帕恰狗：我也喜歡！靠在一起超舒服的～"],
    ["🐾 帕恰狗：今天有記得喝溫開水嗎？", "🍮 布丁狗：有喔！喝完水肚子暖暖的超舒服！"],
    ["🍮 布丁狗：我把最喜歡的點心偷偷留了一半。", "🐾 帕恰狗：是留給我的嗎？還是留給小主人的？"],
    ["🐾 帕恰狗：跳高高！差一點點就摸到天花板了！", "🍮 布丁狗：小心別撞到頭喔，落地要站穩～"],
    ["🍮 布丁狗：有時候什麼都不做、放空一下，也是超棒的行程。", "🐾 帕恰狗：對呀！發呆冠軍就是我們兩個！"],
    ["🐾 帕恰狗：我剛才好像看到一隻隱形蝴蝶飛過去！", "🍮 布丁狗：真的嗎？牠是不是停在你的鼻子上？"],
    ["🍮 布丁狗：如果可以選一種魔法，你想要哪一種？", "🐾 帕恰狗：我想要一秒變出十根香蕉冰淇淋的魔法！"],
    ["🐾 帕恰狗：等一下我們來玩躲貓貓好不好？", "🍮 布丁狗：好呀，但我這麼圓會不會一下就被找到？"],
    ["🍮 布丁狗：今天的小屋安靜得剛剛好。", "🐾 帕恰狗：聽得到我們輕輕呼吸的聲音呢～"],
    ["🐾 帕恰狗：小主人拖動我們換位子的時候，好像在坐雲霄飛車！", "🍮 布丁狗：對呀！輕輕飛起來超好玩的～"],
    ["🍮 布丁狗：我想把這份悠閒的心情存進小豬撲滿裡。", "🐾 帕恰狗：那我們每天都能拿出快樂來用！"],
    ["🐾 帕恰狗：剛才地板滑滑的，我差點演出一個大劈腿！", "🍮 布丁狗：還好你有練過體操，姿勢一百分～"],
    ["🍮 布丁狗：今天不想趕時間，慢慢走就好。", "🐾 帕恰狗：好喔！我也陪你用散步的速度走～"],
    ["🐾 帕恰狗：為什麼布丁狗的帽子永遠不會掉下來？", "🍮 布丁狗：這是秘密！大概是因為它也很喜歡我吧～"],
    ["🍮 布丁狗：小主人今天看起來很棒喔！", "🐾 帕恰狗：對呀，每次看到他進小屋我就覺得好安心！"],
    ["🐾 帕恰狗：我剛才練習了一個超帥氣的空翻！", "🍮 布丁狗：我有看到喔！落地時還帶出一陣小旋風～"],
    ["🍮 布丁狗：如果雲朵可以吃，不知道是什麼口味？", "🐾 帕恰狗：一定是香草牛奶口味的棉花糖！"],
    ["🐾 帕恰狗：今天心情好嗎？我們隨時都在這裡陪你喔！", "🍮 布丁狗：對呀，想聊天的時候隨時點我們一下～"],
    ["🍮 布丁狗：剛才打了一個大呵欠，結果眼角冒出一顆小淚珠。", "🐾 帕恰狗：那是幸福的瞌睡蟲在跟你打招呼啦！"],
    ["🐾 帕恰狗：你看！我們兩個站在一起剛好一黃一白！", "🍮 布丁狗：就像香草冰淇淋配焦糖布丁一樣搭！"],
    ["🍮 布丁狗：如果太專心看螢幕，記得眨眨眼睛喔。", "🐾 帕恰狗：看一看遠方的窗外再回來跟我們玩！"],
    ["🐾 帕恰狗：今天屋頂上的風好像在吹口哨耶！", "🍮 布丁狗：牠一定是在幫我們伴奏啦～"],
    ["🍮 布丁狗：我剛剛想到一個冷笑話，但講到一半自己忘記了。", "🐾 帕恰狗：哈哈，看你一臉呆呆的就已經很好笑了！"],
    ["🐾 帕恰狗：我把快樂折成小紙飛機射給小主人！", "🍮 布丁狗：咻～精準降落在心裡囉！"],
    ["🍮 布丁狗：這間小屋越來越有家的感覺了。", "🐾 帕恰狗：因為有我們大家一起住呀！"],
    ["🐾 帕恰狗：我剛剛發明了一個新舞步叫「抖耳朵搖擺舞」！", "🍮 布丁狗：等等…我的耳朵太重了搖不起來啦！"],
    ["🍮 布丁狗：如果把所有抱枕疊起來，能不能蓋成一座小城堡？", "🐾 帕恰狗：可以！而且是摔進去完全不會痛的軟軟城堡！"],
    ["🐾 帕恰狗：剛才窗邊有片落葉飄下來，我以為是餅乾差點咬下去！", "🍮 布丁狗：哈哈！你跟小汪一樣愛吃耶！"],
    ["🍮 布丁狗：今天想挑戰「一分鐘不眨眼」…", "🐾 帕恰狗：才三秒鐘你的眼睛就瞇成一條線了啦！"],
    ["🐾 帕恰狗：你看！我可以把小星星頂在頭上五秒鐘！", "🍮 布丁狗：哇～平衡感太好了吧！"],
    ["🍮 布丁狗：如果世界上有一種雲叫「焦糖雲」，我一定每天仰望天空。", "🐾 帕恰狗：那下雨的時候不就會下甜甜的糖漿雨？"],
    ["🐾 帕恰狗：剛才在桌腳邊發現一顆好圓好光滑的小石子！", "🍮 布丁狗：送給小主人當今天的幸運石好不好？"],
    ["🍮 布丁狗：有時候坐在地板上發呆，時間過得特別慢好舒服。", "🐾 帕恰狗：這叫做「幸福暫停鍵」喔！"],
    ["🐾 帕恰狗：猜猜看今天誰最先起床？", "🍮 布丁狗：一定不是我…我賴床賴了十分鐘才滾起來～"],
    ["🍮 布丁狗：如果我戴兩頂貝雷帽會不會看起來更聰明？", "🐾 帕恰狗：會看起來像一個雙層焦糖布丁！"],
    ["🐾 帕恰狗：我剛才對著鏡子比了個鬼臉，自己被自己嚇一跳！", "🍮 布丁狗：哈哈，你怎麼連自己都嚇得到啦！"],
    ["🍮 布丁狗：小主人來摸摸我們的時候，頭頂都暖呼呼的。", "🐾 帕恰狗：像被太陽輕輕抱住一樣！"],
    ["🐾 帕恰狗：要是我們能變小鑽進茶杯裡泡澡一定很有趣！", "🍮 布丁狗：我要泡溫溫的焦糖牛奶浴～"],
    ["🍮 布丁狗：剛剛風吹動窗簾，我以為有人在跟我揮手。", "🐾 帕恰狗：我也常常對著樹葉招手呢！"],
    ["🐾 帕恰狗：來比賽誰能先把臉頰鼓得像包子！", "🍮 布丁狗：這題我不用比賽就已經先贏一半了吧？"],
    ["🍮 布丁狗：今天的小點心盤子擦得好亮喔，可以當鏡子照了！", "🐾 帕恰狗：因為布丁狗每次都舔得乾乾淨淨嘛～"],
    ["🐾 帕恰狗：我剛才在心裡偷偷幫小主人放了一場煙火！", "🍮 布丁狗：砰砰！雖然看不見，但心裡亮晶晶的！"],
    ["🍮 布丁狗：如果這間小屋是一艘太空船，我們要飛去哪裡？", "🐾 帕恰狗：飛去只有週末跟點心的快樂星球！"],
    ["🐾 帕恰狗：剛才打噴嚏把前面的灰塵全部吹飛了！哈啾！", "🍮 布丁狗：哇～這招叫作帕恰狗空氣清淨機嗎？"],
    ["🍮 布丁狗：點一下我或是帕恰狗，看看我們會冒出什麼可愛貼紙！", "🐾 帕恰狗：每次冒出來的貼紙都不太一樣喔～"],
    ["🐾 帕恰狗：我剛才練習用兩隻耳朵一起拍手！", "🍮 布丁狗：啪嗒啪嗒～聽起來像蝴蝶在拍翅膀！"],
    ["🍮 布丁狗：如果把煩惱寫在沙子上，海浪一來就會全部沖走。", "🐾 帕恰狗：那我就負責在旁邊幫你踩平沙子！"],
    ["🐾 帕恰狗：今天覺得自己跑起來像一陣風！呼～", "🍮 布丁狗：小心別跑太快把我的帽子吹飛囉！"],
    ["🍮 布丁狗：偶爾在房間裡慢慢散步，也能發現平時沒注意的小角落。", "🐾 帕恰狗：對呀，換個角度看世界常常會有驚喜！"],
    ["🐾 帕恰狗：我把今天的開心折成一顆星星放進口袋裡！", "🍮 布丁狗：等一下分一半給來找我們的小主人吧！"]
  ];
  dogPure.forEach((p, i) => pushSkit(threeDogPool, `dp_${i}`, p[0], p[1], ["normal"]));

  if (cinOk) {
    const cinPure = [
      ["☁️ 大耳狗：剛才飛過屋頂時，看到一朵長得像布丁的雲！", "🍮 布丁狗：真的嗎？快幫我留一口，別讓風吹散了！"],
      ["☁️ 大耳狗：我的大耳朵今天差點被風吹成螺旋槳～", "🐾 帕恰狗：哈哈！這樣你就能載我們一起兜風了！"],
      ["🍮 布丁狗：大耳狗的毛摸起來跟棉花糖一樣軟。", "☁️ 大耳狗：那是因為我每天都曬很多溫柔的太陽呀～"],
      ["🐾 帕恰狗：大耳狗在半空中轉圈圈超帥的！", "☁️ 大耳狗：你也可以喔，只是跳起來要小心別跌倒～"],
      ["☁️ 大耳狗：我帶了一點肉桂捲的香氣回小屋囉。", "🍮 布丁狗：哇！難怪剛剛覺得空氣甜絲絲的！"],
      ["☁️ 大耳狗：有時候從高空往下看，小屋看起來像一顆小糖果。", "🐾 帕恰狗：裡面還住著全世界最可愛的三隻小狗！"],
      ["🍮 布丁狗：大耳狗飛累了記得下來喝口茶喔。", "☁️ 大耳狗：謝謝布丁狗，這杯茶暖呼呼的！"],
      ["☁️ 大耳狗：點一下我正在飛的樣子，我會跟你打招呼喔！", "🐾 帕恰狗：小主人快趁大耳狗飛起來的時候點他！"],
      ["🐾 帕恰狗：大耳狗，你的尾巴捲捲的好可愛喔！", "☁️ 大耳狗：嘿嘿，這可是肉桂捲造型的招牌喔～"],
      ["☁️ 大耳狗：今天的天空藍藍的，看了心情都變好。", "🍮 布丁狗：而且還有大耳狗陪我們，幸福加倍！"],
      ["☁️ 大耳狗：剛才雲端上有小精靈託我帶祝福給小主人。", "🐾 帕恰狗：他說小主人今天一定會有好事發生對吧！"],
      ["🍮 布丁狗：三個人排排坐一起唱歌的時候最熱鬧了！", "☁️ 大耳狗：下次還要一起開更大場的演唱會喔！"],
      ["☁️ 大耳狗：我喜歡安靜地飄在大家旁邊守護大家。", "🐾 帕恰狗：有你在空中巡邏，我們覺得超安心的！"],
      ["🍮 布丁狗：大耳狗耳朵這麼大，冬天應該不會冷吧？", "☁️ 大耳狗：可以當作隨身小圍巾喔，分你蓋一半！"],
      ["🐾 帕恰狗：大耳狗我們來比誰先摸到天花板的星星！", "☁️ 大耳狗：這局我輕輕拍一下耳朵就贏了喔～"],
      ["☁️ 大耳狗：小屋裡亮亮的燈光，從雲端一眼就看得到。", "🍮 布丁狗：那是我們等你回家的訊號燈呀！"],
      ["☁️ 大耳狗：如果遇到風很大的日子，記得抓緊夢想喔！", "🐾 帕恰狗：還有抓緊布丁狗的手！"],
      ["🍮 布丁狗：大耳狗的聲音總是輕輕柔柔的。", "☁️ 大耳狗：因為怕吵到正在睡午覺的布丁狗呀～"],
      ["🐾 帕恰狗：我們三個組成「三狗快樂小隊」吧！", "☁️ 大耳狗：好呀！隊長今天想要先發呆還是先散步？"],
      ["☁️ 大耳狗：偷偷在雲上寫了小主人的名字呢。", "🍮 布丁狗：哇，連天空都知道他是我們最好的朋友！"],
      ["☁️ 大耳狗：等一下我們一起喝熱可可聊聊天吧！", "🐾 帕恰狗：我還要配一塊熱騰騰的餅乾！"],
      ["🍮 布丁狗：有大耳狗在，小屋的氣氛變得好夢幻。", "☁️ 大耳狗：大家在一起的地方就是最夢幻的基地！"],
      ["🐾 帕恰狗：大耳狗剛才飛過去的時候帶過一陣香香的風！", "☁️ 大耳狗：那是剛剛經過花園沾到的花香味喔～"],
      ["☁️ 大耳狗：今天也謝謝小主人來看我們。", "🍮 布丁狗：能每天在小屋見面真的很棒！"],
      ["☁️ 大耳狗：如果累了就閉上眼睛聽聽微風的聲音吧。", "🐾 帕恰狗：我們就在旁邊安靜地陪著你～"]
    ];
    cinPure.forEach((p, i) => pushSkit(threeDogPool, `dc_${i}`, p[0], p[1], ["normal"]));
  }

  // === ② 三狗角色英文輕融入 (45 組) ===
  const dogEnglish = [
    ["🍮 布丁狗：今天的小屋好 cozy（溫暖舒適）喔～", "🐾 帕恰狗：對呀，待在這裡整個人都鬆下來了！"],
    ["🍮 布丁狗：好想蓋著小毯子來個短短的 nap（小睡）…", "🐾 帕恰狗：睡醒再跟我說你夢到了什麼好吃的！"],
    ["🍮 布丁狗：大家一起坐著 relax（放鬆）一下吧！", "🐾 帕恰狗：深呼吸一口氣，肩膀放輕鬆～"],
    ["🍮 布丁狗：這塊點心聞起來好 sweet（甜甜的）喔！", "🐾 帕恰狗：連空氣都變得甜滋滋的了！"],
    ["🍮 布丁狗：眼皮重重的，有點 sleepy（想睡覺）了…", "🐾 帕恰狗：那就先靠在沙發上瞇一下吧！"],
    ["🍮 布丁狗：我的抱枕摸起來好 soft（軟綿綿）喔。", "🐾 帕恰狗：跟布丁狗的臉頰一樣軟乎乎的！"],
    ["🍮 布丁狗：今天把頭靠在 pillow（枕頭）上發呆最棒了。", "🐾 帕恰狗：你根本是枕頭代言人吧！"],
    ["🍮 布丁狗：這條小 blanket（毯子）蓋起來好暖和。", "🐾 帕恰狗：我也想鑽進去取暖一秒鐘！"],
    ["🍮 布丁狗：偶爾當一隻 lazy（懶洋洋）的小狗也不錯呀。", "🐾 帕恰狗：只要開心，懶洋洋一整天也很可愛！"],
    ["🍮 布丁狗：有大家在，心裡覺得好 warm（溫暖）喔。", "🐾 帕恰狗：這就是秘密基地最棒的魔法！"],
    ["🍮 布丁狗：我們一起 snuggle（窩在一起）取暖吧！", "🐾 帕恰狗：貼緊緊的！好有安全感喔～"],
    ["🍮 布丁狗：剛才做了一個好棒的 dream（夢）喔！", "🐾 帕恰狗：一定又是夢到跟小主人一起去野餐對不對！"],
    ["🍮 布丁狗：今天的焦糖 pudding（布丁）特別滑順！", "🐾 帕恰狗：看你吃得一臉滿足我也好開心！"],
    ["🍮 布丁狗：剛烤好的點心真的好 yummy（好吃）！", "🐾 帕恰狗：下次還要跟小主人一起分享！"],
    ["🍮 布丁狗：慢慢來，不需要 hurry（急忙）喔。", "🐾 帕恰狗：對呀！照自己的步調走最舒服！"],
    ["🐾 帕恰狗：來！先一起 stretch（伸展）一下手臂！", "🍮 布丁狗：嗯～拉一拉筋骨果然清醒多了！"],
    ["🐾 帕恰狗：窗外吹進來的空氣好 fresh（清新）喔！", "🍮 布丁狗：深呼吸一口，整個人都神清氣爽！"],
    ["🐾 帕恰狗：今天感覺是個超 sunny（晴朗）的好日子！", "🍮 布丁狗：就算外面下雨，你在的時候心裡也是晴天！"],
    ["🐾 帕恰狗：我每天早上都會在原地 jog（慢跑）十步！", "🍮 布丁狗：我在旁邊幫你鼓掌就是最好的運動了～"],
    ["🐾 帕恰狗：好想在草地上輕鬆地 walk（散步）喔！", "🍮 布丁狗：那我們就用最慢的速度散步吧！"],
    ["🐾 帕恰狗：睡飽飽之後覺得充滿了 energy（活力）！", "🍮 布丁狗：把這份活力分一點給正在看我們的小主人！"],
    ["🐾 帕恰狗：看我原地 jump（跳躍）！嘿咻！", "🍮 布丁狗：跳得好高！小心落地要穩穩的喔～"],
    ["🐾 帕恰狗：假日時最喜歡去 park（公園）追蝴蝶了！", "🍮 布丁狗：那我就負責在樹蔭下的野餐墊等你們！"],
    ["🐾 帕恰狗：大家一起為彼此 cheer（歡呼加油）吧！", "🍮 布丁狗：耶～今天的小夥伴們最棒了！"],
    ["🐾 帕恰狗：小主人今天看起來特別 lucky（幸運）喔！", "🍮 布丁狗：因為有我們幫他集滿了好運氣呀！"],
    ["🐾 帕恰狗：這顆小星星亮晶晶的好 shiny（閃亮）！", "🍮 布丁狗：跟小主人努力時候的眼神一樣亮！"],
    ["🐾 帕恰狗：好想去未知的草叢 explore（探索）一下！", "🍮 布丁狗：記得有好玩的新發現要回來告訴我喔～"],
    ["🐾 帕恰狗：小主人其實是一個很 brave（勇敢）的冒險家！", "🍮 布丁狗：對呀，每次都能從頭堅持到最後呢！"],
    ["🐾 帕恰狗：最喜歡香蕉口味的 ice cream（冰淇淋）了！", "🍮 布丁狗：冰冰涼涼的，夏天吃一定超爽快！"],
    ["🐾 帕恰狗：我們隨時準備好為你 smile（微笑）喔！", "🍮 布丁狗：希望看到我們的時候你也會跟著笑出來～"],
    ["🍮 布丁狗：泡一杯熱茶配一點 honey（蜂蜜）最療癒了。", "🐾 帕恰狗：喝完喉嚨暖呼呼的！"],
    ["🐾 帕恰狗：今天微風吹起來真 gentle（溫柔），好適合散步。", "🍮 布丁狗：我們就慢慢走到窗邊看風景吧！"],
    ["🍮 布丁狗：希望你今天的心裡像晴天一樣 bright（明亮）！", "🐾 帕恰狗：如果有烏雲，我們幫你一起吹散！"],
    ["🐾 帕恰狗：偶爾在日記寫下一件 happy（開心）的小事很棒喔！", "🍮 布丁狗：比如今天在小屋看到我們對吧～"],
    ["🍮 布丁狗：這個角落安靜又 safe（安全），是我最愛的秘密據點。", "🐾 帕恰狗：也是專屬於小主人的安全基地！"]
  ];
  dogEnglish.forEach((p, i) => pushSkit(threeDogPool, `de_${i}`, p[0], p[1], ["en"]));

  if (cinOk) {
    const cinEnglish = [
      ["☁️ 大耳狗：吹到一陣好溫柔的 breeze（微風）喔～", "🍮 布丁狗：連耳朵都被風輕輕梳順了！"],
      ["☁️ 大耳狗：天上的雲看起來好 fluffy（蓬鬆軟綿）！", "🐾 帕恰狗：好像剛打發好的鮮奶油喔！"],
      ["☁️ 大耳狗：我最喜歡坐在這朵軟軟的 cloud（雲朵）上了。", "🍮 布丁狗：感覺比彈簧床還要舒服十倍！"],
      ["☁️ 大耳狗：雨停之後說不定會看到 rainbow（彩虹）喔！", "🐾 帕恰狗：七種顏色掛在天空一定超級漂亮！"],
      ["☁️ 大耳狗：小屋裡現在好 peaceful（平靜祥和）呀～", "🍮 布丁狗：讓人忍不住想靜靜喝一杯熱茶。"],
      ["☁️ 大耳狗：對待自己也要用最 gentle（溫柔）的方式喔。", "🐾 帕恰狗：對呀，不要對自己太嚴格！"],
      ["☁️ 大耳狗：輕輕地 float（飄浮）在半空中真自在。", "🍮 布丁狗：看得我也好想借一對翅膀飛起來看看！"],
      ["☁️ 大耳狗：今天的 sky（天空）像洗過一樣乾淨。", "🐾 帕恰狗：好想把這片藍藍的天空畫下來！"],
      ["☁️ 大耳狗：經過小巷的 bakery（麵包店）時香味飄好遠～", "🍮 布丁狗：那我們等一下也來烤點小點心吧！"],
      ["☁️ 大耳狗：剛泡好的熱茶加了一點點 cinnamon（肉桂）喔。", "🐾 帕恰狗：聞起來香香暖暖的，好特別的味道！"],
      ["☁️ 大耳狗：晚上的 starry（繁星點點的）夜空好療癒。", "🍮 布丁狗：每一顆星星都在對我們眨眼睛呢～"],
      ["☁️ 大耳狗：聽見微風在耳邊輕輕地 whisper（輕聲細語）。", "🐾 帕恰狗：它在說今天的小主人最可愛了對吧！"],
      ["☁️ 大耳狗：這裡好 quiet（安靜），連心跳聲都聽得到。", "🍮 布丁狗：安靜放空的時光真的好珍貴呀～"],
      ["☁️ 大耳狗：遠方的 horizon（地平線）閃著金色的光。", "🐾 帕恰狗：看起來就像明天的希望一樣閃亮！"],
      ["☁️ 大耳狗：希望小主人今天的心情也像雲一樣 light（輕盈）。", "🍮 布丁狗：把重重的煩惱全部放下來交給我們！"]
    ];
    cinEnglish.forEach((p, i) => pushSkit(threeDogPool, `dce_${i}`, p[0], p[1], ["en"]));
  }

  // === ③ 三狗 × 6 隻小寵物混搭日常 (75 組: 三狗帶寵物進 threeDogPool, 小寵物之間進 petPool) ===
  if (petById.pet_hood_dog) {
    const dog = petById.pet_hood_dog.name;
    const hdMix = [
      [`🐾 ${dog}：我想吃 ${rf1.en}（${rf1.zh}）跟 ${fw.en}！`, `🍮 布丁狗：看你這麼餓，我這塊小餅乾先分你一半！`],
      [`🍮 布丁狗：${dog}的棕白小帽帽看起來好暖喔～`, `🐾 ${dog}：嘿嘿！這是跟布丁狗同款的溫暖帽帽，汪！`],
      [`🐾 帕恰狗：${dog}！我們一起去院子跑兩圈好不好？`, `🐾 ${dog}：好呀！跑完回來再吃一份 ${rf2.icon} ${rf2.en}！`],
      [`🐾 ${dog}：這個「${rf2.zh}」的英文叫做 ${rf2.en} 喔！`, `🐾 帕恰狗：哇！${dog}根本是我們的美食小百科！`],
      [`🐾 ${dog}：聞起來好像有剛出爐點心的香味…`, `🍮 布丁狗：被你發現了！我剛把點心藏在盤子後面～`],
      [`🐾 帕恰狗：${dog}鼻子好靈喔，什麼東西藏起來都逃不過！`, `🐾 ${dog}：只要跟吃有關的事，我永遠都是第一名！`],
      [`🐾 ${dog}：主人剛剛有誇獎我嗎？尾巴停不下來啦！`, `🍮 布丁狗：有喔，大家都很喜歡這麼有精神的 ${dog}！`]
    ];
    hdMix.forEach((p, i) => pushSkit(threeDogPool, `mhd_${i}`, p[0], p[1], ["pet"]));
    if (cinOk) {
      pushSkit(threeDogPool, "mhd_c1", `☁️ 大耳狗：${dog}想不想試試肉桂捲配 ${fw.en}？`, `🐾 ${dog}：聽起來超讚的！我先流口水囉，汪！`, ["pet"]);
    }
  }
  if (petById.pet_mint_hamster) {
    const ham = petById.pet_mint_hamster.name;
    const hmMix = [
      [`🐹 ${ham}：Good morning! 今天也請多指教喔！`, `🍮 布丁狗：${ham}每天都這麼有禮貌，讓人心情好好～`],
      [`🐹 ${ham}：我覺得布丁狗圓滾滾的跟我好像！`, `🍮 布丁狗：哈哈！我們都是圓圓可愛系的代表！`],
      [`🐾 帕恰狗：${ham}跑起來小小隻的像一顆薄荷糖球！`, `🐹 ${ham}：嘿嘿～我跑起來可是不會輸給帕恰狗的喔！`],
      [`🐹 ${ham}：You can do it! 慢慢來沒關係喔～`, `🐾 帕恰狗：聽了 ${ham}的鼓勵，整個人都安心下來了！`],
      [`🐹 ${ham}：我把瓜子收在兩邊臉頰裡，鼓鼓的可愛嗎？`, `🍮 布丁狗：超可愛！好像塞了兩顆小麻糬～`],
      [`🐹 ${ham}：Good job! 主人每天都有很認真照顧我們耶。`, `🐾 帕恰狗：我們也要每天幫主人打氣！`],
      [`🍮 布丁狗：${ham}的薄荷色緞帶今天綁得好整齊！`, `🐹 ${ham}：謝謝隊長！這是特別為主人綁的喔～`]
    ];
    hmMix.forEach((p, i) => pushSkit(threeDogPool, `mhm_${i}`, p[0], p[1], ["pet"]));
    if (cinOk) {
      pushSkit(threeDogPool, "mhm_c1", `☁️ 大耳狗：${ham}要不要搭我的雲朵電梯看看高空？`, `🐹 ${ham}：哇！從上面看基地好像小娃娃屋喔！`, ["pet"]);
    }
  }
  if (petById.pet_chinchilla) {
    const chi = petById.pet_chinchilla.name;
    const chMix = [
      [`💜 ${chi}：咪嗚…（輕輕遞出暖暖小圍巾）`, `🍮 布丁狗：哇～${chi}的圍巾好軟好暖喔，謝謝你！`],
      [`🐾 帕恰狗：${chi}的大尾巴好像一朵紫色的雲！`, `💜 ${chi}：…嗯，帕恰狗冷的時候可以借你蓋喔。`],
      [`💜 ${chi}：Thank you!（謝謝）今天大家都很溫柔…`, `🍮 布丁狗：因為小屋裡有 ${chi}在，氣氛特別安詳呢～`],
      [`💜 ${chi}：咪嗚… Take care!（小心保重）記得多喝水喔。`, `🐾 帕恰狗：收到！我現在就去喝一大口！`],
      [`💜 ${chi}：安靜待在角落看大家玩，就覺得好幸福。`, `🍮 布丁狗：隨時都可以靠過來一起曬太陽喔～`],
      [`💜 ${chi}：Sweet dreams! 祝大家每天都有甜甜的美夢。`, `🐾 帕恰狗：有 ${chi}祝福，今晚一定一覺到天亮！`]
    ];
    chMix.forEach((p, i) => pushSkit(threeDogPool, `mch_${i}`, p[0], p[1], ["pet"]));
    if (cinOk) {
      pushSkit(threeDogPool, "mch_c1", `☁️ 大耳狗：我幫 ${chi}擋住刺眼的陽光囉！`, `💜 ${chi}：咪嗚！（開心輕輕搖晃大尾巴）`, ["pet"]);
    }
  }
  if (petById.pet_berry_cat) {
    const cat = petById.pet_berry_cat.name;
    const bcMix = [
      [`🐱 ${cat}：哼、我才不是故意坐在布丁狗旁邊的！`, `🍮 布丁狗：知道啦～我也最喜歡 ${cat}坐在我旁邊喔～`],
      [`🐱 ${cat}：你看！我剛剛在沙發底下找到一顆亮晶晶石頭！`, `🐾 帕恰狗：哇！${cat}的尋寶雷達果然名不虛傳！`],
      [`🐱 ${cat}：我的草莓帽是不是全基地最可愛的？`, `🍮 布丁狗：是是是，跟我的貝雷帽並列第一名喔！`],
      [`🐱 ${cat}：Lucky! 今天鈴鐺響得好清脆，一定有好事！`, `🐾 帕恰狗：小主人今天一定會超順心的！`],
      [`🐱 ${cat}：帕恰狗跑那麼快，小心別踩到我的尾巴喔！`, `🐾 帕恰狗：哈哈抱歉抱歉！我有特別繞過去啦～`]
    ];
    bcMix.forEach((p, i) => pushSkit(threeDogPool, `mbc_${i}`, p[0], p[1], ["pet"]));
  }
  if (petById.pet_cloud_duck) {
    const duck = petById.pet_cloud_duck.name;
    const cdMix = [
      [`🐤 ${duck}：呱呱！我今天是小屋的首席啦啦隊長！`, `🐾 帕恰狗：太好了！那我們一起跳一段應援舞吧！`],
      [`🐤 ${duck}：拍拍翅膀～感覺自己都要浮起來了呱！`, `🍮 布丁狗：小心別拍太用力撞到水果籃喔～`],
      [`🐤 ${duck}：Happy! 看到大家笑嘻嘻的我就好開心呱！`, `🐾 帕恰狗：${duck}的笑聲聽起來最有元氣了！`],
      [`🐤 ${duck}：呱！有人想聽我用鴨子語唱小星星嗎？`, `🍮 布丁狗：呱呱呱～感覺節奏超級可愛！`],
      [`🐤 ${duck}：如果今天下雨，我最喜歡踩水坑了呱！`, `🐾 帕恰狗：我也想一起去，但回來要記得擦乾腳腳喔！`]
    ];
    cdMix.forEach((p, i) => pushSkit(threeDogPool, `mcd_${i}`, p[0], p[1], ["pet"]));
  }
  if (petById.pet_star_unicorn) {
    const uni = petById.pet_star_unicorn.name;
    const suMix = [
      [`🦄 ${uni}：✨ 我的小角感應到今天會有閃亮亮的好心情！`, `🍮 布丁狗：哇～${uni}的占卜每次都好準喔！`],
      [`🦄 ${uni}：Starlight! 每一顆小星星都在保護小主人喔。`, `🐾 帕恰狗：加上我們三隻小狗，防護力一百倍！`],
      [`🦄 ${uni}：夜空的銀河像不像一條閃閃發光的緞帶？`, `🍮 布丁狗：好想把它當成禮物綁在小屋上喔～`],
      [`🦄 ${uni}：Magic! 願望只要放在心裡慢慢照顧，就會發芽。`, `🐾 帕恰狗：我們都會陪小主人一起等願望發芽！`],
      [`🦄 ${uni}：我幫小屋灑了一點溫柔的星塵～`, `🍮 布丁狗：難怪覺得今天房間閃閃發光呢！`]
    ];
    suMix.forEach((p, i) => pushSkit(threeDogPool, `msu_${i}`, p[0], p[1], ["pet"]));
  }

  // 小寵物之間的互動 (petPool - 40% 權重)
  if (petById.pet_hood_dog && petById.pet_mint_hamster) {
    const dog = petById.pet_hood_dog.name, ham = petById.pet_mint_hamster.name;
    pushSkit(petPool, "pp_dh1", `🐾 ${dog}：我想吃 ${rf1.en}（${rf1.zh}）跟 ${fw.en}！`, `🐹 ${ham}：哈哈～等一下去吃好不好！`);
    pushSkit(petPool, "pp_dh2", `🐾 ${dog}：這道「${rf2.zh}」英語叫 ${rf2.en} 喔！`, `🐹 ${ham}：Good job! ${dog}不愧是美食英文小博士！`);
    pushSkit(petPool, "pp_dh3", `🐹 ${ham}：How are you? ${dog}今天精神好嗎？`, `🐾 ${dog}：I'm great! 聞到點心味就有精神，汪！`);
    pushSkit(petPool, "pp_dh4", `🐾 ${dog}：${ham}，你的臉頰圓圓的像小麻糬！`, `🐹 ${ham}：哼！裡面可是裝了我的寶貝葵花籽耶！`);
    pushSkit(petPool, "pp_dh5", `🐾 ${dog}：${ham}，妳今天怎麼圓滾滾的？是不是偷偷藏了點心吃呀？`, `🐹 ${ham}：才沒有偷吃咧！好吃的東西一定要找${dog}一起吃，分著吃才香呀～`, ["pet"], `🐾 ${dog}：嗚哇～${ham}最好了！（開心原地轉圈，尾巴跟耳朵都搖成小電扇啦 💕）`);
    pushSkit(petPool, "pp_dh6", `🐾 ${dog}：咦？${ham}妳的臉頰怎麼鼓成兩顆小麻糬？是不是偷吃沒揪！`, `🐹 ${ham}：哼！這是我特地幫你留的份啦！跟${dog}一起吃，餅乾才會變甜一倍喔～`, ["pet"], `🐾 ${dog}：真、真的嗎？心裡突然暖呼呼的，比吃到十碗牛肉麵還幸福，汪！✨`);
    pushSkit(petPool, "pp_dh7", `🐾 ${dog}：${ham}～妳走起路來像一顆小湯圓耶，是不是又偷偷加餐了？`, `🐹 ${ham}：哪有！再好吃的東西，沒有${dog}在旁邊陪我吃就少一味嘛！`, ["pet"], `🐾 ${dog}：嘿嘿～聽完這句我整個人都飽了！（滿足地抱緊小肚肚笑瞇了眼 😊）`);
  }
  if (petById.pet_mint_hamster && petById.pet_chinchilla) {
    const ham = petById.pet_mint_hamster.name, chi = petById.pet_chinchilla.name;
    pushSkit(petPool, "pp_hc1", `🐹 ${ham}：How are you today?（今天好嗎？）`, `💜 ${chi}：I'm happy! 因為有主人陪我們玩！`);
    pushSkit(petPool, "pp_hc2", `🐹 ${ham}：${chi}的圍巾看起來好暖和呀！`, `💜 ${chi}：Thank you! 留一半給 ${ham}跟大家！`);
    pushSkit(petPool, "pp_hc3", `💜 ${chi}：謝謝你陪我整理基地，Thank you!`, `🐹 ${ham}：You're welcome!（不客氣）我們是好朋友嘛～`);
    pushSkit(petPool, "pp_hc4", `🐹 ${ham}：不管遇到什麼事，慢慢呼吸就沒事囉！`, `💜 ${chi}：咪嗚…（輕輕點頭）我們一起陪著你。`);
  }
  if (petById.pet_hood_dog && petById.pet_chinchilla) {
    const dog = petById.pet_hood_dog.name, chi = petById.pet_chinchilla.name;
    pushSkit(petPool, "pp_dc1", `💜 ${chi}：遞給你一份 ${rf1.icon} ${rf1.en}～ Here you are!`, `🐾 ${dog}：Thank you!（謝謝）好好吃，汪！`);
    pushSkit(petPool, "pp_dc2", `🐾 ${dog}：${chi}！肚子餓了嗎？一起吃 ${fw.en}！`, `💜 ${chi}：Yummy!（好吃）開心晃大尾巴～`);
    pushSkit(petPool, "pp_dc3", `🐾 ${dog}：今天風涼涼的，要蓋好小毯子喔～`, `💜 ${chi}：咪嗚… ${dog}其實好貼心呢。`);
  }
  if (petById.pet_berry_cat && petById.pet_mint_hamster) {
    const cat = petById.pet_berry_cat.name, ham = petById.pet_mint_hamster.name;
    pushSkit(petPool, "pp_bh1", `🐱 ${cat}：我的草莓帽比你的緞帶可愛對吧？`, `🐹 ${ham}：兩個都超可愛！我們一起幫主人加油～`);
    pushSkit(petPool, "pp_bh2", `🐹 ${ham}：${cat}剛才抓的亮晶晶玻璃珠好美喔！`, `🐱 ${cat}：哼、既然你這麼誠實，借你看三秒鐘！`);
  }
  if (petById.pet_cloud_duck && petById.pet_star_unicorn) {
    const duck = petById.pet_cloud_duck.name, uni = petById.pet_star_unicorn.name;
    pushSkit(petPool, "pp_du1", `🐤 ${duck}：呱！${uni}的角角在晚上會發光耶！`, `🦄 ${uni}：這樣大家半夜起床上廁所就不會怕黑囉～`);
  }
  if (petById.pet_berry_cat && petById.pet_cloud_duck) {
    const cat = petById.pet_berry_cat.name, duck = petById.pet_cloud_duck.name;
    pushSkit(petPool, "pp_bd1", `🐤 ${duck}：呱呱！我幫 ${cat}伴舞好不好？`, `🐱 ${cat}：好吧～看在你這麼熱情，准許你當伴舞小隊長！`);
  }
  if (petById.pet_hood_dog && petById.pet_cloud_duck) {
    const dog = petById.pet_hood_dog.name, duck = petById.pet_cloud_duck.name;
    pushSkit(petPool, "pp_dd1", `🐾 ${dog}：${duck}喜歡吃麵包還是 ${fw.en}？`, `🐤 ${duck}：呱！只要是跟大家一起吃我都喜歡！`);
  }
  if (petById.pet_star_unicorn && petById.pet_chinchilla) {
    const uni = petById.pet_star_unicorn.name, chi = petById.pet_chinchilla.name;
    pushSkit(petPool, "pp_uc1", `🦄 ${uni}：今晚的星星排成一顆愛心的形狀耶！`, `💜 ${chi}：咪嗚…一定是送給小主人的祝福。`);
  }

  // === ④ 心理學情境彩蛋：低落安撫 / 凱旋迎賓 / 尊重自主出門 / 天氣夜語 / 行為回饋 (70 組量級設計) ===
  const comfortPool = [
    ["🍮 布丁狗：今天辛苦你了，不用勉強笑也沒關係喔。", "🐾 帕恰狗：靠在我們旁邊待一會兒，想休息多久都可以！"],
    ["🍮 布丁狗：如果覺得心裡悶悶的，來抱一下我的軟肚子吧。", "🐾 帕恰狗：我的耳朵也可以借你揉一揉喔～"],
    ["🐾 帕恰狗：就算剛才卡住了也沒關係！連我跑步都會絆倒呀。", "🍮 布丁狗：先拍拍灰塵，在這裡 relax（放鬆）一下吧！"],
    ["🍮 布丁狗：今天累了嗎？把重重的書包在心裡先放下來喔。", "🐾 帕恰狗：在小屋裡什麼都不用管，只要發呆就好！"],
    ["🐾 帕恰狗：不開心或想發脾氣的時候，躲進秘密基地最安全了。", "🍮 布丁狗：我們嘴巴很緊，永遠站在你這邊喔！"],
    ["🍮 布丁狗：你已經比昨天更努力了，不用拿分數跟別人比。", "🐾 帕恰狗：在我們心裡，你一直都是最棒的隊長！"],
    ["🍮 布丁狗：深呼吸～吸氣…吐氣…有沒有覺得肩膀輕了一點？", "🐾 帕恰狗：我們陪你慢慢來，一點都不急喔！"],
    ["🍮 布丁狗：有時候不想寫題目、只想摸摸我們，完全沒關係喔。", "🐾 帕恰狗：基地的大門永遠為你敞開！"],
    ["🐾 帕恰狗：我把今天的快樂分一半給你！", "🍮 布丁狗：另一半我也留給你，這樣就不會孤單了～"],
    ["🍮 布丁狗：如果眼睛酸酸的，閉上眼睛休息十秒鐘吧。", "🐾 帕恰狗：我在旁邊幫你數一到十，慢慢休息喔～"],
    ["🐾 帕恰狗：就算今天什麼進度都不想推也沒關係喔！", "🍮 布丁狗：能平平安安來小屋看看我們就很棒了～"],
    ["🍮 布丁狗：有時候大人也不一定全懂你的辛苦，但我們懂喔。", "🐾 帕恰狗：在這裡可以盡情當個輕鬆的小朋友！"],
    ["🐾 帕恰狗：題目只是冒險裡的小關卡，不代表你的全部喔！", "🍮 布丁狗：小主人的善良跟努力才是最珍貴的寶物～"],
    ["🍮 布丁狗：想哭或想生氣都是很正常的感覺，不用忍著。", "🐾 帕恰狗：我們就在旁邊安靜借你靠著，不打擾你！"],
    ["🐾 帕恰狗：慢慢喝口水，等心跳平靜下來我們再決定下一步。", "🍮 布丁狗：不急不急，今天還有好多時間呢！"],
    ["🍮 布丁狗：就算今天只完成一件小小小事，也值得拍拍手！", "🐾 帕恰狗：拍手拍手！你真的很棒喔～"]
  ];
  if (cinOk) {
    comfortPool.push(
      ["☁️ 大耳狗：把不開心的雲朵全部吹走吧！呼～", "🍮 布丁狗：剩下軟綿綿的雲留給你當靠枕喔。"],
      ["☁️ 大耳狗：不管遇到什麼委屈，在天空下面都有我們陪你。", "🐾 帕恰狗：抱抱！明天一定會放晴的！"]
    );
  }
  if (petById.pet_mint_hamster) {
    const ham = petById.pet_mint_hamster.name;
    comfortPool.push([`🐹 ${ham}：累了就停下來喘口氣，${ham}一直都在這裡喔。`, "🍮 布丁狗：我們一起安靜陪著主人。"]);
  }
  if (petById.pet_chinchilla) {
    const chi = petById.pet_chinchilla.name;
    comfortPool.push([`💜 ${chi}：咪嗚…（輕輕替你披上暖暖圍巾）`, "🐾 帕恰狗：難過或累的時候，好好被抱一下吧～"]);
  }

  const winPool = [
    ["🐾 帕恰狗：🎉 歡迎凱旋回來！剛才冒險的背影超級帥！", "🍮 布丁狗：快過來休息一下，我們一直都在等你回來呢～"],
    ["🍮 布丁狗：帶回滿滿的星光了耶！好替你開心喔～", "🐾 帕恰狗：不愧是我們的小隊長！"],
    ["🐾 帕恰狗：今天又多認識好多新知識了對吧？", "🍮 布丁狗：腦袋辛苦了，現在回小屋好好放鬆發呆吧！"],
    ["🍮 布丁狗：剛剛從外面帶回來的微風聞起來好自由喔～", "🐾 帕恰狗：每次跟小主人一起出門都覺得好充實！"],
    ["🐾 帕恰狗：打完一場回來喝口水、伸個懶腰最舒服了！", "🍮 布丁狗：小屋永遠幫你留著最軟的位子喔～"],
    ["🍮 布丁狗：恭喜又完成一次小冒險！來領一個空氣擊掌吧！", "🐾 帕恰狗：啪！太有默契了！"],
    ...(streak >= 2 ? [[`🐾 帕恰狗：哇！已經 ${streak} 連勝了耶，好 brave（勇敢）喔！`, "🍮 布丁狗：太厲害了，我要送你一個大大的愛心抱抱！"]] : [])
  ];

  const inviteOutPool = [
    ["🐾 帕恰狗：在小屋 stretch（伸展）完好有活力！", "🍮 布丁狗：想繼續在這裡發呆，還是要帶我們去散步 1 關都可以喔～"],
    ["🍮 布丁狗：睡飽飽也吃飽飽了～聽說外面有閃亮星星耶。", "🐾 帕恰狗：等你準備好想出門時，隨時叫我們出發！"],
    ["🐾 帕恰狗：外面的風景好像在招手呢！", "🍮 布丁狗：不過想多待在小屋陪我們聊聊天也完全沒問題喔～"],
    ["🍮 布丁狗：如果待會想出門逛逛，記得帶我們一起去冒險喔！", "🐾 帕恰狗：我們隨時都穿好鞋子準備好了！"],
    ["🐾 帕恰狗：不管你決定留在這裡休息，還是去挑戰新關卡…", "🍮 布丁狗：我們都會百分之百支持你喔！"],
    ["🍮 布丁狗：聽說外面有些關卡藏著亮晶晶的小寶物呢！", "🐾 帕恰狗：有興趣的話隨時出發，沒心情就繼續窩在小屋～"],
    ["🐾 帕恰狗：我已經做好熱身操啦！隨時可以陪你去晃一關～", "🍮 布丁狗：等小主人點頭我們就一起出門！"],
    ["🍮 布丁狗：如果待會兒出去散步 1 關，回來再繼續聊新故事好不好？", "🐾 帕恰狗：好主意！約定好要回來小屋找我們喔～"],
    ...(cinOk ? [["☁️ 大耳狗：剛在窗邊看到遠方有漂亮的 rainbow（彩虹）呢！", "🐾 帕恰狗：想不想等一下一起飛出去看看？由你決定喔～"]] : [])
  ];

  const envPool = [
    ...(wId === "rainy" ? [
      ["🍮 布丁狗：外面正在滴答滴答下雨，小屋裡特別溫暖。", "🐾 帕恰狗：聽著雨聲發呆其實好放鬆喔～"],
      ["🐾 帕恰狗：下雨天的秘密基地像一個小樹洞！", "🍮 布丁狗：有什麼小秘密都可以跟我們說喔～"]
    ] : []),
    ...(wId === "cherry" ? [
      ["🍮 布丁狗：粉紅色的櫻花花瓣飄進來了耶！", "🐾 帕恰狗：好浪漫喔，像在下粉紅雪一樣～"]
    ] : []),
    ...(wId === "snow" ? [
      ["🍮 布丁狗：外面下雪了，快點靠在一起取暖吧！", "🐾 帕恰狗：雖然冷冷的，但小屋裡心暖呼呼的！"]
    ] : []),
    ...(wId === "star" ? [
      ["🍮 布丁狗：夜空星星閃啊閃，今晚一定會做好夢！", "🐾 帕恰狗：我們一起看星星看累了再睡覺吧～"]
    ] : []),
    ...(hasFurn ? [
      ["🐾 帕恰狗：房間裡的家具擺得好好看喔！", "🍮 布丁狗：在這麼用心佈置的小屋裡 walk（散步）好幸福！"]
    ] : []),
    ...(ctx.didHomeCare ? [
      ["🍮 布丁狗：今天基地被照顧得無微不至耶～", "🐾 帕恰狗：謝謝主人的愛心，我們都感受到了！"]
    ] : []),
    ...(ctx.isNight ? [
      ["🍮 布丁狗：夜深了還來看我們呀…辛苦了一天呢 🌙", "🐾 帕恰狗：等一下玩完記得早點去 nap（睡覺）喔，晚安～"],
      ["🍮 布丁狗：夜晚的小屋安安靜靜的，最適合輕聲聊天。", "🐾 帕恰狗：我們陪你放鬆一下就準備休息吧！"]
    ] : []),
    ["🍮 布丁狗：不管外面世界多忙，這扇門後面永遠安靜又溫暖。", "🐾 帕恰狗：隨時歡迎回家發呆充電喔！"],
    ["🐾 帕恰狗：今天有喝夠水、伸伸懶腰了嗎？", "🍮 布丁狗：照顧好自己比什麼都重要呢～"],
    ["🍮 布丁狗：就算什麼話都不說，只是看著大家走來走去也很療癒。", "🐾 帕恰狗：我們隨時都在你身邊陪著你！"],
    ["🐾 帕恰狗：每次看到小主人打開小屋，我的尾巴就會自己搖起來！", "🍮 布丁狗：我也是！耳朵都要跟著開心晃動了～"],
    ["🍮 布丁狗：如果今天遇到討厭的事，就把它留在小屋門外吧！", "🐾 帕恰狗：門裡面只有點心、暖陽跟好朋友！"],
    ["🐾 帕恰狗：猜猜我們最喜歡誰來基地玩？", "🍮 布丁狗：不用猜！當然是一直陪著我們的小主人呀！"],
    ["🍮 布丁狗：今天的天空不管什麼顏色，有你在就是最棒的風景。", "🐾 帕恰狗：對呀！明天也要一起開開心心的喔～"],
    ["🐾 帕恰狗：要不要試著把家具重新擺一個新造型？", "🍮 布丁狗：不管你怎麼擺，我們都覺得超好看！"],
    ["🍮 布丁狗：剛才聞到一陣烤麵包的香味，差點以為是夢。", "🐾 帕恰狗：那是幸福基地的日常味道啦～"],
    ["🐾 帕恰狗：今天也辛苦啦！給自己一個大大的擁抱吧！", "🍮 布丁狗：我們也一起抱住你！暖呼呼的～"]
  ];

  // 依心理學情境權重決定挑選哪個池：
  // 1) 低落/挫折僅在前 2 次給予溫柔接住，之後自然淡出回平常陪玩！
  if (ctx.isLowMood && comfortPool.length && Math.random() < 0.72) {
    window._cottageComfortShownCount = (window._cottageComfortShownCount || 0) + 1;
    const pick = comfortPool[Math.floor(Math.random() * comfortPool.length)];
    return { id: "cmf_" + pick[0].slice(0, 12), l1: pick[0], l2: pick[1] };
  }

  // 2) 若剛贏關回來且有連勝/凱旋感，首輪偶爾帶入凱旋台詞
  if (ctx.retWin && winPool.length && Math.random() < 0.35) {
    const pick = winPool[Math.floor(Math.random() * winPool.length)];
    return { id: "win_" + pick[0].slice(0, 12), l1: pick[0], l2: pick[1] };
  }

  // 3) 若在小屋靜默發呆 > 2 分鐘，偶爾給一句安靜陪伴台詞
  if (ctx.idleMs > 120000 && Math.random() < 0.35) {
    return {
      id: "idle_cozy",
      l1: "🍮 布丁狗：在這裡安靜放空也很棒喔…",
      l2: "🐾 帕恰狗：我們就在旁邊靜靜地陪著你～"
    };
  }

  // 4) 待滿 3 分鐘後，保留上限 <= 18% 的尊重自主出門邀請
  if ((ctx.inCottageMs > 180000 || ctx.didHomeCare) && inviteOutPool.length && Math.random() < 0.16) {
    const pick = inviteOutPool[Math.floor(Math.random() * inviteOutPool.length)];
    return { id: "inv_" + pick[0].slice(0, 12), l1: pick[0], l2: pick[1] };
  }

  // 5) 環境/夜語彩蛋併入 threeDogPool
  envPool.forEach((p, i) => pushSkit(threeDogPool, `env_${i}`, p[0], p[1], ["env"]));

  // === ⑥ v6.29.4 擴充劇本：模組 A（六冊圖鑑回憶）/ 模組 B（六冊願望連動）/ 模組 C（粉紅姐姐＆4 組 3 寵連攜）/ 模組 D（美食英文）/ 模組 E（小屋童趣） ===
  const pokedexLitPool = [];
  const pokedexWishPool = [];
  const synergyPool = [];
  const dex = getCottagePokedexSnapshot();
  const pickItem = (arr) => (Array.isArray(arr) && arr.length) ? arr[Math.floor(Math.random() * arr.length)] : "";
  const dogN = petById.pet_hood_dog ? petById.pet_hood_dog.name : "";
  const mintN = petById.pet_mint_hamster ? petById.pet_mint_hamster.name : "";
  const pinkN = petById.pet_pink_hamster ? petById.pet_pink_hamster.name : "";
  const chiN = petById.pet_chinchilla ? petById.pet_chinchilla.name : "";
  const catN = petById.pet_berry_cat ? petById.pet_berry_cat.name : "";
  const duckN = petById.pet_cloud_duck ? petById.pet_cloud_duck.name : "";
  const uniN = petById.pet_star_unicorn ? petById.pet_star_unicorn.name : "";

  // ── 模組 A：六冊圖鑑「已點亮」溫馨回憶（21 組） ──
  const foodLit = pickItem(dex.food.lit);
  if (foodLit) {
    pushSkit(pokedexLitPool, "dexA1_1", `🍮 布丁狗：想到你吃過的${foodLit}，我的肚子又咕嚕叫啦～`, `🐾 帕恰狗：那可是台灣超棒的美味耶，光想就讓人流口水！`, ["dex", "food"], `🍮 布丁狗：下次我們在小屋也來辦一場迷你美食會吧！`);
    if (dogN) {
      pushSkit(pokedexLitPool, "dexA1_2", `🐾 帕恰狗：${dogN}，小主人之前品嚐過${foodLit}喔！`, `🐾 ${dogN}：哇！好羨慕喔，一定超級香噴噴又好吃對吧，汪！`, ["dex", "food", "pet"]);
      pushSkit(pokedexLitPool, "dexA1_4", `🐾 ${dogN}：自從知道你吃過${foodLit}，我的小鼻子每天都在空氣裡聞香香！`, `🍮 布丁狗：看你這麼期待的樣子，下次吃點心時我分你一小塊好不好～`, ["dex", "food", "pet"], `🐾 ${dogN}：太棒了！有布丁狗分享，吃什麼都特別香，汪！`);
      pushSkit(pokedexLitPool, "dexA1_5", `🐾 帕恰狗：${dogN}，小主人之前吃過${foodLit}之後，笑得好開心喔！`, `🐾 ${dogN}：那我也好想嚐嚐${foodLit}是什麼味道，一定超讚的！`, ["dex", "food", "pet"], `🐾 帕恰狗：等下次我們一起去散步，說不定會遇到好吃的攤位喔！`);
      if (cinOk) {
        pushSkit(pokedexLitPool, "dexA1_3", `☁️ 大耳狗：聽說${foodLit}是台灣非常受歡迎的點心呢～`, `🍮 布丁狗：對呀！小主人吃過之後，整個人都充滿幸福能量了！`, ["dex", "food", "cin", "pet"], `🐾 ${dogN}：下次出門散步，我也要跟在旁邊聞香香！`);
      }
    }
    if (cinOk) {
      pushSkit(pokedexLitPool, "dexA1_6", `☁️ 大耳狗：我飛過夜市上空時，也聞到過${foodLit}的香味呢！`, `🍮 布丁狗：哇！小主人吃過之後，整個人都充滿甜甜的幸福感了～`, ["dex", "food", "cin"], `☁️ 大耳狗：等下次我們一起去散步，我帶路去找找看！`);
    }
  }
  const cosLit = pickItem(dex.costume.lit);
  if (cosLit) {
    pushSkit(pokedexLitPool, "dexA2_1", `🐾 帕恰狗：你上次試穿${cosLit}的樣子，真的超級帥氣又可愛！`, `🍮 布丁狗：連我都想找一件同款的小衣服來搭配貝雷帽了～`, ["dex", "costume"]);
    pushSkit(pokedexLitPool, "dexA2_2", `🍮 布丁狗：好想把${cosLit}放進小屋的衣櫃裡收藏喔！`, `🐾 帕恰狗：那我們今晚就在客廳舉辦一場小屋變裝派對吧！`, ["dex", "costume"], `🍮 布丁狗：耶～我要當第一個走紅毯的小模特兒！`);
    if (cinOk) {
      pushSkit(pokedexLitPool, "dexA2_3", `☁️ 大耳狗：${cosLit}上面的花紋跟配色都好精緻，就像雲朵上的藝術品。`, `🐾 帕恰狗：小主人穿起來一百分！我們在旁邊拍手拍到手都紅了～`, ["dex", "costume", "cin"]);
    }
  }
  const pltLit = pickItem(dex.plant.lit);
  if (pltLit) {
    pushSkit(pokedexLitPool, "dexA3_1", `🍮 布丁狗：自從認識了${pltLit}，總覺得小屋窗邊飄著淡淡花香呢～`, `🐾 帕恰狗：好想把${pltLit}做成漂亮的押花明信片送給你！`, ["dex", "plant"]);
    pushSkit(pokedexLitPool, "dexA3_2", `🐾 帕恰狗：我們要不要在小屋的陽台種一盆${pltLit}？`, `🍮 布丁狗：好主意！我每天都會準時幫它澆水、跟它說早安～`, ["dex", "plant"], `🐾 帕恰狗：有我們一起照顧，它一定會長得綠油油的！`);
    if (cinOk) {
      pushSkit(pokedexLitPool, "dexA3_3", `☁️ 大耳狗：我從雲端吹風經過花園時，也看見過${pltLit}喔！`, `🍮 布丁狗：小主人早就跟它成為好朋友啦，大自然真的好奇妙～`, ["dex", "plant", "cin"]);
    }
  }
  const aniLit = pickItem(dex.animal.lit);
  if (aniLit) {
    pushSkit(pokedexLitPool, "dexA4_1", `🐾 帕恰狗：自從你認識了${aniLit}，我就好想去森林裡探險喔！`, `🍮 布丁狗：記得走路要輕手輕腳的，才不會嚇到可愛的動物朋友～`, ["dex", "animal"]);
    pushSkit(pokedexLitPool, "dexA4_2", `🍮 布丁狗：原來台灣的大自然裡住著這麼特別的${aniLit}呀！`, `🐾 帕恰狗：我們要一起愛護地球，讓${aniLit}每天都能快樂生活！`, ["dex", "animal"], `🍮 布丁狗：沒問題，保護動物小隊隨時準備出發！`);
    if (cinOk) {
      pushSkit(pokedexLitPool, "dexA4_3", `☁️ 大耳狗：如果在山林裡遇見${aniLit}，真想輕輕跟牠打聲招呼。`, `🐾 帕恰狗：遠遠地欣賞、不打擾牠們，就是最棒的森林小禮貌！`, ["dex", "animal", "cin"]);
    }
  }
  const skyLit = pickItem(dex.sky.lit);
  if (skyLit) {
    pushSkit(pokedexLitPool, "dexA5_1", `🍮 布丁狗：今晚我們搬兩張小椅子，一起到陽台看${skyLit}吧！`, `🐾 帕恰狗：好呀！還要準備熱可可跟軟綿綿的小毯子～`, ["dex", "sky"]);
    pushSkit(pokedexLitPool, "dexA5_2", `🐾 帕恰狗：知道${skyLit}的小秘密之後，每次抬頭看天空都覺得好有趣！`, `🍮 布丁狗：大自然就像一位神奇的魔術師，每天都在變出驚喜呢～`, ["dex", "sky"], `🐾 帕恰狗：小主人就是最懂天空魔法的小小觀察家！`);
    if (cinOk) {
      pushSkit(pokedexLitPool, "dexA5_3", `☁️ 大耳狗：我在高空散步的時候，最喜歡觀察${skyLit}的變化了～`, `🍮 布丁狗：下次大耳狗飛上去時，記得幫我們拍張照片帶回來喔！`, ["dex", "sky", "cin"]);
    }
  }
  const lmLit = pickItem(dex.landmark.lit);
  if (lmLit) {
    pushSkit(pokedexLitPool, "dexA6_1", `🐾 帕恰狗：好想搭著嗚嗚叫的小火車，帶你再去一次${lmLit}玩喔！`, `🍮 布丁狗：我要在背包裡裝滿小餅乾，沿路一邊看風景一邊野餐～`, ["dex", "landmark"]);
    pushSkit(pokedexLitPool, "dexA6_2", `🍮 布丁狗：${lmLit}的風景真的好美，讓人好想來一趟環島大旅行！`, `🐾 帕恰狗：不管去台灣哪個角落，${cinOk ? "我們三隻小狗" : "我們兩隻小狗"}都會緊緊跟著你～`, ["dex", "landmark"], `🍮 布丁狗：還要一起在景點前面拍張大合照留念！`);
    if (cinOk) {
      pushSkit(pokedexLitPool, "dexA6_3", `☁️ 大耳狗：從天空中往下看，${lmLit}就像一顆閃閃發光的寶石呢！`, `🐾 帕恰狗：等假日有空，我們就組隊出發去那裡散步吧！`, ["dex", "landmark", "cin"]);
    }
  }

  // ── 模組 B：六冊圖鑑「願望清單」許願連動（12 組） ──
  const foodWish = pickItem(dex.food.wish);
  if (foodWish) {
    pushSkit(pokedexWishPool, "dexB1_1", `🍮 布丁狗：偷偷告訴你，我看到你把${foodWish}放進願望清單囉！`, `🐾 帕恰狗：我也超想吃吃看的！改天我們一起去大快朵頤吧～`, ["dex", "wish", "food"]);
    if (dogN) {
      pushSkit(pokedexWishPool, "dexB1_2", `🐾 ${dogN}：汪！小主人的心願單裡有${foodWish}耶，聽起來就超美味！`, `🐾 帕恰狗：我們先在小屋存好肚子的空間，等著一起去圓夢！`, ["dex", "wish", "food", "pet"]);
    }
  }
  const cosWish = pickItem(dex.costume.wish);
  if (cosWish) {
    pushSkit(pokedexWishPool, "dexB2_1", `🐾 帕恰狗：聽說你把${cosWish}收進心願清單了耶！`, `🍮 布丁狗：等你穿上的那天，我們一定要在小屋幫你鋪紅地毯歡迎！`, ["dex", "wish", "costume"]);
    if (cinOk) {
      pushSkit(pokedexWishPool, "dexB2_2", `☁️ 大耳狗：${cosWish}穿起來一定特別飄逸好看，好期待看到那一刻！`, `🍮 布丁狗：我們先把相機準備好，幫小主人拍出最帥氣的寫真集～`, ["dex", "wish", "costume", "cin"]);
    }
  }
  const pltWish = pickItem(dex.plant.wish);
  if (pltWish) {
    pushSkit(pokedexWishPool, "dexB3_1", `🍮 布丁狗：我在你的願望小本本裡發現${pltWish}囉～`, `🐾 帕恰狗：改天陽光好的時候，我們一起去植物園尋找它的蹤影吧！`, ["dex", "wish", "plant"]);
    if (mintN) {
      pushSkit(pokedexWishPool, "dexB3_2", `🐹 ${mintN}：主人的心願清單裡有${pltWish}耶，好浪漫喔！`, `🐾 帕恰狗：等我們真的見到了，就一起在花朵旁邊跳支舞慶祝！`, ["dex", "wish", "plant", "pet"]);
    }
  }
  const aniWish = pickItem(dex.animal.wish);
  if (aniWish) {
    pushSkit(pokedexWishPool, "dexB4_1", `🐾 帕恰狗：哇！你把${aniWish}列進想認識的願望清單了對不對？`, `🍮 布丁狗：我們已經把望遠鏡擦亮了，隨時可以陪你出發去探險！`, ["dex", "wish", "animal"]);
    if (catN) {
      pushSkit(pokedexWishPool, "dexB4_2", `🐱 ${catN}：哼，我才不會說我也想跟著主人一起去見見${aniWish}呢！`, `🍮 布丁狗：哈哈，那我們就約好囉，下次森林小旅行算你一份！`, ["dex", "wish", "animal", "pet"]);
    }
  }
  const skyWish = pickItem(dex.sky.wish);
  if (skyWish) {
    pushSkit(pokedexWishPool, "dexB5_1", `🍮 布丁狗：聽說你正期待著親眼看見${skyWish}呢！`, `🐾 帕恰狗：我們每天一起祈禱好天氣，願望一定很快就會實現～`, ["dex", "wish", "sky"]);
    if (uniN) {
      pushSkit(pokedexWishPool, "dexB5_2", `🦄 ${uniN}：✨ 我的星光角角感應到囉，你把${skyWish}放進心願裡了！`, `🐾 帕恰狗：有獨角獸的魔法加持，我們很快就能在夜空遇見它啦！`, ["dex", "wish", "sky", "pet"]);
    }
  }
  const lmWish = pickItem(dex.landmark.wish);
  if (lmWish) {
    pushSkit(pokedexWishPool, "dexB6_1", `🐾 帕恰狗：我偷偷瞄到你的旅行願望清單寫著${lmWish}耶！`, `🍮 布丁狗：好期待喔！我現在就開始收拾小背包，等著跟你一起出發！`, ["dex", "wish", "landmark"]);
    if (cinOk) {
      pushSkit(pokedexWishPool, "dexB6_2", `☁️ 大耳狗：想去${lmWish}玩嗎？我可以先飛到前面幫大家探路喔！`, `🍮 布丁狗：太棒了！一場最歡樂的小旅行就快要成真啦～`, ["dex", "wish", "landmark", "cin"]);
    }
  }

  // ── 模組 C2：倉鼠姊妹雙寵小劇場（4 組） ──
  if (mintN && pinkN) {
    pushSkit(synergyPool, "synC2_1", `🐹 ${mintN}：姐姐你看！我今天把薄荷色緞帶綁得超整齊喔！`, `🌸 ${pinkN}：哇～我們家${mintN}真棒，像一顆可愛的薄荷糖果呢！`, ["synergy", "sister"], `🐹 ${mintN}：嘿嘿，被姐姐誇獎好開心！`);
    pushSkit(synergyPool, "synC2_2", `🌸 ${pinkN}：${mintN}跑太快小心跌倒喔，來，姐姐幫你擦擦臉頰～`, `🐹 ${mintN}：Thank you 姐姐！有你在我身邊最有安全感了！`, ["synergy", "sister"]);
    pushSkit(synergyPool, "synC2_3", `🐹 ${mintN}：姐姐，我口袋裡的葵花籽分你一半，我們一起吃！`, `🌸 ${pinkN}：謝謝貼心的${mintN}，跟妹妹一起分享的點心最甜了～`, ["synergy", "sister"]);
    pushSkit(synergyPool, "synC2_4", `🌸 ${pinkN}：我們一起折一顆粉紅愛心星星送給小主人好不好？`, `🐹 ${mintN}：Good idea! 這樣小主人每天都會充滿好運氣！`, ["synergy", "sister"]);
  }

  // ── 模組 C3：4 組「3 寵連攜」專屬三人小劇場（8 組） ──
  if (dogN && mintN && chiN) {
    pushSkit(synergyPool, "synC3_1_1", `🐾 ${dogN}：我們三個毛茸茸的湊在一起，好像一盤軟綿綿的三色麻糬喔！`, `🐹 ${mintN}：那我就是清涼的薄荷口味，${chiN}是夢幻的紫薯口味！`, ["synergy", "tri1"], `💜 ${chiN}：咪嗚…軟乎乎地靠在一起，最暖和了～`);
    pushSkit(synergyPool, "synC3_1_2", `💜 ${chiN}：今天風涼涼的，大家快鑽進我的大尾巴下面躲風吧！`, `🐾 ${dogN}：哇～好舒服喔，簡直像五星級的毛絨帳篷，汪！`, ["synergy", "tri1"], `🐹 ${mintN}：Cozy! 我們就在這裡開一場秘密睡衣派對吧！`);
  }
  if (dogN && mintN && pinkN) {
    pushSkit(synergyPool, "synC3_2_1", `🐾 ${dogN}：剛出爐的餅乾香噴噴的，我要分給${mintN}跟${pinkN}姐姐一起吃！`, `🌸 ${pinkN}：${dogN}真體貼呢！不過你也要留最大塊的給自己喔～`, ["synergy", "tri2"], `🐹 ${mintN}：大家一人一口，餅乾變得超級美味！`);
    pushSkit(synergyPool, "synC3_2_2", `🐹 ${mintN}：我們來排隊玩開火車遊戲，姐姐當車頭，我當中間車廂！`, `🐾 ${dogN}：那我就當最有精神的車尾小衛兵，出發囉，汪汪！`, ["synergy", "tri2"], `🌸 ${pinkN}：列車要開往幸福小屋站囉，大家抓緊啦～`);
  }
  if (chiN && catN && duckN) {
    pushSkit(synergyPool, "synC3_3_1", `💜 ${chiN}：咪嗚…我泡好了香甜的薰衣草花茶，歡迎大家參加萌寵星光茶會～`, `🐱 ${catN}：哼、我剛好路過而已，順便帶了最愛的草莓蛋糕來配茶！`, ["synergy", "tri3"], `🐤 ${duckN}：呱呱！有蛋糕又有花茶，我來幫大家跳一段迎賓舞！`);
    pushSkit(synergyPool, "synC3_3_2", `🐤 ${duckN}：茶杯上的小星星倒影一閃一閃的好漂亮呱！`, `💜 ${chiN}：咪嗚…那是因為大家的心情都像星星一樣閃亮呀～`, ["synergy", "tri3"], `🐱 ${catN}：鈴鐺也跟著響起來了，這場茶會真是太完美啦！`);
  }
  if (chiN && catN && uniN) {
    pushSkit(synergyPool, "synC3_4_1", `🦄 ${uniN}：✨ 夜幕降臨了，幻夢星夜騎士團準備巡邏守護小屋囉！`, `🐱 ${catN}：我的鈴鐺雷達已經開啟，任何壞心情都別想靠近這裡！`, ["synergy", "tri4"], `💜 ${chiN}：咪嗚…我也會用暖暖的圍巾守護小主人的美夢。`);
    pushSkit(synergyPool, "synC3_4_2", `💜 ${chiN}：今晚的月光好溫柔，像替小屋蓋上一層銀色的薄紗。`, `🦄 ${uniN}：我用小角在空中畫了一道彩虹星塵，祝福大家晚安～`, ["synergy", "tri4"], `🐱 ${catN}：任務圓滿達成！我們就在星光下陪著小主人安心睡覺吧！`);
  }

  // ── 模組 D2 & D3：美食英文固定＆動態台詞（12 組，對齊 FOOD_ENGLISH_MENU） ──
  const modDFood = foodLit || foodWish || "台灣小吃";
  if (dogN) {
    pushSkit(petPool, "foodD2_1", `🐾 ${dogN}：你知道嗎？milk（牛奶）跟 apple（蘋果）都超健康的，汪！`, `🐾 帕恰狗：哇！${dogN}連英文單字都記得好清楚，真是厲害～`, ["pet", "foodEn"]);
    pushSkit(petPool, "foodD2_2", `🐾 ${dogN}：剛出爐的 bread（麵包）好香喔，我也好想嚐嚐${modDFood}的味道！`, `🐾 ${dogN}：等下次去散步，說不定會遇到香噴噴的美食攤位呢！`, ["pet", "foodEn"]);
    pushSkit(petPool, "foodD2_4", `🐾 ${dogN}：夏天最喜歡冰冰涼涼的 ice cream（冰淇淋）了，汪汪！`, `🍮 布丁狗：要是能跟${modDFood}一起分享，一定會變成雙倍快樂～`, ["pet", "foodEn"]);
    pushSkit(petPool, "foodD2_5", `🐾 ${dogN}：香酥脆脆的 cookie（餅乾）最棒了，配上一口${modDFood}剛剛好！`, `🍮 布丁狗：餅乾罐裡還留著幾塊呢，我們一起分著吃吧～`, ["pet", "foodEn"]);
    pushSkit(petPool, "foodD3_1", `🐾 ${dogN}：今天好想吃一份 ${fw.en}（${fw.zh}），配上一口${modDFood}一定超讚！`, `🍮 布丁狗：聽起來好幸福喔～甜滋滋的點心最能讓人放鬆了！`, ["pet", "foodEn"]);
    pushSkit(petPool, "foodD3_2", `🐾 ${dogN}：猜猜我現在最想吃 ${rf1.icon} ${rf1.en}（${rf1.zh}）！跟${modDFood}一起吃好不好？`, `🐾 帕恰狗：不管吃什麼，只要大家一起分享就最好吃啦！`, ["pet", "foodEn"]);
    if (mintN) {
      pushSkit(petPool, "foodD2_3", `🐾 ${dogN}：喝一口暖呼呼的 hot chocolate（熱可可）再吃${modDFood}，整個人都暖起來了～`, `🐹 ${mintN}：Yummy! 慢慢享受點心時間，一點都不急喔！`, ["pet", "foodEn"]);
      pushSkit(petPool, "foodD2_8", `🐹 ${mintN}：Yummy! 喝一口香濃的 milk tea（奶茶）配${modDFood}，超幸福的！`, `🐾 ${dogN}：茶香跟奶香混在一起好迷人，我也好想喝一口，汪！`, ["pet", "foodEn"]);
      pushSkit(petPool, "foodD2_10", `🐾 ${dogN}：剛烤好的 apple pie（蘋果派）暖呼呼的，聞起來跟${modDFood}一樣香！`, `🐹 ${mintN}：Yummy! 咬下去有甜甜的果香，慢慢吃最享受囉～`, ["pet", "foodEn"]);
    }
  }
  pushSkit(threeDogPool, "foodD2_6", `🍮 布丁狗：酸酸甜甜的 strawberry cake（草莓蛋糕）好夢幻，跟${modDFood}一樣迷人！`, `🐾 帕恰狗：上面的草莓看起來像小紅燈籠，我先偷看兩眼就好～`, ["dog", "foodEn"]);
  pushSkit(threeDogPool, "foodD2_7", `🐾 帕恰狗：滑嫩嫩的 pudding（焦糖布丁）搖一搖好可愛，吃過${modDFood}也一樣開心！`, `🍮 布丁狗：嘿嘿，焦糖醬甜甜的，吃完心情馬上變軟綿綿～`, ["dog", "foodEn"]);
  pushSkit(threeDogPool, "foodD2_9", `🐾 帕恰狗：黃澄澄的 banana（香蕉）甜滋滋的，跟${modDFood}一起當點心超讚！`, `🍮 布丁狗：剝開香蕉皮就像拆小禮物一樣，每次都好期待呢～`, ["dog", "foodEn"]);

  // ── 模組 E：小屋童趣延伸彩蛋（9 組） ──
  const anyLitItem = pickItem(dex.allLit) || "小屋裡的星星抱枕";
  pushSkit(threeDogPool, "whimE1_1", `🐾 帕恰狗：看！我把抱枕疊成一座大城堡，連小巨人都能住進來！`, `🍮 布丁狗：那我就在沙發山丘上當守護城堡的焦糖小衛兵～`, ["whim"], `🐾 帕恰狗：歡迎來到軟綿綿大王國，今天免門票入場喔！`);
  pushSkit(threeDogPool, "whimE2_1", `🍮 布丁狗：我偷偷覺得${anyLitItem}看起來像一塊會發光的魔法小點心！`, `🐾 帕恰狗：哈哈，布丁狗看什麼都像好吃的，不過這個聯想好可愛！`, ["whim"]);
  pushSkit(threeDogPool, "whimE2_2", `🐾 帕恰狗：下雨的時候，我都在想是不是天空在幫屋頂洗澡呀？`, `🍮 布丁狗：洗得乾乾淨淨的，等雨停時屋頂就會亮晶晶囉～`, ["whim"], `🐾 帕恰狗：連雨滴聽起來都像在輕輕拍手呢！`);
  pushSkit(threeDogPool, "whimE3_1", `🍮 布丁狗：如果今天能變出一個超怪的新口味點心，你會加什麼？`, `🐾 帕恰狗：我想加彩虹棉花糖！不管加什麼，開心最重要啦～`, ["whim"]);

  // ── v6.32.0 模組 F：神話寶物「先好奇」小屋悄悄話（僅在該科已有初步探索且尚未解鎖神話時加入） ──
  if (typeof MYTHIC_UNLOCK_SPECS !== "undefined" && typeof getMythicUnlockProgress === "function") {
    const mythicWhispers = {
      t121: [
        `🍮 布丁狗：欸～我剛剛整理故事書的時候，看到書頁縫縫裡閃過一道暖暖的金光，好像是一支會發光的神筆耶！`,
        `🐾 帕恰狗：聽說把國語字詞和多音字越讀越熟，藏在書頁裡的「星語神筆」就會慢慢醒過來喔！`
      ],
      t122: [
        `🐾 帕恰狗：我今天數星星的時候，發現星光排成一把亮晶晶的彩虹量尺形狀耶！`,
        `🍮 布丁狗：聽說只要在數學冒險裡穩穩連對、一步步解開謎題，傳說中的「星算神尺」就會亮起來喔！`
      ],
      t123: [
        `🍮 布丁狗：剛剛窗外吹進一陣帶著花草和星光味道的風，小屋角落好像閃過一面翡翠小鏡子的微光～`,
        `🐾 帕恰狗：小夥伴們都在猜，是不是「星森神鏡」正在找愛觀察自然、又常陪小跟班散步吃點心的冒險家呢？`
      ],
      t124: [
        `🐾 帕恰狗：我在台灣地圖旁邊，好像看到一盞暖洋洋的彩虹小燈影子一閃而過！`,
        `🍮 布丁狗：聽說把家鄉故事放進心裡、細心通關和重溫學習，社會科的「星光同心燈」就會慢慢亮起來喔！`
      ],
      t125: [
        `🍮 布丁狗：剛剛空中飄過一片像晨光一樣亮晶晶的小羽毛，還跟著英文歌聲在跳舞耶！`,
        `🐾 帕恰狗：聽說多開口練英文、善用小精靈提示一起答題，那片「晨光精靈羽」就會飛來找我們喔！`
      ]
    };
    MYTHIC_UNLOCK_SPECS.forEach(spec => {
      const mp = getMythicUnlockProgress(spec.id);
      const lines = mythicWhispers[spec.id];
      if (mp && mp.whisperReady && !mp.owned && lines) {
        pushSkit(threeDogPool, `mythicW_${spec.id}`, lines[0], lines[1], ["mythic", "whim"]);
      }
    });
  }
  if (dogN) {
    pushSkit(petPool, "whimE1_2", `🐾 ${dogN}：汪！如果餅乾變得比我的頭還大，一口咬下去會怎樣呀？`, `🍮 布丁狗：那我們就得抱著餅乾滾回家啦，畫面一定超好笑！`, ["whim", "pet"], `🐾 ${dogN}：光用想的我就先流口水了，咕嚕～`);
  }
  if (mintN) {
    pushSkit(petPool, "whimE1_3", `🐹 ${mintN}：今天換我當點心店小老闆，大家想點什麼口味呀？`, `🐾 帕恰狗：我要一份「跳跳糖雲朵」配「笑嘻嘻果汁」，謝謝老闆！`, ["whim", "pet"], `🐹 ${mintN}：Coming right up! 馬上幫你現做，請慢用喔～`);
  }
  if (uniN) {
    pushSkit(petPool, "whimE2_3", `🦄 ${uniN}：✨ 今晚的星星好像在排隊跟我們眨眼睛，晚安喔～`, `🍮 布丁狗：星星也想跟小主人說一聲，今天真的好棒呢！`, ["whim", "pet"]);
  }
  if (duckN) {
    pushSkit(petPool, "whimE3_2", `🐤 ${duckN}：呱呱！如果今天我們去散步，你最想先跟誰打招呼？`, `🐾 帕恰狗：先跟風打招呼，再跟路邊的小花說哈囉，呱！`, ["whim", "pet"]);
  }
  if (catN) {
    pushSkit(petPool, "whimE3_3", `🐱 ${catN}：哼、要是今天能當一分鐘魔法師，你會變出什麼？`, `🍮 布丁狗：我會變出好多軟綿綿靠墊，讓大家隨時都能抱抱～`, ["whim", "pet"]);
  }

  // 6) v6.29.4 四桶分層權重抽池（圖鑑連動 28% / 連攜彩蛋 16% / 寵物與美食英文 22% / 三狗日常 34%，空桶自動順延）
  const recent = window._recentCottageSkitIds || [];
  const pickFrom = (arr) => {
    const fresh = arr.filter(x => !recent.includes(x.id));
    const src = fresh.length ? fresh : arr;
    return src[Math.floor(Math.random() * src.length)];
  };
  const hasDexBucket = pokedexLitPool.length > 0 || pokedexWishPool.length > 0;
  const buckets = [];
  if (hasDexBucket) buckets.push({ key: "dex", w: 28 });
  if (synergyPool.length > 0) buckets.push({ key: "synergy", w: 16 });
  if (petPool.length > 0) buckets.push({ key: "pet", w: 22 });
  if (threeDogPool.length > 0) buckets.push({ key: "dog", w: 34 });

  let chosen = null;
  if (buckets.length > 0) {
    const totalW = buckets.reduce((a, b) => a + b.w, 0);
    let roll = Math.random() * totalW;
    let pickedKey = buckets[buckets.length - 1].key;
    for (const b of buckets) {
      roll -= b.w;
      if (roll <= 0) { pickedKey = b.key; break; }
    }
    if (pickedKey === "dex") {
      if (pokedexLitPool.length > 0 && pokedexWishPool.length > 0) {
        chosen = Math.random() < 0.60 ? pickFrom(pokedexLitPool) : pickFrom(pokedexWishPool);
      } else {
        chosen = pickFrom(pokedexLitPool.length > 0 ? pokedexLitPool : pokedexWishPool);
      }
    } else if (pickedKey === "synergy") {
      chosen = pickFrom(synergyPool);
    } else if (pickedKey === "pet") {
      chosen = pickFrom(petPool);
    } else {
      chosen = pickFrom(threeDogPool);
    }
  }
  if (chosen) {
    recent.push(chosen.id);
    if (recent.length > 25) recent.shift();
    window._recentCottageSkitIds = recent;
  }
  return chosen;
}

function triggerRandomCottageSkit() {
  ensureCottagePokedexLoaded();
  if (window._cottageCompanionQuizActive) return;
  const bub = document.getElementById("cottage-pet-bubble");
  if (!bub || !bub.classList.contains("hidden") || cottagePolaroidMode) return;
  // 尊重孩子專注與心流：若剛拖曳或手動點寵物 < 12 秒，先退讓不搶戲
  if (window._cottageLastUserInteractAt && (Date.now() - window._cottageLastUserInteractAt) < 12000) return;

  const activeIds = (state.activeMiniPets || []).slice(0, getMaxActiveMiniPets());
  const petById = {};
  activeIds.forEach(id => {
    const p = MINI_PETS.find(x => x.id === id);
    if (p) petById[id] = { p, name: getMiniPetDisplayName(p) };
  });
  const fw = getTodayFoodWord();
  const rf1 = getRandomFoodWord();
  const rf2 = getRandomFoodWord();
  const ctx = getCottageMoodContext();

  const aiC = state.dailyAiCache;
  if (!ctx.isLowMood && aiC && aiC.date === getTodayStr() && Array.isArray(aiC.skits) && aiC.skits.length > 0 && Math.random() < 0.25) {
    const pickAi = aiC.skits[Math.floor(Math.random() * aiC.skits.length)];
    if (pickAi && pickAi.l1) {
      const escAi = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || ""));
      runCottageBubbleRelay(escAi(pickAi.l1), pickAi.l2 ? escAi(pickAi.l2) : null);
      return;
    }
  }

  const chosen = build260CottageSkits(ctx, petById, fw, rf1, rf2);
  if (chosen) runCottageBubbleRelay(chosen.l1, chosen.l2, chosen.l3 || null);
}

function spawnFloatingCottageFx(targetEl, svgKey, extraCls = "") {
  const stg = document.getElementById("cottage-stage");
  if (!stg || !targetEl || !SANRIO_STICKER_SVGS[svgKey]) return;
  const sRect = stg.getBoundingClientRect();
  const tRect = targetEl.getBoundingClientRect();
  const fx = document.createElement("span");
  fx.className = extraCls || "cottage-gentle-fx";
  fx.innerHTML = SANRIO_STICKER_SVGS[svgKey];
  fx.style.left = Math.round(tRect.left - sRect.left + tRect.width * 0.5) + "px";
  fx.style.top = Math.round(tRect.top - sRect.top + 6) + "px";
  if (!extraCls) {
    fx.style.setProperty("--sx", ((Math.random() - 0.5) * 22).toFixed(0) + "px");
  }
  stg.appendChild(fx);
  addCottageTimer(() => { if (fx.parentNode) fx.remove(); }, extraCls ? 4500 : 2550);
}

function startCottageWalk(leadDelay = 700, partnerDelay = 2100, thirdDelay = 1400) {
  ensureCottagePokedexLoaded();
  stopCottageWalk();
  cottageWalkActive = true;
  const idMap = { lead: "cottage-pet-lead", partner: "cottage-pet-partner", third: "cottage-pet-third" };
  const lastAction = {};

  const scheduleStep = (key, delayMs) => {
    addCottageTimer(() => {
      if (!cottageWalkActive) return;
      const now = Date.now();
      if (now < cottagePartyUntil) {
        scheduleStep(key, (cottagePartyUntil - now) + 450 + Math.random() * 900);
        return;
      }
      const el = document.getElementById(idMap[key]);
      if (!el) return;

      const cur = cottagePos[key] || { left: 40, bottom: 12, face: 1 };
      const otherKeys = Object.keys(idMap).filter(k => k !== key && document.getElementById(idMap[k]));
      const stepRange = 15 + Math.random() * 17;
      const goRight = cur.left < 20 ? true : (cur.left > 64 ? false : Math.random() < 0.5);
      let nextX = cur.left + (goRight ? stepRange : -stepRange);
      nextX = Math.max(8, Math.min(76, Math.round(nextX * 10) / 10));
      for (const ok of otherKeys) {
        const ox = (cottagePos[ok] && cottagePos[ok].left) || 40;
        if (Math.abs(nextX - ox) < 12) {
          nextX = ox > 44 ? Math.max(8, ox - 16) : Math.min(76, ox + 16);
        }
      }
      const nextY = Math.max(5, Math.min(22, Math.round((5 + Math.random() * 15) * 10) / 10));
      const dir = nextX >= cur.left ? 1 : -1;
      const inner = el.querySelector(".pet-inner");
      const heroType = cottageRoleHeroes[key] || "purin";

      el.dataset.eggState = "";
      if (inner) inner.classList.remove("cottage-nap", "cottage-spin-flip", "cottage-party-dance", "cottage-flying");

      const doFly = (heroType === "cinnamon") && !cottageLastFlew[key] && Math.random() < 0.38;
      cottageLastFlew[key] = doFly;
      if (doFly) {
        const flyAlt = Math.round((36 + Math.random() * 8) * 10) / 10;
        const glideSec = Math.max(2.6, Math.min(4.0, Math.abs(nextX - cur.left) / 7.2));
        const glideMs = Math.round(glideSec * 1000);
        spawnFloatingCottageFx(el, "cloudBlush");
        cottagePos[key] = { left: cur.left, bottom: flyAlt, face: dir };
        el.style.transition = "bottom 0.9s ease-out";
        el.style.bottom = flyAlt + "%";
        el.style.zIndex = 46;
        if (inner) {
          inner.classList.remove("cottage-waddling");
          inner.style.transform = `scaleX(${dir})`;
          inner.classList.add("cottage-flying");
        }
        addCottageTimer(() => {
          if (!cottageWalkActive) return;
          cottagePos[key] = { left: nextX, bottom: flyAlt, face: dir };
          el.style.transition = `left ${glideSec.toFixed(2)}s ease-in-out`;
          el.style.left = nextX + "%";
          if (Math.random() < 0.7) spawnFloatingCottageFx(el, "heartSky");
        }, 920);
        addCottageTimer(() => {
          if (!cottageWalkActive) return;
          cottagePos[key] = { left: nextX, bottom: nextY, face: dir };
          el.style.transition = "bottom 0.9s ease-in-out";
          el.style.bottom = nextY + "%";
          el.style.zIndex = calcDepthZ(nextY);
        }, 920 + glideMs);
        addCottageTimer(() => {
          if (!cottageWalkActive) return;
          if (inner) {
            inner.classList.remove("cottage-flying");
            if (Date.now() < cottagePartyUntil) inner.classList.add("cottage-party-dance");
          }
          scheduleStep(key, 1900 + Math.random() * 2000);
        }, 1880 + glideMs);
        return;
      }

      if (heroType === "purin" && lastAction[key] !== "nap" && Math.random() < 0.16) {
        lastAction[key] = "nap";
        el.dataset.eggState = "napping";
        if (inner) {
          inner.classList.remove("cottage-waddling");
          inner.classList.add("cottage-nap");
        }
        spawnFloatingCottageFx(el, "dreamPudding", "cottage-dream-bubble");
        addCottageTimer(() => { if (cottageWalkActive && el.dataset.eggState === "napping") spawnFloatingCottageFx(el, "sleepZ"); }, 1600);
        addCottageTimer(() => { if (cottageWalkActive && el.dataset.eggState === "napping") spawnFloatingCottageFx(el, "sleepZ"); }, 3900);
        addCottageTimer(() => { if (cottageWalkActive && el.dataset.eggState === "napping") spawnFloatingCottageFx(el, "dreamPudding", "cottage-dream-bubble"); }, 4600);
        addCottageTimer(() => {
          if (!cottageWalkActive) return;
          el.dataset.eggState = "";
          if (inner) inner.classList.remove("cottage-nap");
          scheduleStep(key, 1200 + Math.random() * 1400);
        }, 7500);
        return;
      }

      if (heroType === "pochacco" && lastAction[key] !== "flip" && Math.random() < 0.32) {
        lastAction[key] = "flip";
        if (Math.random() < 0.55) {
          el.dataset.eggState = "flipped";
          if (inner) {
            inner.classList.remove("cottage-waddling");
            inner.classList.add("cottage-spin-flip");
          }
          addCottageTimer(() => {
            if (!cottageWalkActive) return;
            spawnFloatingCottageFx(el, "noteSky");
            spawnFloatingCottageFx(el, "starGold");
            if (inner) inner.classList.remove("cottage-spin-flip");
            scheduleStep(key, 1500 + Math.random() * 1600);
          }, 1050);
          return;
        } else {
          spawnFloatingCottageFx(el, "puffCream");
          cottagePos[key] = { left: nextX, bottom: nextY, face: dir };
          el.style.transition = "left 0.9s cubic-bezier(0.25, 0.85, 0.35, 1), bottom 0.9s ease-out";
          el.style.left = nextX + "%";
          el.style.bottom = nextY + "%";
          el.style.zIndex = calcDepthZ(nextY);
          if (inner) {
            inner.style.transform = `scaleX(${dir})`;
            inner.classList.add("cottage-waddling");
          }
          addCottageTimer(() => {
            if (!cottageWalkActive) return;
            if (inner) inner.classList.remove("cottage-waddling");
            scheduleStep(key, 1500 + Math.random() * 1800);
          }, 950);
          return;
        }
      }

      lastAction[key] = "walk";
      const dist = Math.hypot(nextX - cur.left, (nextY - cur.bottom) * 1.4);
      const durSec = Math.max(1.8, Math.min(3.5, dist / 9.2));
      cottagePos[key] = { left: nextX, bottom: nextY, face: dir };
      el.style.transition = `left ${durSec.toFixed(2)}s ease-in-out, bottom ${durSec.toFixed(2)}s ease-in-out`;
      el.style.left = nextX + "%";
      el.style.bottom = nextY + "%";
      el.style.zIndex = calcDepthZ(nextY);

      if (inner) {
        inner.style.transform = `scaleX(${dir})`;
        inner.classList.remove("cottage-waddling");
        void inner.offsetWidth;
        inner.classList.add("cottage-waddling");
      }

      addCottageTimer(() => {
        if (!cottageWalkActive) return;
        if (inner) {
          inner.classList.remove("cottage-waddling");
          if (Date.now() < cottagePartyUntil && !inner.classList.contains("cottage-flying")) {
            inner.classList.add("cottage-party-dance");
          }
        }
        for (const ok of otherKeys) {
          const ox = (cottagePos[ok] && cottagePos[ok].left) || 99;
          if (Math.abs(nextX - ox) < 19 && Math.random() < 0.45) {
            spawnFloatingCottageFx(el, "heartPink");
            break;
          }
        }
        scheduleStep(key, 1600 + Math.random() * 2400);
      }, Math.round(durSec * 1000) + 80);
    }, delayMs);
  };

  scheduleStep("lead", leadDelay);
  scheduleStep("partner", partnerDelay);
  if (document.getElementById("cottage-pet-third")) scheduleStep("third", thirdDelay);

  const scheduleSkitLoop = (isFirst = false) => {
    const idleMs = Date.now() - (window._cottageLastUserInteractAt || Date.now());
    const nextMs = isFirst ? 8000 : (idleMs > 120000 ? (36000 + Math.random() * 6000) : (24000 + Math.random() * 4000));
    addCottageTimer(() => {
      if (!cottageWalkActive) return;
      triggerRandomCottageSkit();
      scheduleSkitLoop(false);
    }, nextMs);
  };
  scheduleSkitLoop(true);

  const schedulePartyLoop = () => {
    addCottageTimer(() => {
      if (!cottageWalkActive) return;
      const partyDur = 7500;
      cottagePartyUntil = Date.now() + partyDur;
      const els = Object.values(idMap).map(id => document.getElementById(id)).filter(Boolean);
      const triggerPartyWave = (waveIdx) => {
        if (!cottageWalkActive || Date.now() >= cottagePartyUntil) return;
        els.forEach((hEl, i) => {
          const inn = hEl.querySelector(".pet-inner");
          if (inn && !inn.classList.contains("cottage-flying")) {
            inn.classList.remove("cottage-nap", "cottage-spin-flip", "cottage-waddling");
            hEl.dataset.eggState = "";
            inn.classList.add("cottage-party-dance");
            spawnFloatingCottageFx(hEl, (i + waveIdx) % 2 === 0 ? "notePink" : "noteSky");
          }
        });
      };
      triggerPartyWave(0);
      addCottageTimer(() => triggerPartyWave(1), 2400);
      addCottageTimer(() => triggerPartyWave(2), 4800);
      addCottageTimer(() => {
        cottagePartyUntil = 0;
        els.forEach(hEl => {
          const inn = hEl.querySelector(".pet-inner");
          if (inn) inn.classList.remove("cottage-party-dance");
        });
      }, partyDur);
      schedulePartyLoop();
    }, 36000);
  };
  schedulePartyLoop();

  const scheduleMiniPetLoop = () => {
    addCottageTimer(() => {
      if (!cottageWalkActive) return;
      const mEls = Array.from(document.querySelectorAll(".cottage-minipet"));
      mEls.forEach((mEl, idx) => {
        if (!cottageWalkActive) return;
        const curL = parseFloat(mEl.style.left) || (20 + idx * 24);
        const curB = parseFloat(mEl.style.bottom) || 5;
        const goRight = curL < 16 ? true : (curL > 74 ? false : Math.random() < 0.5);
        const step = 8 + Math.random() * 6;
        const nextL = Math.max(6, Math.min(84, Math.round((curL + (goRight ? step : -step)) * 10) / 10));
        const nextB = Math.max(2, Math.min(11, Math.round((2 + Math.random() * 9) * 10) / 10));
        const dir = nextL >= curL ? 1 : -1;
        mEl.style.transition = "left 1.4s ease-in-out, bottom 1.4s ease-in-out";
        mEl.style.left = nextL + "%";
        mEl.style.bottom = nextB + "%";
        mEl.style.zIndex = calcDepthZ(nextB);
        const mImg = mEl.querySelector("img");
        if (mImg) mImg.style.transform = `scaleX(${dir})`;

        addCottageTimer(() => {
          if (!cottageWalkActive) return;
          const nearKey = ["lead", "partner", "third"].find(k => {
            const dEl = document.getElementById(idMap[k]);
            return dEl && cottagePos[k] && Math.abs(nextL - cottagePos[k].left) < 14;
          });
          if (nearKey && Math.random() < 0.65) {
            const dEl = document.getElementById(idMap[nearKey]);
            const pid = mEl.getAttribute("data-minipet-id");
            const pObj = MINI_PETS.find(x => x.id === pid);
            const pNm = pObj ? getMiniPetDisplayName(pObj) : "小夥伴";
            const hType = cottageRoleHeroes[nearKey] || "purin";
            const hNm = hType === "cinnamon" ? ((typeof resolveHeroStoryText === "function") ? resolveHeroStoryText("{{CIN_ZH}}") : "雲朵好友") : (hType === "pochacco" ? "帕恰狗" : "布丁狗");
            spawnFloatingCottageFx(mEl, "heartPink");
            if (dEl) {
              spawnFloatingCottageFx(dEl, "noteSky");
              dEl.classList.remove("cottage-boing");
              void dEl.offsetWidth;
              dEl.classList.add("cottage-boing");
            }
            const bub = document.getElementById("cottage-pet-bubble");
            if (bub && bub.classList.contains("hidden") && !cottagePolaroidMode && !window._cottageCompanionQuizActive && (!window._cottageLastUserInteractAt || (Date.now() - window._cottageLastUserInteractAt) > 6000)) {
              const greetLines = [
                pid === "pet_hood_dog"
                  ? `${pObj ? pObj.icon : "🐾"} ${pNm}：${hNm}，剛才我也有幫忙加油喔！`
                  : `${pObj ? pObj.icon : "🐾"} ${pNm}：${hNm}老大！剛才我也有幫忙加油喔！`,
                `${pObj ? pObj.icon : "🐾"} ${pNm}開心地跑來跟${hNm}磨蹭打招呼～`,
                `${pObj ? pObj.icon : "🐾"} ${pNm}：${hNm}！待會一起吃點心好不好？`
              ];
              showCottageBubble(greetLines[Math.floor(Math.random() * greetLines.length)]);
            }
          }
        }, 1450);
      });
      scheduleMiniPetLoop();
    }, 7500 + Math.random() * 4500);
  };
  scheduleMiniPetLoop();
}

let shopTab = "furniture";


// ====== v6.15.0: 溫柔「秘密小天地」2 步首次引導（點選式語音、不自動播放、不鎖死跳過） ======
window.openCottageWelcomeInvite = function(isReplay = false) {
  if (!isReplay) {
    if (state.cottageOnboarded) return;
    if (Array.isArray(state.clearedStages) && state.clearedStages.length > 0) return;
    const ov = document.getElementById("modal-overlay");
    if (ov && !ov.classList.contains("hidden")) return;
  }
  const inviteLine = "嗨～出發冒險前，要不要先來看看為你準備好的秘密小天地？";
  const markSeen = () => {
    if (!state.cottageOnboarded) {
      state.cottageOnboarded = true;
      saveState();
    }
  };
  showModal("🏠 秘密小天地邀請函", `
    <div class="text-center space-y-3.5 py-1">
      <div class="flex items-end justify-center gap-3 pt-1">
        <div class="w-20 h-20 rounded-full bg-amber-50 border-2 border-amber-300 shadow-sm overflow-hidden flex items-center justify-center p-1">
          <img referrerpolicy="no-referrer" src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-contain" />
        </div>
        <div class="w-20 h-20 rounded-full bg-sky-50 border-2 border-sky-300 shadow-sm overflow-hidden flex items-center justify-center p-1">
          <img referrerpolicy="no-referrer" src="${ASSETS.avatarPochacco}" alt="帕恰狗" class="w-full h-full object-contain" />
        </div>
      </div>
      <div class="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 via-pink-50 to-sky-50 border-2 border-pink-200 space-y-2.5">
        <p class="text-sm sm:text-base font-black text-stone-800 leading-relaxed">「嗨～出發冒險前，<br />要不要先來看看為你準備好的秘密小天地？」</p>
        <button id="btn-onboard-speak" type="button" class="sanrio-btn inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-900 text-xs sm:text-sm font-black shadow-xs">
          ${renderWatercolorTextHtml("🔊 聽布丁狗唸給我聽", "w-4 h-4 inline-block object-contain shrink-0")}
        </button>
      </div>
      <div class="space-y-2 pt-0.5">
        <button id="btn-onboard-enter-cottage" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] hover:from-[#F6C4D8] hover:to-[#F2B1CB] text-[#6E1F3F] border-2 border-[#DF8EAA] font-black text-sm sm:text-base shadow-md inline-flex items-center justify-center gap-1.5">
          ${renderWatercolorTextHtml("🏠 推開門看看小天地", "w-5 h-5 inline-block object-contain shrink-0")}
        </button>
        <button id="btn-onboard-go-map" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-white hover:bg-stone-50 border-2 border-stone-200 text-stone-700 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5">
          ${renderWatercolorTextHtml("🗺️ 我想直接看地圖", "w-4 h-4 inline-block object-contain shrink-0")}
        </button>
      </div>
    </div>
  `, false, {
    closeLabel: "先看地圖",
    onClose: () => { markSeen(); }
  });

  const spkBtn = document.getElementById("btn-onboard-speak");
  if (spkBtn) {
    spkBtn.addEventListener("click", () => {
      SFX.click();
      if (typeof speakText === "function") speakText(inviteLine);
    });
  }
  const enterBtn = document.getElementById("btn-onboard-enter-cottage");
  if (enterBtn) {
    enterBtn.addEventListener("click", () => {
      SFX.click();
      markSeen();
      window._cottageOnboardWelcomePending = true;
      closeModal(true);
      openShopAndCottageModal();
    });
  }
  const mapBtn = document.getElementById("btn-onboard-go-map");
  if (mapBtn) {
    mapBtn.addEventListener("click", () => {
      SFX.click();
      markSeen();
      closeModal(true);
    });
  }
};


// v6.20.1: 特別下午茶館（依角色分頁＋獨立拍立得手帳鑑賞＋減壓星光轉換）
let _teaActiveTab = "purin";

function openAfternoonTeaModal(fromCottage = true, selectedTeaId = "", activeTab = "") {
  if (!state) return;
  if (typeof ensureDaily === "function") ensureDaily();
  if (!Array.isArray(state.afternoonTeaCollected)) state.afternoonTeaCollected = [];
  const todayS = (typeof getTodayStr === "function") ? getTodayStr() : "";
  if (!state.starSinkDaily || state.starSinkDaily.date !== todayS) {
    state.starSinkDaily = { date: todayS, bondCount: 0, eggCount: 0 };
  }

  const allTeas = (typeof AFTERNOON_TEA_PACK !== "undefined" && Array.isArray(AFTERNOON_TEA_PACK)) ? AFTERNOON_TEA_PACK : [];
  const hasCinn = !!state.cinnamonUnlocked;
  const visibleTeas = allTeas.filter(t => t && (t.hero !== "cinnamon" || hasCinn));
  const collectedSet = new Set(state.afternoonTeaCollected);
  if (activeTab) _teaActiveTab = activeTab;
  if (_teaActiveTab === "cinnamon" && !hasCinn) _teaActiveTab = "purin";
  if (!["purin", "pochacco", "cinnamon", "sink"].includes(_teaActiveTab)) _teaActiveTab = "purin";

  const heroArtMap = {
    purin: "./assets/purin.webp",
    pochacco: "./assets/pochacco.webp",
    cinnamon: "./assets/cinnamon.webp"
  };
  const heroNameMap = {
    purin: "布丁狗",
    pochacco: "帕恰狗",
    cinnamon: "大耳狗"
  };
  const stampMetaMap = {
    purin: { icon: "🍮", txt: "認證", cls: "border-amber-400/75 text-amber-700/80 bg-amber-50/60" },
    pochacco: { icon: "🐾", txt: "蓋章", cls: "border-sky-400/75 text-sky-700/80 bg-sky-50/60" },
    cinnamon: { icon: "☁️", txt: "認證", cls: "border-indigo-400/75 text-indigo-700/80 bg-indigo-50/60" }
  };
  const tabThemeMap = {
    purin: { card: "border-amber-200 bg-[#FFFDF7]", active: "bg-[#FDECC8] text-[#6E3B09] border-[#E0B06A]" },
    pochacco: { card: "border-sky-200 bg-[#FFFDF7]", active: "bg-[#E2F3FA] text-[#1A5563] border-[#96CBE0]" },
    cinnamon: { card: "border-indigo-200 bg-[#FFFDF7]", active: "bg-[#EAE7FB] text-[#3B3078] border-[#B4ACE2]" }
  };

  const activeTea = selectedTeaId ? visibleTeas.find(t => t.id === selectedTeaId) : null;
  let modalBodyHtml = "";

  if (activeTea) {
    const teaIdx = visibleTeas.findIndex(t => t.id === activeTea.id) + 1;
    const noStr = "No." + String(Math.max(1, teaIdx)).padStart(2, "0");
    const stMeta = stampMetaMap[activeTea.hero] || stampMetaMap.purin;
    modalBodyHtml = `
      <div class="space-y-3 py-1">
        <div class="relative mx-auto max-w-md pt-3">
          <!-- Washi Tape -->
          <div class="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 -rotate-2 z-20 w-24 h-5 rounded-sm border border-pink-200/80 shadow-2xs" style="background:repeating-linear-gradient(45deg, rgba(251,207,232,0.78), rgba(251,207,232,0.78) 6px, rgba(254,243,199,0.78) 6px, rgba(254,243,199,0.78) 12px);"></div>
          <!-- Storybook Polaroid Frame -->
          <div class="relative -rotate-[0.6deg] bg-white p-3 pb-4 rounded-2xl border-2 border-stone-200/90 shadow-md space-y-2.5">
            <div class="relative aspect-[4/3] rounded-xl border border-amber-200/90 overflow-hidden bg-amber-50 select-none">
              <img src="./assets/tea_room_bg.webp?v=6.21.1" alt="午後窗邊茶室" class="absolute inset-0 w-full h-full object-cover" />
              <img src="${heroArtMap[activeTea.hero] || heroArtMap.purin}" alt="${escapeHtmlSafe(heroNameMap[activeTea.hero] || "")}" class="absolute z-10 left-[37%] bottom-[22%] w-[31%] h-[42%] object-contain drop-shadow-sm" />
              <img src="./assets/tea_table_fg.webp?v=6.21.1" alt="" class="pointer-events-none absolute inset-0 z-20 w-full h-full object-cover" />
              ${activeTea.img
                ? `<img src="${activeTea.img}" alt="${escapeHtmlSafe(activeTea.teaName)}" class="pointer-events-none absolute z-30 left-[55.5%] top-[71.5%] -translate-x-1/2 -translate-y-1/2 w-[23%] aspect-square object-contain" style="filter:drop-shadow(0 4px 5px rgba(120,70,40,0.30));" />`
                : `<div class="pointer-events-none absolute z-30 left-[55.5%] top-[73.5%] -translate-x-1/2 -translate-y-1/2 text-3xl sm:text-4xl leading-none" style="filter:drop-shadow(0 3px 3px rgba(120,70,40,0.28));">${activeTea.teaIcon}</div>`
              }
            </div>
            <!-- Wide Bottom White Signature Area -->
            <div class="relative pt-1 px-1 flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="text-xs font-black text-stone-400 tracking-wider">${noStr}・${escapeHtmlSafe(activeTea.teaName)}</div>
                <div class="text-xs sm:text-sm font-black text-pink-700 leading-snug">📷 ${escapeHtmlSafe(activeTea.polaroidCaption || "")}</div>
              </div>
              <div class="shrink-0 rotate-12 w-12 h-12 rounded-full border-2 border-double ${stMeta.cls} flex flex-col items-center justify-center leading-none shadow-2xs select-none">
                <span class="text-sm">${stMeta.icon}</span>
                <span class="text-[10px] font-black mt-0.5">${stMeta.txt}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Storybook Cream Note Area -->
        <div class="p-3.5 rounded-2xl bg-amber-50/75 border border-amber-200 border-l-4 border-l-pink-400 space-y-2.5">
          <p class="text-xs sm:text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(activeTea.story || "")}</p>
          <div class="p-2.5 rounded-xl bg-white/90 border border-dashed border-pink-300 text-xs font-black text-pink-800 leading-relaxed">
            💌 ${escapeHtmlSafe(heroNameMap[activeTea.hero] || "")}的小紙條：${escapeHtmlSafe(activeTea.thankNote || "")}
          </div>
        </div>

        <button id="btn-tea-close-story" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] text-xs sm:text-sm font-black shadow-2xs">
          ← 回到下午茶菜單
        </button>
      </div>
    `;
  } else {
    const purinCnt = visibleTeas.filter(t => t.hero === "purin" && collectedSet.has(t.id)).length;
    const pochCnt = visibleTeas.filter(t => t.hero === "pochacco" && collectedSet.has(t.id)).length;
    const cinnCnt = visibleTeas.filter(t => t.hero === "cinnamon" && collectedSet.has(t.id)).length;

    const avP = (typeof ASSETS !== "undefined" && ASSETS.avatarPurin) ? ASSETS.avatarPurin : "./assets/avatar_purin.webp";
    const avPo = (typeof ASSETS !== "undefined" && ASSETS.avatarPochacco) ? ASSETS.avatarPochacco : "./assets/avatar_pochacco.webp";
    const avC = (typeof ASSETS !== "undefined" && ASSETS.avatarCinnamon) ? ASSETS.avatarCinnamon : "./assets/avatar_cinnamon.webp";
    const tabDefs = [
      { id: "purin", avatar: avP, label: `布丁狗 ${purinCnt}/6` },
      { id: "pochacco", avatar: avPo, label: `帕恰狗 ${pochCnt}/6` }
    ];
    if (hasCinn) tabDefs.push({ id: "cinnamon", avatar: avC, label: `大耳狗 ${cinnCnt}/6` });
    tabDefs.push({ id: "sink", avatar: "", label: `${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("✨", "w-4 h-4 inline-block object-contain mr-0.5") : "✨ "}星光轉換` });

    const tabsHtml = tabDefs.map(tb => {
      const isAct = _teaActiveTab === tb.id;
      const actCls = (tabThemeMap[tb.id] && tabThemeMap[tb.id].active) || "bg-[#FCE1EC] text-[#7D2B4C] border-[#E09BB5]";
      const avHtml = tb.avatar ? `<img src="${tb.avatar}" alt="" class="w-5 h-5 rounded-full object-cover border border-white shadow-2xs shrink-0" />` : "";
      return `<button type="button" data-tea-tab="${tb.id}" class="tea-tab-btn py-2 px-1.5 rounded-xl text-xs font-black border-2 transition-all whitespace-nowrap flex items-center justify-center gap-1 ${isAct ? actCls + " shadow-2xs" : "bg-white text-stone-700 border-[#EAD4DF] hover:bg-pink-50/60"}">${avHtml}<span class="truncate">${tb.label}</span></button>`;
    }).join("");

    let tabContentHtml = "";
    if (_teaActiveTab === "sink") {
      const sinkBondLeft = Math.max(0, 3 - (state.starSinkDaily.bondCount || 0));
      const sinkEggLeft = Math.max(0, 2 - (state.starSinkDaily.eggCount || 0));
      tabContentHtml = `
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2 px-1">
            <span class="text-xs font-bold text-stone-600">多餘星星的溫柔去處（每日定量，保持冒險節奏）</span>
            <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black shrink-0 inline-flex items-center gap-1">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("⭐", "w-4 h-4 inline-block object-contain") : "⭐"}${state.stars || 0}</span>
          </div>

          <div class="p-3 rounded-2xl bg-white border-2 border-pink-200 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-sm font-black text-pink-900 inline-flex items-center gap-1.5">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("💗", "w-5 h-5 inline-block object-contain") : "💗"}星光友誼 +5</div>
              <div class="text-xs font-bold text-stone-500">今日剩 ${sinkBondLeft}/3 次</div>
            </div>
            <button id="btn-sink-bond" type="button" ${sinkBondLeft <= 0 || (state.stars || 0) < 100 ? "disabled" : ""} class="sanrio-btn shrink-0 px-3.5 py-2 rounded-xl text-xs font-black border inline-flex items-center gap-1 ${sinkBondLeft > 0 && (state.stars || 0) >= 100 ? "bg-pink-50 hover:bg-pink-100 border-pink-300 text-pink-900" : "bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed"}">
              ${sinkBondLeft <= 0 ? "今日已滿" : `${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("⭐", "w-4 h-4 inline-block object-contain") : "⭐"}100 兌換`}
            </button>
          </div>

          <div class="p-3 rounded-2xl bg-white border-2 border-emerald-200 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-sm font-black text-emerald-900 inline-flex items-center gap-1.5">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🥚", "w-5 h-5 inline-block object-contain") : "🥚"}孵蛋進度 +5</div>
              <div class="text-xs font-bold text-stone-500">今日剩 ${sinkEggLeft}/2 次</div>
            </div>
            <button id="btn-sink-egg" type="button" ${sinkEggLeft <= 0 || (state.stars || 0) < 150 ? "disabled" : ""} class="sanrio-btn shrink-0 px-3.5 py-2 rounded-xl text-xs font-black border inline-flex items-center gap-1 ${sinkEggLeft > 0 && (state.stars || 0) >= 150 ? "bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-900" : "bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed"}">
              ${sinkEggLeft <= 0 ? "今日已滿" : `${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("⭐", "w-4 h-4 inline-block object-contain") : "⭐"}150 兌換`}
            </button>
          </div>
        </div>
      `;
    } else {
      const heroTeas = visibleTeas.filter(t => t.hero === _teaActiveTab);
      const theme = tabThemeMap[_teaActiveTab] || tabThemeMap.purin;
      const cardsHtml = heroTeas.map(t => {
        const owned = collectedSet.has(t.id);
        const canBuy = (state.stars || 0) >= t.cost;
        return `
          <div class="p-2.5 rounded-2xl border-2 ${owned ? "border-emerald-200 bg-emerald-50/40" : theme.card} flex flex-col justify-between gap-2">
            <div class="flex items-center gap-2">
              ${t.img ? `<img src="${t.img}" alt="${escapeHtmlSafe(t.teaName)}" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />` : `<span class="text-2xl shrink-0">${t.teaIcon}</span>`}
              <div class="min-w-0">
                <div class="text-xs sm:text-sm font-black text-stone-800 leading-snug">${escapeHtmlSafe(t.teaName)}</div>
                <div class="text-xs font-bold ${owned ? "text-emerald-700" : "text-stone-500"}">${owned ? "✅ 已收藏" : `${heroNameMap[t.hero] || ""}喜歡`}</div>
              </div>
            </div>
            ${owned
              ? `<button type="button" data-tea-read="${t.id}" class="tea-read-btn sanrio-btn w-full py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-900 text-xs font-black">📖 回味</button>`
              : `<button type="button" data-tea-host="${t.id}" ${canBuy ? "" : "disabled"} class="tea-host-btn sanrio-btn w-full py-1.5 rounded-xl text-xs font-black border ${canBuy ? "bg-white hover:bg-amber-50 border-amber-300 text-amber-900 shadow-2xs" : "bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed"}">${canBuy ? `⭐ ${t.cost} 招待` : `需 ⭐ ${t.cost}`}</button>`
            }
          </div>
        `;
      }).join("");
      tabContentHtml = `
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2 px-0.5">
            <span class="text-xs font-bold text-stone-600">招待小夥伴吃點心，就能收藏拍立得與感謝小紙條！</span>
            <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black shrink-0">⭐ ${state.stars || 0}</span>
          </div>
          <div class="grid grid-cols-2 gap-2">${cardsHtml}</div>
        </div>
      `;
    }

    modalBodyHtml = `
      <div class="space-y-3">
        <div class="grid ${hasCinn ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"} gap-1.5">${tabsHtml}</div>
        ${tabContentHtml}
      </div>
    `;
  }

  showModal("特別下午茶館", modalBodyHtml, false, {
    titleIconImg: "./assets/images/icon_cot_tea.webp",
    hideFontBtn: !activeTea,
    closeLabel: fromCottage ? "🏠 回小屋" : "關閉",
    onClose: () => {
      if (fromCottage && typeof openShopAndCottageModal === "function") openShopAndCottageModal();
      else closeModal(true);
    }
  });

  document.querySelectorAll(".tea-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      openAfternoonTeaModal(fromCottage, "", btn.getAttribute("data-tea-tab"));
    });
  });

  const closeStoryBtn = document.getElementById("btn-tea-close-story");
  if (closeStoryBtn) closeStoryBtn.addEventListener("click", () => { SFX.click(); openAfternoonTeaModal(fromCottage, ""); });

  document.querySelectorAll(".tea-read-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      openAfternoonTeaModal(fromCottage, btn.getAttribute("data-tea-read"));
    });
  });

  document.querySelectorAll(".tea-host-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tid = btn.getAttribute("data-tea-host");
      const tea = visibleTeas.find(t => t.id === tid);
      if (!tea || (state.stars || 0) < tea.cost || state.afternoonTeaCollected.includes(tid)) return;
      SFX.win();
      state.stars -= tea.cost;
      state.afternoonTeaCollected.push(tid);
      if (typeof syncAchievements === "function") syncAchievements();
      state.bondExp = (state.bondExp || 0) + 8;
      if (typeof addPetEggProgress === "function") addPetEggProgress(1);
      if (typeof confetti === "function") confetti({ particleCount: 50, spread: 60, origin: { y: 0.55 } });
      saveState();
      renderHUD();
      openAfternoonTeaModal(fromCottage, tid, tea.hero);
    });
  });

  const sinkBondBtn = document.getElementById("btn-sink-bond");
  if (sinkBondBtn) {
    sinkBondBtn.addEventListener("click", () => {
      if ((state.starSinkDaily.bondCount || 0) >= 3 || (state.stars || 0) < 100) return;
      SFX.win();
      state.stars -= 100;
      state.starSinkDaily.bondCount = (state.starSinkDaily.bondCount || 0) + 1;
      state.bondExp = (state.bondExp || 0) + 5;
      saveState();
      renderHUD();
      openAfternoonTeaModal(fromCottage, "", "sink");
    });
  }

  const sinkEggBtn = document.getElementById("btn-sink-egg");
  if (sinkEggBtn) {
    sinkEggBtn.addEventListener("click", () => {
      if ((state.starSinkDaily.eggCount || 0) >= 2 || (state.stars || 0) < 150) return;
      SFX.win();
      state.stars -= 150;
      state.starSinkDaily.eggCount = (state.starSinkDaily.eggCount || 0) + 1;
      if (typeof addPetEggProgress === "function") addPetEggProgress(5);
      saveState();
      renderHUD();
      openAfternoonTeaModal(fromCottage, "", "sink");
    });
  }
}

function openShopAndCottageModal(opts = {}) {
  const _prevMb = document.getElementById("modal-body");
  const _wasCottageOpen = !!document.getElementById("cottage-stage");
  const _savedCottageScroll = (_wasCottageOpen && _prevMb && !(opts && opts.scrollToTop)) ? _prevMb.scrollTop : 0;
  stopCottageWalk();
  if (typeof syncPinkHamsterSister === "function" && syncPinkHamsterSister(true)) return;
  if (typeof syncLuckyPonyVisitor === "function" && syncLuckyPonyVisitor(true)) return;
  if (typeof ensureCottageRooms === "function") ensureCottageRooms();
  if (typeof loadActiveRoomIntoLegacyState === "function") loadActiveRoomIntoLegacyState();
  const previewItem = previewItemId ? SHOP_ITEMS.find(x => x.id === previewItemId) : null;
  const previewBg = (typeof previewBgId !== "undefined" && previewBgId) ? COTTAGE_THEMES.find(x => x.id === previewBgId) : null;
  const curBgObj = previewBg || COTTAGE_THEMES.find(x => x.id === (state.activeBg || "bg_default")) || COTTAGE_THEMES[0];
  const activeBgUrl = curBgObj.img;
  const wallArtObj = resolveWallArtObj(state.wallArt);
  const wallArtPos = getActiveRoomWallArtPos();
  const wallArtW = WALL_ART_SIZE_WIDTH[wallArtPos.size] || 21;

  const displayFurnitureIds = [...(state.placedFurniture || [])];
  if (previewItem && previewItem.type === "furniture" && !displayFurnitureIds.includes(previewItem.id)) {
    displayFurnitureIds.push(previewItem.id);
  }

  const furnLocked = !!state.furnitureLocked;
  if (furnLocked) selectedFurnId = null;
  const placedHtml = displayFurnitureIds.map(fid => {
    const it = SHOP_ITEMS.find(x => x.id === fid);
    if (!it) return "";
    const isPrev = previewItem && previewItem.id === fid && !(state.placedFurniture || []).includes(fid);
    const isSel = !furnLocked && selectedFurnId === fid;
    const pos = getFurnCoords(it);
    const z = it.isRug ? 11 : calcDepthZ(pos.bottom);
    const justDropped = (window._lastDroppedFurnId === fid);
    return `
      <div data-furn-id="${fid}" data-is-preview="${isPrev ? '1' : '0'}"
           class="furn-node absolute ${(isPrev || furnLocked) ? 'pointer-events-none' : 'furn-draggable'} ${isSel ? 'furn-selected' : ''} ${justDropped ? 'furn-just-dropped' : ''}"
           style="left:${pos.left}%; bottom:${pos.bottom}%; width:${(pos.width * (pos.scale || 1)).toFixed(1)}%; z-index:${z};">
        <img referrerpolicy="no-referrer" src="${it.img}" alt="${it.name}" style="transform:${pos.flipX ? 'scaleX(-1)' : 'none'};" class="w-full h-auto object-contain sprite-cutout pointer-events-none ${isPrev ? 'preview-glow' : ''}" />
      </div>
    `;
  }).join("");
  const bagHtml = (shopTab === "bag" ? `
    <div class="space-y-2.5">

      ${BAG_ITEMS.map(b => {
        const cnt = (state.bag && state.bag[b.id]) ? state.bag[b.id] : 0;
        const cap = (typeof BAG_ITEM_CAPS !== "undefined" && BAG_ITEM_CAPS[b.id]) ? BAG_ITEM_CAPS[b.id] : 10;
        const isFull = cnt >= cap;
        return `
          <div class="p-3 rounded-2xl border-2 border-sky-200 bg-sky-50/40 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              ${b.img ? `<img src="${b.img}" alt="${b.name}" class="w-10 h-10 object-contain shrink-0" />` : `<span class="text-3xl">${b.icon}</span>`}
              <div>
                <div class="flex flex-wrap items-center gap-1.5 text-sm font-black"><span>${b.name}</span><span class="text-xs px-2 py-0.5 rounded-full ${isFull ? "bg-rose-100 text-rose-700" : "bg-sky-200 text-sky-900"} whitespace-nowrap shrink-0">持有 ${cnt}/${cap}</span></div>
                <div class="text-xs text-stone-600">${b.desc}</div>
              </div>
            </div>
            <button data-buy-bag="${b.id}" ${isFull ? "disabled" : ""} class="buy-bag-btn sanrio-btn shrink-0 px-3 py-1.5 rounded-xl text-xs font-black ${isFull ? "bg-stone-200 text-stone-500 cursor-not-allowed" : "bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950"}">${isFull ? `已滿 (${cnt}/${cap})` : `⭐ ${b.price} 購買`}</button>
          </div>
        `;
      }).join("")}
    </div>
  ` : "");

  const hasCinnShop = !!(state && state.cinnamonUnlocked);
  if (shopTab === "all" || shopTab === "furniture" || (!hasCinnShop && shopTab === "cinnamon")) shopTab = "room";
  const visibleShopPool = hasCinnShop ? SHOP_ITEMS : SHOP_ITEMS.filter(item => item.owner !== "cinnamon");
  const filteredShop = visibleShopPool.filter(item => {
    if (shopTab === "purin") return item.owner === "purin" || item.owner === "all";
    if (shopTab === "pochacco") return item.owner === "pochacco" || item.owner === "all";
    if (shopTab === "cinnamon") return item.owner === "cinnamon" || item.owner === "all";
    if (shopTab === "room") return item.type === "furniture";
    if (shopTab === "bag" || shopTab === "bg") return false;
    return true;
  });

  const shopTabList = [
    ["purin", "布丁狗", ASSETS.avatarPurin, true],
    ["pochacco", "帕恰狗", ASSETS.avatarPochacco, true],
    ...(hasCinnShop ? [["cinnamon", "大耳狗", ASSETS.avatarCinnamon, true]] : []),
    ["room", "家具", "./assets/images/icons/icon_cot_sofa.webp", false],
    ["bg", "場景", "./assets/images/icons/icon_park_art.webp", false],
    ["bag", "道具", "./assets/images/icons/icon_cot_bag.webp", false]
  ];
  const shopTabsHtml = shopTabList.map(([k, lbl, imgSrc, isRound]) => `
    <button data-shop-tab="${k}" class="shop-tab-btn cottage-subtab-btn py-2 px-1.5 rounded-full font-black border-2 text-center whitespace-nowrap inline-flex items-center justify-center gap-1 ${shopTab === k ? "bg-pink-100 text-pink-950 border-pink-400 shadow-2xs" : "bg-white text-stone-700 border-pink-200 hover:bg-pink-50"}"><img src="${imgSrc}" alt="" class="${isRound ? "w-5 h-5 rounded-full object-cover border border-white shadow-2xs" : "w-5 h-5 object-contain"} shrink-0" /><span>${lbl}</span></button>
  `).join("");

  const isHeroTab = (shopTab === "purin" || shopTab === "pochacco" || shopTab === "cinnamon");
  const activeSkNow = state.activeSkin || "default";
  const renderShopCard = (item) => {
    const owned = (state.ownedItems || []).includes(item.id);
    const targetHero = (item.owner === "purin" || item.owner === "pochacco" || item.owner === "cinnamon") ? item.owner : (isHeroTab ? shopTab : state.hero);
    const targetEq = item.type !== "furniture" ? getHeroEquipObj(targetHero) : null;
    const isWand = item.type === "wand";
    const isEquipped = targetEq ? (isWand ? (targetEq.wands || []).includes(item.id) : targetEq[item.type] === item.id) : false;
    const isPlaced = (state.placedFurniture || []).includes(item.id);
    const isPreviewing = previewItemId === item.id;
    const avoidedNote = (owned && isEquipped && !isWand && item.type !== "furniture" && isSlotAvoidedBySkin(targetHero, item.type, activeSkNow))
      ? `<div class="text-[10px] font-bold text-amber-700 mt-0.5">🛡️ 主題造型防撞暫隱外觀（數值照常生效）</div>` : "";
    const reqLv = item.unlockLevel || 1;
    const isLvLocked = !owned && item.type === "furniture" && reqLv > (state.level || 1);
    const isFreeGift = !owned && item.type === "furniture" && item.freeGift && item.price === 0 && !isLvLocked;
    const _wcShop = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0") : s;
    let btnLabel = item.honorOnly
      ? _wcShop("🔒 榮譽通行證訂製")
      : (isLvLocked ? _wcShop(`🔒 ${reqLv} 級解鎖`) : (isFreeGift ? _wcShop("🎁 免費領取") : _wcShop(`⭐ ${item.price} 購買`)));
    let btnClass = item.honorOnly || isLvLocked
      ? "bg-stone-200 text-stone-500"
      : (isFreeGift ? "bg-[#FCE4EC] hover:bg-[#F9D2DF] border border-[#E49BB2] text-[#8E2A4A]" : "bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950");
    if (owned) {
      if (item.type === "furniture") {
        btnLabel = isPlaced
          ? `<span class="inline-flex items-center gap-1"><img src="./assets/images/icons/icon_cot_bag.webp" alt="" class="w-4 h-4 object-contain" /><span>收起家具</span></span>`
          : `<span class="inline-flex items-center gap-1"><img src="./assets/images/icons/icon_ui_house.webp" alt="" class="w-4 h-4 object-contain" /><span>擺進小屋</span></span>`;
        btnClass = isPlaced ? "bg-stone-200 text-stone-700" : "bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-900";
      } else if (isWand) {
        const wModeNow = (typeof getHeroWeaponMode === "function") ? getHeroWeaponMode(targetHero, activeSkNow) : "held";
        btnLabel = isEquipped ? (wModeNow === "hidden" ? "🙈 已隱藏" : "✨ 浮游中") : "⚔️ 開啟浮游";
        btnClass = isEquipped ? "bg-indigo-100 border border-indigo-300 text-indigo-900" : "bg-white border border-indigo-300 text-indigo-700";
      } else {
        const who = targetHero === "purin" ? "布丁狗" : (targetHero === "cinnamon" ? "大耳狗" : "帕恰狗");
        btnLabel = isEquipped ? `👕 卸下(${who})` : `✨ 穿戴(${who})`;
        btnClass = isEquipped ? "bg-stone-200 text-stone-700" : "bg-pink-100 hover:bg-pink-200 border border-pink-300 text-pink-900";
      }
    }
    return `
      <div class="p-3 rounded-2xl border-2 ${isPreviewing ? "border-pink-400 bg-pink-50/90" : "border-pink-200 bg-pink-50/30"} flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <img referrerpolicy="no-referrer" loading="lazy" decoding="async" src="${item.img}" class="w-12 h-12 object-contain shrink-0 bg-white rounded-xl p-1 border border-pink-100" alt="${item.name}" />
          <div class="min-w-0">
            <div class="text-sm font-black">${item.name}</div>
            <div class="text-[11px] text-stone-600">${formatSquadText(item.desc)}</div>
            ${avoidedNote}
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0 ml-auto">
          ${!owned ? `<button data-preview-id="${item.id}" class="shop-preview-btn sanrio-btn px-2.5 py-1.5 rounded-xl text-xs font-black border ${isPreviewing ? "bg-[#FAD9E6] text-[#7A2044] border-[#DF8EAA]" : "bg-white text-pink-700 border-pink-300 hover:bg-pink-50"}">${_wcShop(isPreviewing ? "👁️ 預覽中" : "👁️ 預覽")}</button>` : ""}
          ${(owned && isWand && activeSkNow === "default") ? (() => {
            const wModeNow = (typeof getHeroWeaponMode === "function") ? getHeroWeaponMode(targetHero, activeSkNow) : "held";
            const isHeldThis = (wModeNow === "held" && isEquipped && targetEq && targetEq.wands[0] === item.id);
            const holdLbl = isHeldThis ? "✋ 手持中" : (isEquipped ? "✋ 換手持" : "✋ 拿手上");
            const holdCls = isHeldThis
              ? "bg-[#FFF0C8] text-[#7A4A0A] border border-[#E5B05A] shadow-2xs"
              : "bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100";
            const floatLbl = isHeldThis ? "✨ 改浮游" : (isEquipped ? (wModeNow === "hidden" ? "🙈 已隱藏" : "✨ 浮游中") : "✨ 開浮游");
            const floatCls = (!isHeldThis && isEquipped)
              ? "bg-[#E2E4FA] text-[#373982] border border-[#9AA0DF] shadow-2xs"
              : "bg-white text-indigo-700 border border-indigo-300 hover:bg-indigo-50";
            return `
              <button type="button" data-wand-act="hold" data-shop-id="${item.id}" data-target-hero="${targetHero}" class="shop-wand-dual-btn sanrio-btn px-2.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap ${holdCls}">${holdLbl}</button>
              <button type="button" data-wand-act="float" data-shop-id="${item.id}" data-target-hero="${targetHero}" class="shop-wand-dual-btn sanrio-btn px-2.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap ${floatCls}">${floatLbl}</button>
            `;
          })() : `<button data-shop-id="${item.id}" data-target-hero="${targetHero}" class="shop-action-btn sanrio-btn px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap ${btnClass}">${btnLabel}</button>`}
        </div>
      </div>
    `;
  };

  let itemsHtml = "";
  if (isHeroTab) {
    const heroEqCur = getHeroEquipObj(shopTab);
    const wandCnt = (heroEqCur.wands || []).length;
    const smartOn = state.equipSmartAvoid !== false;
    const pureOn = !!(state.equipPureMode && state.equipPureMode[shopTab]);
    const weaponsList = filteredShop.filter(x => x.type === "wand").sort((a, b) => a.price - b.price);
    const slotOrd = { wings: 1, chest: 2, hat: 3 };
    const accsList = filteredShop.filter(x => x.type !== "wand").sort((a, b) => {
      const ao = (a.owner === "all" ? 4 : (slotOrd[a.type] || 5));
      const bo = (b.owner === "all" ? 4 : (slotOrd[b.type] || 5));
      return ao - bo || a.price - b.price;
    });
    const curSkinKey = state.activeSkin || "default";
    const canHoldWeapon = (curSkinKey === "default");
    const curWpnMode = (typeof getHeroWeaponMode === "function") ? getHeroWeaponMode(shopTab, curSkinKey) : "held";
    const mkWpnBtn = (mKey, label, isDisabled = false) => {
      const isAct = (curWpnMode === mKey);
      const cls = isDisabled
        ? "bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed opacity-75"
        : (isAct ? "bg-[#E2E4FA] text-[#373982] border border-[#9AA0DF] shadow-2xs" : "bg-white text-stone-600 border-stone-300");
      return `<button type="button" data-wpn-mode="${mKey}" data-wpn-hero="${shopTab}" ${isDisabled ? 'title="僅原始造型可手拿喔！"' : ""} class="sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black ${cls}">${label}</button>`;
    };
    itemsHtml = `
      <div class="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-amber-50/80 border border-amber-200 text-[12.5px] sm:text-[13px] font-black">
        <button id="btn-toggle-smart-avoid" class="sanrio-btn px-2.5 py-1 rounded-full border ${smartOn ? "bg-emerald-100 text-emerald-900 border-emerald-300" : "bg-white text-stone-600 border-stone-300"}">🛡️ 造型防撞：${smartOn ? "開" : "關"}</button>
        <button id="btn-toggle-pure-mode" data-pure-hero="${shopTab}" class="sanrio-btn px-2.5 py-1 rounded-full border ${pureOn ? "bg-purple-100 text-purple-900 border-purple-300" : "bg-white text-stone-600 border-stone-300"}">👁️ 純淨立繪：${pureOn ? "開（隱藏疊圖）" : "關"}</button>
      </div>
      <div class="p-2 rounded-xl bg-indigo-50/80 border border-indigo-200 space-y-1.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-[11px] font-black text-indigo-800 mr-0.5">⚔️ 武器顯示：</span>
          ${mkWpnBtn("held", "✋ 手拿", !canHoldWeapon)}
          ${mkWpnBtn("float", "✨ 浮游", false)}
          ${mkWpnBtn("hidden", "🙈 不顯示", false)}
        </div>
        ${!canHoldWeapon ? `<div class="text-[10px] font-bold text-indigo-600">💡 僅原始造型可手拿喔！目前穿著主題造型，已自動切換為浮游展示。</div>` : `<div class="text-[10px] font-bold text-indigo-600">💡 手拿模式會把第 1 把武器拿在手上，第 2～3 把會在外側浮游喔！</div>`}
      </div>
      <div class="text-xs font-black text-indigo-800 px-1 pt-1">⚔️ 專屬武器（可同時開 1～3 把｜目前 ${wandCnt}/3）</div>
      ${weaponsList.map(renderShopCard).join("")}
      <div class="text-xs font-black text-pink-800 px-1 pt-2">🎀 飾品與共用頭飾</div>
      ${accsList.map(renderShopCard).join("")}
    `;
  } else {
    const ownedList = filteredShop.filter(it => (state.ownedItems || []).includes(it.id));
    const unownedList = filteredShop.filter(it => !(state.ownedItems || []).includes(it.id));
    if (shopTab === "room") {
      const hideBuddiesNow = !furnLocked && !!window._cottageHideBuddies;
      const hasUndo = !furnLocked && !!window._cottageLayoutUndo;
      const hasAnyPlaced = (state.placedFurniture || []).length > 0;
      const curLv = state.level || 1;
      const _wcFurn = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0") : s;
      const furnCtrlBar = `
        <div class="grid grid-cols-2 gap-1.5 p-2 rounded-xl bg-amber-50/80 border border-amber-200 text-[12px] sm:text-[12.5px] font-black">
          <button id="btn-toggle-furn-lock" type="button" class="sanrio-btn rounded-xl px-2.5 py-1.5 border inline-flex items-center justify-center gap-1 ${furnLocked ? "bg-emerald-100 border-emerald-300 text-emerald-900" : "bg-[#E4F2FC] border-[#9ECAEB] text-[#184E73]"}">
            <img src="${furnLocked ? "./assets/images/icons/icon_ui_lock.webp" : "./assets/images/icons/icon_cot_sofa.webp"}" alt="" class="w-4 h-4 object-contain" />
            <span>${furnLocked ? "鎖定中" : "佈置中"}</span>
          </button>
          ${!furnLocked ? `
            <button id="btn-toggle-hide-buddies" type="button" class="sanrio-btn rounded-xl px-2.5 py-1.5 border inline-flex items-center justify-center gap-1 ${hideBuddiesNow ? "bg-[#FDECC8] border-[#DFAC5B] text-[#6E3B09]" : "bg-white border-pink-300 text-pink-800"}">
              <img src="./assets/images/icons/icon_ui_peek_hide.webp" alt="" class="w-4 h-4 object-contain" />
              <span>${hideBuddiesNow ? "顯示夥伴" : "隱藏夥伴"}</span>
            </button>
            <button id="btn-reset-furn" type="button" class="sanrio-btn bg-white border border-pink-300 text-pink-700 rounded-xl px-2.5 py-1.5 inline-flex items-center justify-center gap-1">
              <img src="./assets/images/icons/icon_ui_refresh.webp" alt="" class="w-4 h-4 object-contain" />
              <span>重設位置</span>
            </button>
          ` : ""}
          <button id="btn-open-wall-gallery" type="button" class="sanrio-btn bg-white border border-amber-300 text-amber-800 rounded-xl px-2.5 py-1.5 inline-flex items-center justify-center gap-1">
            <img src="./assets/images/icons/icon_park_art.webp" alt="" class="w-4 h-4 object-contain" />
            <span>${wallArtObj ? "更換掛畫" : "掛上畫作"}</span>
          </button>
          ${(!furnLocked && hasUndo) ? `<button id="btn-undo-furn" type="button" class="sanrio-btn bg-white border border-sky-300 text-sky-800 rounded-xl px-2.5 py-1.5 inline-flex items-center justify-center gap-1">${_wcFurn("↩️ 復原")}</button>` : ""}
          ${(!furnLocked && hasAnyPlaced) ? `<button id="btn-clear-furn" type="button" class="sanrio-btn bg-white border border-rose-300 text-rose-700 rounded-xl px-2.5 py-1.5 inline-flex items-center justify-center gap-1">${_wcFurn("🧹 清空")}</button>` : ""}
        </div>
        ${!furnLocked ? (() => {
          const favs = Array.isArray(state.cottageFavLayouts) ? state.cottageFavLayouts : [null, null, null];
          const saveOpen = !!window._cottageFavSaveMode;
          return `
            <div class="p-2.5 rounded-xl bg-[#FFF7FA] border border-[#F2C6D6] space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-black text-[#8E2A4A]">我的最愛擺設</span>
                <button id="btn-fav-save-toggle" type="button" class="sanrio-btn px-3 py-1 rounded-full border text-xs font-black inline-flex items-center gap-1 ${saveOpen ? "bg-[#FDECC8] border-[#DFAC5B] text-[#6E3B09]" : "bg-white border-[#E49BB2] text-[#8E2A4A]"}">${saveOpen ? "取消儲存" : _wcFurn("💾 存成最愛")}</button>
              </div>
              <div class="grid grid-cols-3 gap-1.5">
                ${[0, 1, 2].map(idx => {
                  const slot = favs[idx];
                  const hasSlot = !!(slot && typeof slot === "object");
                  return `<button type="button" data-fav-load="${idx}" class="btn-fav-load sanrio-btn py-1.5 px-2 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-0.5 ${hasSlot ? "bg-[#FCE4EC] hover:bg-[#F9D2DF] border-[#E49BB2] text-[#8E2A4A]" : "bg-white border-stone-200 text-stone-400"}" title="${hasSlot ? "套用最愛 " + (idx + 1) + "（含背景、掛畫、天氣與家具）" : "尚未儲存"}">${_wcFurn(`⭐ ${idx + 1}${hasSlot ? "" : " 空"}`)}</button>`;
                }).join("")}
              </div>
              ${saveOpen ? `
                <div class="grid grid-cols-3 gap-1.5 pt-0.5">
                  ${[0, 1, 2].map(idx => {
                    const hasSlot = !!(favs[idx] && typeof favs[idx] === "object");
                    return `<button type="button" data-fav-save="${idx}" class="btn-fav-save sanrio-btn py-1.5 px-2 rounded-xl bg-[#FFF3D6] hover:bg-[#FDE8BA] border border-[#DFAC5B] text-[#6E3B09] text-[11px] font-black">${hasSlot ? `覆蓋最愛 ${idx + 1}` : `存入最愛 ${idx + 1}`}</button>`;
                  }).join("")}
                </div>
              ` : ""}
            </div>
          `;
        })() : ""}
      `;
      const ownedGridHtml = ownedList.length ? `
        <div class="space-y-1.5">
          <div class="flex items-center justify-between px-1 pt-0.5">
            <span class="text-xs font-black text-pink-900">🏡 我的家具倉庫（已擁有 ${ownedList.length} 件・點一下快速擺放／收起）</span>
          </div>
          <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
            ${ownedList.map(it => {
              const placed = (state.placedFurniture || []).includes(it.id);
              const sel = !furnLocked && selectedFurnId === it.id;
              return `
                <button type="button" data-shop-id="${it.id}" data-target-hero="${state.hero}" class="shop-action-btn sanrio-btn p-2 rounded-2xl border-2 text-center flex flex-col items-center gap-1 transition-all ${sel ? "border-rose-400 bg-rose-50/90 shadow-xs" : (placed ? "border-emerald-300 bg-emerald-50/70" : "border-pink-200 bg-white hover:bg-pink-50/50")}">
                  <div class="relative w-12 h-12 flex items-center justify-center">
                    <img referrerpolicy="no-referrer" loading="lazy" decoding="async" src="${it.img}" alt="${it.name}" class="w-12 h-12 object-contain" />
                    ${placed ? `<span class="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-[9px] font-black">擺放中</span>` : ""}
                  </div>
                  <div class="text-[11px] font-black text-stone-800 leading-tight line-clamp-1 w-full">${it.name}</div>
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-0.5 ${placed ? "bg-stone-200/90 text-stone-700" : "bg-emerald-100 text-emerald-900"}">
                    <img src="${placed ? "./assets/images/icons/icon_cot_bag.webp" : "./assets/images/icons/icon_ui_house.webp"}" alt="" class="w-3 h-3 object-contain" />
                    <span>${placed ? "收起" : "擺放"}</span>
                  </span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      ` : "";
      const unlockedUnowned = unownedList.filter(it => !it.honorOnly && (it.unlockLevel || 1) <= curLv);
      const lockedUnowned = unownedList.filter(it => !it.honorOnly && (it.unlockLevel || 1) > curLv).sort((a, b) => (a.unlockLevel || 1) - (b.unlockLevel || 1));
      const honorUnowned = unownedList.filter(it => !!it.honorOnly);
      const nextTeaser = lockedUnowned.slice(0, 1);
      const moreLocked = lockedUnowned.slice(1);
      const freeReadyCnt = unlockedUnowned.filter(it => it.freeGift && it.price === 0).length;
      const shopUnownedHtml = `
        ${unlockedUnowned.length ? `
          <div class="text-xs font-black text-amber-900 px-1 pt-2">${_wcFurn(freeReadyCnt > 0 ? `🎁 有 ${freeReadyCnt} 件免費等級禮可領！` : "✨ 目前可入手的新家具")}</div>
          ${unlockedUnowned.map(renderShopCard).join("")}
        ` : ""}
        ${nextTeaser.length ? `
          <div class="text-xs font-black text-stone-600 px-1 pt-2">${_wcFurn(`🔜 下一件等級解鎖預告（目前 ${curLv} 級）`)}</div>
          ${nextTeaser.map(renderShopCard).join("")}
        ` : ""}
        ${moreLocked.length ? `
          <details class="rounded-2xl border border-amber-200 bg-amber-50/40 p-2 mt-1">
            <summary class="cursor-pointer text-xs font-black text-amber-900 select-none">${_wcFurn(`🔒 更多等級解鎖家具預告（還有 ${moreLocked.length} 件，點此展開）`)}</summary>
            <div class="space-y-2 mt-2">${moreLocked.map(renderShopCard).join("")}</div>
          </details>
        ` : ""}
        ${honorUnowned.length ? `
          <div class="text-xs font-black text-pink-800 px-1 pt-2">👑 榮譽訂製限定家具</div>
          ${honorUnowned.map(renderShopCard).join("")}
        ` : ""}
      `;
      itemsHtml = furnCtrlBar + ownedGridHtml + shopUnownedHtml;
    } else {
      itemsHtml = ownedList.map(renderShopCard).join("")
        + (unownedList.length ? `<div class="text-xs font-black text-amber-800 px-1 pt-2">✨ 逛逛還沒買的新品</div>` + unownedList.map(renderShopCard).join("") : "");
    }
  }

  const ownedBgs = state.ownedBgs || ["bg_default"];
  const curRoomIdForSign = state.activeRoomId || "room1";
  const curRoomDisp = getRoomTabDisplay(curRoomIdForSign);
  const signUnlocked = !!(state && state.cottageSignUnlocked);
  const curSignObj = (state.cottageRoomNames && state.cottageRoomNames[curRoomIdForSign]) || { icon: curRoomDisp.icon, text: curRoomDisp.isCustom ? curRoomDisp.name : "" };
  const pickedSignIcon = window._draftRoomSignIcon || curSignObj.icon || "🏠";
  const roomSignCardHtml = signUnlocked ? `
    <div class="p-3 rounded-2xl border-2 border-pink-200 bg-gradient-to-r from-pink-50/90 to-amber-50/80 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-black text-pink-900 truncate inline-flex items-center gap-1">${renderStickerIconHtml("✏️", "w-4 h-4 object-contain shrink-0")} 秘密門牌・${renderStickerIconHtml(curRoomDisp.icon, "w-4 h-4 object-contain shrink-0")} ${escapeHtmlSafe(curRoomDisp.name)}</span>
        <span class="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">✓ 免費改名</span>
      </div>
      <div class="flex items-center gap-1.5">
        <button id="btn-open-room-sign-picker" type="button" class="sanrio-btn px-2 py-1.5 rounded-xl bg-white hover:bg-pink-50 border-2 border-pink-300 inline-flex items-center gap-1 shrink-0 shadow-2xs" title="開啟大圖示選擇器">
          <span id="room-sign-picked-thumb" class="inline-flex items-center justify-center shrink-0">${renderStickerIconHtml(pickedSignIcon, "w-6 h-6 object-contain")}</span>
          <span class="text-[11px] font-black text-pink-800 whitespace-nowrap">換圖樣 ▾</span>
        </button>
        <input id="input-room-sign-name" type="text" maxlength="7" value="${(curSignObj.text || "").replace(/"/g, "&quot;")}" placeholder="1~7 字基地名（留空跟隨場景）" class="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border-2 border-pink-200 bg-white text-xs font-bold text-stone-800 focus:outline-none focus:border-pink-400" />
        <button id="btn-save-room-sign" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-pink-100 hover:bg-pink-200 border border-pink-300 text-pink-900 text-xs font-black inline-flex items-center gap-1 shrink-0">${renderStickerIconHtml("💾", "w-3.5 h-3.5 object-contain shrink-0")}<span>套用</span></button>
        ${curRoomDisp.isCustom ? `<button id="btn-reset-room-sign" type="button" class="sanrio-btn px-2 py-1.5 rounded-xl bg-stone-200 text-stone-700 text-xs font-black shrink-0" title="還原跟隨場景名">${renderStickerIconHtml("🔄", "w-3.5 h-3.5 object-contain")}</button>` : ""}
      </div>
    </div>
  ` : `
    <div class="p-3 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-50/90 to-pink-50/70 flex flex-wrap items-center justify-between gap-2">
      <div class="min-w-0">
        <div class="text-xs font-black text-amber-900 inline-flex items-center gap-1">${renderStickerIconHtml("✏️", "w-4 h-4 object-contain shrink-0")} 秘密門牌・${renderStickerIconHtml(curRoomDisp.icon, "w-4 h-4 object-contain shrink-0")} ${escapeHtmlSafe(curRoomDisp.name)}</div>
        <div class="text-[11px] text-stone-600">解鎖一次，3 間基地永久免費自訂可愛名字與圖示！</div>
      </div>
      <button id="btn-unlock-room-sign" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl ${(state.stars || 0) >= ROOM_SIGN_UNLOCK_COST ? "bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A]" : "bg-stone-200 text-stone-500"} text-xs font-black inline-flex items-center gap-1 shrink-0">${renderStickerIconHtml("⭐", "w-3.5 h-3.5 object-contain shrink-0")}<span>${ROOM_SIGN_UNLOCK_COST} 解鎖</span></button>
    </div>
  `;
  const isBgOwned = (bg) => ownedBgs.includes(bg.id) || (bg.price === 0 && !bg.honorOnly && !bg.roomOnly);
  const ownedBgList = COTTAGE_THEMES.filter(isBgOwned);
  const unownedBgList = COTTAGE_THEMES.filter(bg => !isBgOwned(bg));
  const renderBgCard = (bg) => {
    const owned = isBgOwned(bg);
    const active = (state.activeBg || "bg_default") === bg.id;
    const isPrev = previewBg && previewBg.id === bg.id;
    return `
      <div class="p-3 rounded-2xl border-2 ${isPrev ? "border-pink-400 bg-pink-50/90" : "border-amber-200 bg-amber-50/30"} flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5">
        <div class="flex items-center gap-2.5 min-w-0">
          <img referrerpolicy="no-referrer" loading="lazy" decoding="async" src="${bg.img}" class="w-20 h-12 object-cover rounded-xl border border-pink-200 shrink-0" alt="${bg.name}" />
          <div class="min-w-0">
            <div class="text-sm font-black">${bg.name}</div>
            <div class="text-[11px] text-stone-600">${bg.desc}</div>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0 ml-auto">
          ${!owned ? `<button data-preview-bg="${bg.id}" class="bg-preview-btn sanrio-btn px-2.5 py-1.5 rounded-xl text-xs font-black border ${isPrev ? "bg-[#FAD9E6] text-[#7A1F42] border-[#E49BB2]" : "bg-white text-pink-700 border-pink-300"}">${isPrev ? "👁️ 預覽中" : "👁️ 預覽"}</button>` : ""}
          <button data-bg-id="${bg.id}" class="bg-action-btn sanrio-btn px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap ${active ? "bg-emerald-100 border border-emerald-300 text-emerald-900" : (owned ? "bg-pink-100 border border-pink-300 text-pink-900" : ((bg.honorOnly || bg.roomOnly) ? "bg-stone-200 text-stone-500" : "bg-amber-100 border border-amber-300 text-amber-950"))}">${active ? "✓ 使用中" : (owned ? "🏡 套用場景" : (bg.honorOnly ? "🔒 榮譽通行證訂製" : (bg.roomOnly ? (bg.roomOnly === "room2" ? "🔒 擴建 2 號房解鎖" : "🔒 擴建 3 號房解鎖") : `⭐ ${bg.price} 購買`)))}</button>
        </div>
      </div>
    `;
  };
  const bgThemesHtml = roomSignCardHtml
    + ownedBgList.map(renderBgCard).join("")
    + (unownedBgList.length ? `<div class="text-xs font-black text-amber-800 px-1 pt-2">✨ 逛逛還沒買的新場景</div>` + unownedBgList.map(renderBgCard).join("") : "");

  const cbShop = getCollectionBonuses();
  const hasPlaced = (state.placedFurniture || []).length > 0;
  const hasCinn = !!(state && state.cinnamonUnlocked);
  const leadId = (hasCinn || state.hero !== "cinnamon") && HEROES[state.hero] ? state.hero : "purin";
  const otherIds = (hasCinn ? ["purin", "pochacco", "cinnamon"] : ["purin", "pochacco"]).filter(id => id !== leadId);
  const partnerId = otherIds[0] || "pochacco";
  const partner2Id = otherIds[1] || null;
  cottageRoleHeroes = { lead: leadId, partner: partnerId, third: partner2Id };

  const roomTabsHtml = (typeof buildCottageRoomTabsHtml === "function") ? buildCottageRoomTabsHtml() : "";
  const weatherOverlayHtml = (typeof buildCottageWeatherOverlayHtml === "function") ? buildCottageWeatherOverlayHtml() : "";
  const cottageFurnWorkshopHtml = (typeof buildCottageFurnWorkshopHtml === "function") ? buildCottageFurnWorkshopHtml() : "";
  const cottageRoomExtrasHtml = (typeof buildCottageRoomExtrasHtml === "function") ? buildCottageRoomExtrasHtml() : "";
  const curRoomId = state.activeRoomId || "room1";

  const eggNow = state.petEgg;
  const eggReady = !!(eggNow && (eggNow.progress || 0) >= (eggNow.target || 15));
  const eggResNow = Math.max(0, Math.min(6, Math.floor(Number(state.warmEggReserve) || 0)));
  const eggBtnLabel = eggReady ? "🥚 可孵化!" : (eggNow ? `🥚 ${eggNow.progress}/${eggNow.target}` : (eggResNow > 0 ? `🥚 暖${eggResNow}/6` : "🥚 寵物蛋"));
  const eggBtnCls = eggReady
    ? "sanrio-btn px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-[#FAD4DC] text-[#8E2D3D] text-[11px] font-black whitespace-nowrap shrink-0 shadow-sm animate-pulse border border-[#EA9AA8]"
    : "sanrio-btn px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-[11px] font-black whitespace-nowrap shrink-0";
  const maxCottagePets = (typeof getMaxActiveMiniPets === "function") ? getMaxActiveMiniPets() : 2;
  const activeMiniPetList = (state.activeMiniPets || []).slice(0, maxCottagePets).map(pid => (typeof MINI_PETS !== "undefined") ? MINI_PETS.find(p => p.id === pid) : null).filter(Boolean);
  const petCottageB = (typeof getActivePetBonuses === "function") ? getActivePetBonuses() : { walkNeed: 3, synergy: null };
  const walkGiftReady = activeMiniPetList.length > 0 && (state.petWalkClears || 0) >= (petCottageB.walkNeed || 3);
  const petSpots = [
    { left: 10, bottom: 5, z: 42, scale: 1.0 },
    { left: 79, bottom: 5, z: 42, scale: 1.0 },
    { left: 44, bottom: 24, z: 36, scale: 0.88 }
  ];
  const miniPetsStageHtml = activeMiniPetList.map((pet, idx) => {
    const lv = Math.min(5, (state.ownedMiniPets && state.ownedMiniPets[pet.id]) || 1);
    const dName = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(pet) : pet.name;
    const spot = petSpots[idx] || petSpots[0];
    const baseW = lv >= 5 ? 13 : (lv >= 3 ? 12.4 : 11.5);
    const widthPct = (baseW * spot.scale).toFixed(1) + "%";
    const glowCls = lv >= 5 ? "drop-shadow-[0_0_10px_rgba(244,114,182,0.95)]" : (lv >= 3 ? "drop-shadow-[0_0_7px_rgba(251,191,36,0.9)]" : "");
    const giftPin = (idx === 0 && walkGiftReady) ? `<span class="absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#FFF0C8] to-[#FAD9E6] border border-[#DF8EAA] text-[#7A2044] text-[10px] font-black shadow animate-bounce whitespace-nowrap">🎁 點我收禮</span>` : "";
    const crownPin = "";
    return `
      <div data-minipet-id="${pet.id}" class="cottage-minipet cottage-waddling cursor-pointer select-none" title="${dName}（點我互動！）"
           style="position:absolute; left:${spot.left}%; bottom:${spot.bottom}%; width:${widthPct}; z-index:${spot.z}; animation-delay:${idx * 0.45}s;">
        ${giftPin || crownPin}
        <img referrerpolicy="no-referrer" src="${pet.img}" alt="${dName}" class="w-full h-auto object-contain sprite-cutout ${glowCls}" />
      </div>
    `;
  }).join("");

  // 準備小屋內原地快速換裝列（經典＋所有已擁有主題造型）
  const ownedHonorSet = new Set(state.ownedHonorItems || []);
  const curSkinKey = state.activeSkin || "default";
  const bInfoNow = (typeof getBondInfo === "function") ? getBondInfo(state.bondExp || 0) : { lv: 1, ultBonus: 0, starPct: 0 };
  const bgObjPos = (curBgObj && curBgObj.id === "bg_camping") ? "22% 100%" : "50% 100%";
  const isNightArt = curBgObj && ["bg_camping", "bg_star_balcony", "bg_pajama"].includes(curBgObj.id);
  const nowHr = new Date().getHours();
  const todOverlayCls = (isNightArt || (state.activeWeather && state.activeWeather !== "none"))
    ? ""
    : ((nowHr >= 17 && nowHr < 19) ? "cottage-tod-sunset" : ((nowHr >= 19 || nowHr < 6) ? "cottage-tod-night" : ""));
  const snkSt = getCottageSnackState();
  const snkFull = snkSt.freeUsed && (snkSt.paidCount || 0) >= 3;
  const snkLabel = !snkSt.freeUsed ? "🍮 免費布丁" : (snkFull ? "🍮 吃飽囉" : `🍮 餵點心 (${3 - (snkSt.paidCount || 0)})`);
  const snkBtnCls = !snkSt.freeUsed
    ? "sanrio-btn px-2.5 py-1.5 rounded-full bg-[#FCE1EC] hover:bg-[#F8CEE0] border border-[#E5A7BE] text-[#7A2044] text-[11px] font-black whitespace-nowrap shrink-0 shadow-xs"
    : (snkFull
        ? "px-2.5 py-1.5 rounded-full bg-stone-100 border border-stone-200 text-stone-400 text-[11px] font-black whitespace-nowrap shrink-0"
        : "sanrio-btn px-2.5 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-[11px] font-black whitespace-nowrap shrink-0");
  const playerTitleTxt = (typeof getComposedTitleText === "function") ? getComposedTitleText() : "知識小冒險家";
  const todayFmt = getTodayStr().replace(/-/g, "/");

  showModal("🏠 小屋與樂園", `
    ${getHomeHubBar("shop")}
    <div class="space-y-2 mt-2">
      <div class="-mx-3 sm:-mx-5">
        <div id="cottage-room-tabs-wrap" class="${cottagePolaroidMode ? "hidden" : ""}">${roomTabsHtml}</div>
        <div id="cottage-polaroid-shell" class="relative ${cottagePolaroidMode ? "cottage-polaroid-on" : ""}">
          <div id="cottage-stage" class="relative w-full cottage-stage-32 overflow-hidden ${cottagePolaroidMode ? "rounded-xl border border-pink-200" : "border-y-2 border-pink-300"} bg-amber-50 select-none ${(!furnLocked && window._cottageHideBuddies) ? "cottage-hide-buddies" : ""}">
            <div id="cottage-pet-bubble" class="hidden pointer-events-none absolute top-11 left-1/2 -translate-x-1/2 z-[75] bg-white/95 border-2 border-pink-400 rounded-2xl px-3.5 py-1.5 text-xs sm:text-sm font-black text-pink-600 shadow-lg w-max max-w-[92%] text-center leading-snug break-words"></div>
            <div id="cottage-handover-toast" class="hidden pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 z-[78] bg-white/95 border-2 border-pink-300 rounded-full px-4 py-1.5 text-sm font-black text-pink-800 shadow-lg w-max max-w-[95%] text-center whitespace-nowrap truncate transition-opacity duration-700"></div>
            <img referrerpolicy="no-referrer" src="${activeBgUrl}" style="object-position:${bgObjPos};" class="w-full h-full object-cover pointer-events-none" alt="冒險小屋" />
            ${todOverlayCls ? `<div class="absolute inset-0 pointer-events-none z-[3] ${todOverlayCls}"></div>` : ""}
            ${wallArtObj ? `
              <div id="cottage-wall-frame" title="${furnLocked ? "點擊欣賞：" + wallArtObj.title : "點擊欣賞・按住拖曳移動位置"}" style="left:${wallArtPos.left}%; top:${wallArtPos.top}%; width:${wallArtW}%; touch-action:none;" class="absolute aspect-[4/3] z-[12] rounded-lg border-[3px] border-amber-200 bg-white p-0.5 shadow-md ${furnLocked ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}">
                <img referrerpolicy="no-referrer" src="${wallArtObj.img}" alt="${wallArtObj.title}" class="w-full h-full object-cover bg-white rounded-[4px] pointer-events-none" />
              </div>
            ` : ""}
            ${previewItem ? `
              <div id="cottage-preview-pill" class="absolute top-2 left-1/2 -translate-x-1/2 z-[70] flex items-center gap-2 bg-white/95 border-2 border-pink-300 rounded-full px-3 py-1 shadow text-xs font-black text-pink-700 whitespace-nowrap">
                <span>✨ 預覽：${previewItem.name}</span>
                <button id="btn-stop-preview" class="text-stone-400 hover:text-rose-600 font-black">✕</button>
              </div>
            ` : ""}
            ${placedHtml}
            ${miniPetsStageHtml}
            ${weatherOverlayHtml}
            <button id="btn-cottage-chalkboard" title="小夥伴的誇獎留言板" aria-label="留言板" class="cottage-corner-icon absolute top-2 left-2 z-[65] ${cottagePolaroidMode ? "hidden" : ""}"><img src="./assets/images/icon_cottage_chalkboard.webp" alt="留言板" class="w-8 h-8 object-contain pointer-events-none" onerror="this.outerHTML='🪧'" /></button>
            <button id="btn-cottage-weather" title="切換小屋天氣魔法球" aria-label="天氣球" class="cottage-corner-icon absolute top-2 right-11 z-[65] ${cottagePolaroidMode ? "hidden" : ""}"><img src="./assets/images/icon_cottage_weather.webp" alt="天氣球" class="w-8 h-8 object-contain pointer-events-none" onerror="this.outerHTML='🔮'" /></button>
            <button id="btn-cottage-polaroid" title="${cottagePolaroidMode ? "退出拍立得模式" : "小屋拍立得純淨模式"}" aria-label="拍照模式" class="cottage-corner-icon absolute top-2 right-2 z-[65]">${cottagePolaroidMode ? "✕" : `<img src="./assets/images/icon_cottage_polaroid.webp" alt="拍立得" class="w-8 h-8 object-contain pointer-events-none" onerror="this.outerHTML='📷'" />`}</button>
            <button id="btn-cottage-mailbox" title="小夥伴的小信箱" aria-label="小信箱" class="cottage-corner-icon absolute bottom-2 left-2 z-[65] ${cottagePolaroidMode ? "hidden" : ""}"><img src="./assets/images/icon_cottage_mailbox.webp" alt="小信箱" class="w-8 h-8 object-contain pointer-events-none" onerror="this.outerHTML='📬'" />${(() => { const _mc = (typeof getUnreadMailboxCount === "function") ? getUnreadMailboxCount() : 0; return _mc > 0 ? `<span class="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-[10px] font-black flex items-center justify-center shadow animate-bounce border border-[#EA9AA8]">${_mc}</span>` : ""; })()}</button>
            <button id="btn-cottage-showcase" title="打開星光展示櫃" aria-label="星光展示櫃" class="cottage-corner-icon absolute bottom-2 right-11 z-[65] ${cottagePolaroidMode ? "hidden" : ""}"><img src="./assets/images/icon_cottage_showcase.webp?v=6.22.0" alt="展示櫃" class="w-8 h-8 object-contain pointer-events-none" onerror="this.outerHTML='🏆'" /></button>
            <button id="btn-cottage-pocket" title="打開魔法寶箱" aria-label="魔法寶箱" class="cottage-corner-icon absolute bottom-2 right-2 z-[65] ${cottagePolaroidMode ? "hidden" : ""}"><img src="${ASSETS.iconMagicChest}" alt="魔法寶箱" class="w-8 h-8 object-contain pointer-events-none" /></button>
          ${(() => {
            const mkCotHero = (domId, hid, posObj, extraTitle = "") => {
              const wPct = (typeof getCottageHeroWidthPct === "function") ? getCottageHeroWidthPct(hid) : 21;
              const isFly = (hid === "cinnamon");
              const shadowHtml = isFly
                ? `<div class="cottage-fly-shadow"></div>`
                : `<div class="cottage-ground-shadow"></div>`;
              const bodyHtml = isFly
                ? `<div class="cottage-cinnamon-hover relative w-full h-full">${renderHeroLayersHtml(hid, previewItem)}</div>`
                : renderHeroLayersHtml(hid, previewItem);
              return `
          <div id="${domId}" data-hero-id="${hid}" class="cottage-walker pet-draggable absolute aspect-square" style="width:${wPct}%; left:${posObj.left}%; bottom:${posObj.bottom}%; z-index:${calcDepthZ(posObj.bottom)};"${extraTitle}>
            ${shadowHtml}
            <div class="pet-inner relative w-full h-full" style="transform:scaleX(${posObj.face});">
              ${bodyHtml}
            </div>
          </div>`;
            };
            return mkCotHero("cottage-pet-lead", leadId, cottagePos.lead)
              + mkCotHero("cottage-pet-partner", partnerId, cottagePos.partner)
              + (partner2Id ? mkCotHero("cottage-pet-third", partner2Id, cottagePos.third, ' title="點我或拖曳互動！"') : "");
          })()}
          </div>
          <div id="cottage-polaroid-caption" class="${cottagePolaroidMode ? "flex" : "hidden"} absolute bottom-2 left-3 right-3 items-center justify-between gap-2 text-[10.5px] font-black text-pink-800">
            <span class="truncate">${curBgObj.name}・${playerTitleTxt}</span>
            <span class="text-pink-500 shrink-0">${todayFmt}</span>
          </div>
        </div>
      </div>
      <div id="cottage-companion-quiz-host" class="hidden"></div>
      <div id="cottage-onboard-banner" class="hidden p-3 rounded-2xl bg-gradient-to-br from-amber-50 via-pink-50 to-sky-50 border-2 border-pink-300 shadow-sm space-y-2">
        <div class="flex items-start justify-between gap-2">
          <div class="text-xs sm:text-sm font-black text-pink-800 leading-relaxed">
            ${renderWatercolorTextHtml("🐾 這裡是我們的秘密基地！可以摸摸我們、餵免費布丁、擺喜歡的家具；去外面冒險完，隨時都可以再一起回來這裡休息喔！", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}
          </div>
          <button id="btn-onboard-banner-close" type="button" class="text-stone-400 hover:text-stone-600 font-black text-sm shrink-0 px-1" aria-label="關閉引導">✕</button>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <button id="btn-onboard-cottage-speak" type="button" class="sanrio-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-black">${renderWatercolorTextHtml("🔊 聽布丁狗唸給我聽", "w-3.5 h-3.5 inline-block object-contain shrink-0")}</button>
          <span class="text-[11px] font-bold text-pink-700">${renderWatercolorTextHtml("試著點點「🍮 免費布丁」或摸摸小狗吧！", "w-3.5 h-3.5 inline-block object-contain align-[-2px] shrink-0")}</span>
        </div>
        <button id="btn-onboard-back-map" type="button" class="sanrio-btn w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FCE1EC] via-[#FFE9D6] to-[#FDECC8] hover:from-[#F8D0E0] hover:to-[#FBE0AD] border-2 border-[#E5A7BE] text-[#7A2346] text-xs sm:text-sm font-black shadow-xs inline-flex items-center justify-center gap-1.5">
          ${renderWatercolorTextHtml("🗺️ 跟小夥伴出發去冒險！", "w-4 h-4 inline-block object-contain shrink-0")}
        </button>
      </div>
      <div id="cottage-lower-wrap" class="space-y-3">
      ${(() => {
        const wish = ensurePetWishState();
        const dogNm = getSouvenirWishPetName(wish.petId);
        if (wish.claimed) return "";
        const _wPetEmb = renderSouvenirWishPetEmblemHtml(wish.petId);
        const _wFoodIc = renderSouvenirWishFoodIconHtml(wish);
        const _wWc = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0") : s;
        if (wish.fulfilled) {
          return `<button id="btn-claim-souvenir" class="sanrio-btn w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#FFF0C8] via-[#FAD9E6] to-[#FCE4CE] hover:from-[#FDE6B0] hover:to-[#F6C8DB] border-2 border-[#DF8EAA] text-[#7A2044] text-xs font-black shadow-xs flex items-center justify-between gap-2 animate-pulse"><span class="inline-flex items-center flex-wrap gap-0.5">${_wPetEmb}<span>帶回</span>${_wFoodIc}<span>${escapeHtmlSafe(wish.itemEn)} 給${escapeHtmlSafe(dogNm)}！</span></span><span class="px-2.5 py-0.5 rounded-full bg-white/95 border border-[#E5A7BE] text-[#8E2A54] text-[10px] shrink-0 whitespace-nowrap">${_wWc("領 +3⭐")}</span></button>`;
        }
        if (wish.accepted) {
          return `<div class="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2.5"><div class="min-w-0 flex-1 text-left"><div class="text-[11px] font-black text-amber-900">${_wPetEmb}${escapeHtmlSafe(dogNm)}的小心願：</div><div class="text-xs font-bold text-stone-700 mt-0.5">過 1 關帶回 ${_wFoodIc}${escapeHtmlSafe(wish.itemEn)}</div></div><button id="btn-wish-go-map" class="sanrio-btn shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7A2346] text-xs font-black shadow-xs">${_wWc("⚔️ 出發")}</button></div>`;
        }
        return `<button id="btn-accept-souvenir" class="sanrio-btn w-full py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 flex items-center justify-between gap-2.5 text-left"><div class="min-w-0 flex-1"><div class="text-[11px] font-black text-amber-900">${_wPetEmb}${escapeHtmlSafe(dogNm)}的小心願：</div><div class="text-xs font-bold text-stone-700 mt-0.5">想吃 ${_wFoodIc}${escapeHtmlSafe(wish.itemEn)}，去過 1 關帶給我嗎？</div></div><span class="shrink-0 whitespace-nowrap px-3 py-1 rounded-full bg-[#FFF0C2] border-2 border-[#E0B562] text-[#6E3B09] text-xs font-black shadow-2xs">好呀！</span></button>`;
      })()}

      <div class="grid grid-cols-5 gap-1.5 py-0.5">
        <button id="btn-cottage-quick-snack" type="button" class="sanrio-btn py-1.5 px-0.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 leading-tight ${!snkSt.freeUsed ? "bg-gradient-to-b from-[#FFF3E6] to-[#FDE8EF] border-2 border-[#E99CB3] text-[#781E3E] shadow-xs" : (snkFull ? "bg-stone-100/90 border border-stone-200 text-stone-400" : "bg-[#FFFDF9] hover:bg-rose-50/70 border-2 border-[#EED3DC] text-[#66263A]")}">
          <img src="./assets/images/icon_cot_pudding.webp" alt="" class="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0" />
          <span class="text-xs sm:text-[13px] font-black whitespace-nowrap">${!snkSt.freeUsed ? "免費布丁" : (snkFull ? "吃飽囉" : `點心(${3 - (snkSt.paidCount || 0)})`)}</span>
        </button>
        ${(() => {
          const allPetsOwned = (typeof MINI_PETS !== "undefined") && Object.keys((state && state.ownedMiniPets) || {}).length >= MINI_PETS.length;
          const showPetIcon = allPetsOwned && !eggNow;
          const shortLbl = showPetIcon ? "寵物" : (eggBtnLabel.replace(/^🥚\s*/, "").replace(/^✨\s*/, "").slice(0, 6) || "寵物蛋");
          return `
        <button id="btn-cottage-to-egg" type="button" class="sanrio-btn py-1.5 px-0.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 leading-tight ${eggBtnCls.includes("animate-") ? "bg-gradient-to-b from-[#FFF4D6] to-[#FDE4B8] border-2 border-[#E3AD54] text-[#5C3406] shadow-xs animate-pulse" : "bg-[#FFFDF9] hover:bg-amber-50/70 border-2 border-[#E6C792] text-[#5E3810]"}">
          <img src="./assets/images/icon_cot_pet.webp" alt="" class="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0" />
          <span class="text-xs sm:text-[13px] font-black whitespace-nowrap">${shortLbl}</span>
        </button>`;
        })()}
        <button id="btn-cottage-to-wardrobe" type="button" class="sanrio-btn py-1.5 px-0.5 rounded-2xl bg-[#FFFDF9] hover:bg-pink-50/70 border-2 border-[#EAC2CF] text-[#66263A] flex flex-col items-center justify-center gap-0.5 leading-tight shadow-2xs">
          <img src="./assets/images/icon_cot_wardrobe.webp" alt="" class="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0" />
          <span class="text-xs sm:text-[13px] font-black whitespace-nowrap">衣櫃</span>
        </button>
        <button id="btn-cottage-zh-helper" type="button" class="sanrio-btn py-1.5 px-0.5 rounded-2xl bg-[#FFFDF9] hover:bg-amber-50/70 border-2 border-[#E6CA9B] text-[#5C3A0F] flex flex-col items-center justify-center gap-0.5 leading-tight shadow-2xs">
          <img src="./assets/images/icon_cot_dict.webp" alt="" class="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0" />
          <span class="text-xs sm:text-[13px] font-black whitespace-nowrap">小字典</span>
        </button>
        <button id="btn-cottage-tw-food" type="button" class="sanrio-btn py-1.5 px-0.5 rounded-2xl bg-[#FFFDF9] hover:bg-amber-50/70 border-2 border-[#DFBE9C] text-[#543214] flex flex-col items-center justify-center gap-0.5 leading-tight shadow-2xs">
          <img src="./assets/images/icon_cot_library.webp" alt="" class="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0" />
          <span class="text-xs sm:text-[13px] font-black whitespace-nowrap">圖書館</span>
        </button>
      </div>

      ${(!cottagePolaroidMode && cottageFurnWorkshopHtml) ? cottageFurnWorkshopHtml : ""}
      ${(!furnLocked && !cottagePolaroidMode && shopTab === "room") ? (() => {
        const ownedFurnStrip = SHOP_ITEMS.filter(it => it.type === "furniture" && (state.ownedItems || []).includes(it.id));
        if (!ownedFurnStrip.length) return "";
        return `
          <div class="px-2.5 py-2 rounded-2xl bg-[#FFF9EE] border-2 border-[#ECD5A6] shadow-2xs">
            <div class="flex items-center justify-between gap-2 mb-2">
              <div class="text-xs font-black text-amber-900 truncate">${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml("⚡ 快速擺放列（點一下放進或收起）", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0") : "⚡ 快速擺放列（點一下放進或收起）"}</div>
              <button id="btn-quick-lock-furn" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-[#EAE0FA] hover:bg-[#DDD0F7] border border-[#B99BE2] text-[#4C2A78] text-[11px] font-black inline-flex items-center gap-1 shadow-2xs whitespace-nowrap">
                <img src="./assets/images/icons/icon_ui_lock.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0" /><span>完成並鎖定</span>
              </button>
            </div>
            <div class="flex items-center gap-2 overflow-x-auto pb-1" style="scrollbar-width:thin;">
              ${ownedFurnStrip.map(it => {
                const pl = (state.placedFurniture || []).includes(it.id);
                return `<button type="button" data-quick-furn="${it.id}" title="${escapeHtmlSafe(it.name || "")}" class="quick-furn-btn sanrio-btn relative shrink-0 w-14 h-14 rounded-2xl border-2 flex items-center justify-center transition-all ${pl ? "bg-[#E6F7EE] border-[#79C7A6] shadow-2xs" : "bg-white border-pink-200 hover:bg-pink-50/60"}"><img src="${it.img}" alt="${escapeHtmlSafe(it.name || "")}" class="w-10 h-10 object-contain shrink-0 pointer-events-none" /><span class="absolute -top-1 -right-1 w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center border shadow-2xs ${pl ? "bg-[#C7EEDB] border-[#66B994] text-[#16543E]" : "bg-[#FFF0F6] border-[#E7B5C8] text-[#8E2A4A]"}">${pl ? "✓" : "+"}</span></button>`;
              }).join("")}
            </div>
          </div>`;
      })() : ""}
      ${cottageRoomExtrasHtml}

      <button id="btn-cottage-afternoon-tea" type="button" class="sanrio-btn w-full py-1.5 px-3 rounded-2xl bg-[#FFFDF9] hover:bg-rose-50/70 border-2 border-[#EED3DC] flex items-center justify-between gap-2 shadow-2xs">
        <span class="inline-flex items-center gap-1.5 text-sm font-black text-[#7C3E4F]"><img src="./assets/images/icon_cot_tea.webp" alt="" class="w-6 h-6 object-contain shrink-0" /><span>特別下午茶館</span></span>
        <span class="text-sm font-black text-amber-700">${(state.afternoonTeaCollected || []).length}/${state.cinnamonUnlocked ? 18 : 12} 篇 ▸</span>
      </button>
      ${typeof buildSecretBaseBannerHtml === "function" ? buildSecretBaseBannerHtml() : ""}

      <div id="btn-toggle-cottage-bonus" class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-pink-50 to-sky-50 border border-pink-200 text-[13.5px] sm:text-sm font-bold text-stone-700 cursor-pointer select-none">
        <div class="flex items-center justify-between gap-2">
          <div id="cottage-bonus-summary-txt" class="font-black text-pink-700 truncate">${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml(`💗 星光友誼 ${bInfoNow.lv} 級・${bInfoNow.title}`) : `💗 星光友誼 ${bInfoNow.lv} 級・${bInfoNow.title}`}</div>
          <span id="cottage-bonus-arrow" class="text-pink-500 font-black shrink-0">${cottageBonusOpen ? "▴" : "▾"}</span>
        </div>
        <div id="cottage-bonus-detail" class="${cottageBonusOpen ? "" : "hidden"} mt-2 pt-2 border-t border-pink-200/70 space-y-2">
          ${(() => {
            const prevReq = bInfoNow.req || 0;
            const pctB = bInfoNow.nextReq ? Math.min(100, Math.max(0, Math.round(((bInfoNow.pts - prevReq) / Math.max(1, bInfoNow.nextReq - prevReq)) * 100))) : 100;
            const progLabel = bInfoNow.nextReq ? `${bInfoNow.pts} / ${bInfoNow.nextReq}` : `滿級！再 ${bInfoNow.toNextGift} 點送 +${BOND_OVERFLOW_STAR_GIFT}⭐`;
            return `
              <div class="p-3 rounded-2xl bg-white/90 border border-pink-200/90 space-y-1.5">
                <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
                  <span class="font-black text-pink-800">${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml(`${bInfoNow.title}（${bInfoNow.lv} 級）`, "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5") : `${bInfoNow.title}（${bInfoNow.lv} 級）`}</span>
                  <span class="font-black text-stone-600">${progLabel}</span>
                </div>
                <div class="w-full h-2.5 rounded-full bg-pink-100 overflow-hidden">
                  <div class="h-full rounded-full bg-gradient-to-r from-pink-400 to-amber-400" style="width:${pctB}%"></div>
                </div>
                <div class="text-xs font-bold text-pink-900 leading-snug">${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml(`✨ 友誼祝福：大招 +${bInfoNow.ultBonus}・過關星星 +${bInfoNow.starPct}%${bInfoNow.snackRebate > 0 ? `・點心回饋 +${bInfoNow.snackRebate}⭐` : ""}`, "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5") : `✨ 友誼祝福：大招 +${bInfoNow.ultBonus}・過關星星 +${bInfoNow.starPct}%${bInfoNow.snackRebate > 0 ? `・點心回饋 +${bInfoNow.snackRebate}⭐` : ""}`}</div>
              </div>`;
          })()}
          <div class="grid grid-cols-3 gap-2 text-xs font-black text-amber-950">
            <div class="px-2 py-2 rounded-2xl bg-white/90 border border-amber-200 flex items-center justify-center gap-1.5 shadow-2xs"><img src="./assets/images/icons/icon_train_attack.webp" alt="" class="w-4 h-4 object-contain shrink-0" /><span>攻 +${cbShop.atkBonus}</span></div>
            <div class="px-2 py-2 rounded-2xl bg-white/90 border border-amber-200 flex items-center justify-center gap-1.5 shadow-2xs">${renderStickerIconHtml("🌟", "w-4 h-4 object-contain shrink-0")}<span>大招 +${cbShop.ultBonus}</span></div>
            <div class="px-2 py-2 rounded-2xl bg-white/90 border border-amber-200 flex items-center justify-center gap-1.5 shadow-2xs">${renderStickerIconHtml("🛡️", "w-4 h-4 object-contain shrink-0")}<span>護盾 +${cbShop.startShieldBonus}</span></div>
            <div class="px-2 py-2 rounded-2xl bg-white/90 border border-amber-200 flex items-center justify-center gap-1.5 shadow-2xs">${renderStickerIconHtml("💡", "w-4 h-4 object-contain shrink-0")}<span>提示 +${cbShop.hintBonus}</span></div>
            <div class="px-2 py-2 rounded-2xl bg-white/90 border border-amber-200 flex items-center justify-center gap-1.5 shadow-2xs">${renderStickerIconHtml("⭐", "w-4 h-4 object-contain shrink-0")}<span>星 +${cbShop.starPct}%</span></div>
            <div class="px-2 py-2 rounded-2xl bg-white/90 border border-amber-200 flex items-center justify-center gap-1.5 shadow-2xs">${renderStickerIconHtml("🏡", "w-4 h-4 object-contain shrink-0")}<span>經驗 +${cbShop.expPct}%</span></div>
          </div>
          ${(cbShop.cottageTouchStars || cbShop.wandSet || cbShop.shieldSet) ? `
            <div class="flex flex-wrap items-center gap-1.5 text-xs font-black">
              ${cbShop.cottageTouchStars ? (() => {
                const td = getTodayStr();
                const usedT = (state.petTouch && state.petTouch.date === td) ? (state.petTouch.count || 0) : 0;
                const clrT = !!(state.daily && state.daily.date === td && (state.daily.clearCnt || 0) >= 1);
                return `<span id="cottage-touch-pill" class="px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-black inline-flex items-center gap-1">${renderStickerIconHtml("💕", "w-4 h-4 object-contain")}今日互動 ${usedT}/3（+${clrT ? 5 : 3}⭐/次）</span>`;
              })() : ""}
              ${cbShop.wandSet ? `<span class="px-2.5 py-1 rounded-full bg-pink-50 border border-pink-200 text-pink-700 font-black inline-flex items-center gap-1">${renderStickerIconHtml("👑", "w-4 h-4 object-contain")}3杖套裝</span>` : ""}
              ${cbShop.shieldSet ? `<span class="px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-700 font-black inline-flex items-center gap-1">${renderStickerIconHtml("🛡️", "w-4 h-4 object-contain")}3盾套裝</span>` : ""}
            </div>` : ""}
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-pink-100 text-xs font-black">
            <span class="px-2 py-1.5 rounded-2xl text-center leading-tight flex items-center justify-center gap-1 ${cbShop.purinAccSet ? "bg-[#FDE9B8] text-[#6E450A] border border-[#E3B86A]" : "bg-amber-50 text-amber-900 border border-amber-200"}">${renderStickerIconHtml("🍮", "w-4 h-4 object-contain shrink-0")}<span class="truncate">布丁狗 ${cbShop.purinAccCnt}/3${cbShop.purinAccSet ? " ✓" : ""}</span></span>
            <span class="px-2 py-1.5 rounded-2xl text-center leading-tight flex items-center justify-center gap-1 ${cbShop.pochaccoAccSet ? "bg-[#DCF0FC] text-[#1A5276] border border-[#96CBEB]" : "bg-sky-50 text-sky-900 border border-sky-200"}"><img src="./assets/images/icons/icon_emblem_pochacco.webp" alt="" class="w-4 h-4 object-contain shrink-0" /><span class="truncate">帕恰狗 ${cbShop.pochaccoAccCnt}/3${cbShop.pochaccoAccSet ? " ✓" : ""}</span></span>
            ${hasCinnShop ? `<span class="px-2 py-1.5 rounded-2xl text-center leading-tight flex items-center justify-center gap-1 ${cbShop.cinnamonAccSet ? "bg-[#D8F3F8] text-[#145B6E] border border-[#8FD4E3]" : "bg-cyan-50 text-cyan-900 border border-cyan-200"}"><img src="./assets/images/icons/icon_emblem_cinnamon.webp" alt="" class="w-4 h-4 object-contain shrink-0" /><span class="truncate">大耳狗 ${cbShop.cinnamonAccCnt}/3${cbShop.cinnamonAccSet ? " ✓" : ""}</span></span>` : ""}
            ${hasCinnShop && cbShop.cinnamonSwordSet ? `<span class="px-2 py-1.5 rounded-2xl text-center leading-tight flex items-center justify-center gap-1 bg-[#E4E7FA] text-[#353C80] border border-[#B2B9EB]"><img src="./assets/images/icons/icon_train_attack.webp" alt="" class="w-4 h-4 object-contain shrink-0" /><span class="truncate">3劍套裝 ✓</span></span>` : ""}
            <span class="px-2 py-1.5 rounded-2xl text-center leading-tight flex items-center justify-center gap-1 ${cbShop.sharedHatSet ? "bg-[#FCE2EE] text-[#8F2652] border border-[#E69EBD]" : "bg-pink-50 text-pink-900 border border-pink-200"}">${renderStickerIconHtml("👑", "w-4 h-4 object-contain shrink-0")}<span class="truncate">共用帽 ${cbShop.sharedHatCnt}/2${cbShop.sharedHatSet ? " ✓+10⭐" : ""}</span></span>
            <span class="px-2 py-1.5 rounded-2xl text-center leading-tight flex items-center justify-center gap-1 ${cbShop.furnSet6 ? "bg-[#DDF5E8] text-[#1D5E3F] border border-[#92D6B4]" : (cbShop.furnSet3 ? "bg-emerald-100 text-emerald-900 border border-emerald-300" : "bg-stone-100 text-stone-700 border border-stone-200")}">${renderStickerIconHtml("🛋️", "w-4 h-4 object-contain shrink-0")}<span class="truncate">家具 ${cbShop.shopFurnCnt}/6${cbShop.furnSet6 ? " ✓特價" : (cbShop.furnSet3 ? " ✓+3%" : "")}</span></span>
            <span class="px-2 py-1.5 rounded-2xl text-center leading-tight flex items-center justify-center gap-1 ${cbShop.honorSkinSet4 ? "bg-[#EFE3FA] text-[#5B2C82] border border-[#C9A8E6]" : "bg-purple-50 text-purple-900 border border-purple-200"}">${renderStickerIconHtml("👗", "w-4 h-4 object-contain shrink-0")}<span class="truncate">訂製 ${cbShop.paidHonorSkinCnt}/4${cbShop.honorSkinSet4 ? " ✓" : ""}</span></span>
          </div>
        </div>
      </div>
      <div class="rounded-2xl border-2 border-pink-200/90 bg-white/90 overflow-hidden">
        <div class="w-full px-2.5 py-2 bg-gradient-to-r from-pink-50/90 via-white to-amber-50/90 flex items-center justify-between gap-1.5">
          <button id="btn-toggle-cottage-decor" type="button" class="flex-1 min-w-0 py-0.5 px-0.5 flex items-center justify-between gap-1.5 text-left">
            <span class="text-sm font-black text-pink-800 inline-flex items-center gap-1.5 truncate"><img src="./assets/images/icons/icon_cot_sofa.webp" alt="" class="w-5 h-5 object-contain shrink-0" /><span class="truncate">佈置小屋・換角色與家具</span></span>
            <span id="cottage-decor-arrow" class="text-sm font-black text-pink-500 shrink-0 whitespace-nowrap">${cottageDecorOpen ? "收合 ▴" : "展開 ▾"}</span>
          </button>
          ${furnLocked ? `<button id="btn-quick-unlock-furn" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-[#FFF4D6] hover:bg-[#FDE8B4] border border-[#E3C17A] text-[#6E3B09] text-[11px] font-black inline-flex items-center gap-1 whitespace-nowrap shadow-2xs"><img src="./assets/images/icons/icon_ui_lock.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0" /><span>解鎖擺放</span></button>` : ""}
        </div>
        <div id="cottage-decor-panel" class="${cottageDecorOpen ? "" : "hidden"} p-2.5 pt-2 border-t border-pink-100 space-y-2.5">
          <div class="grid grid-cols-3 gap-1.5">${shopTabsHtml}</div>
          <div class="space-y-2">${shopTab === "bg" ? bgThemesHtml : (shopTab === "bag" ? bagHtml : itemsHtml)}</div>
        </div>
      </div>
      </div>
    </div>
  `, true, { fullScreen: true, closeLabel: "🗺️ 返回地圖", onClose: () => { window._cottageCompanionQuizActive = false; if (typeof syncCottageHoppingPartner === "function") syncCottageHoppingPartner(null); const mh = document.getElementById("modal-card-header"); if (mh) mh.classList.remove("hidden"); const mb = document.getElementById("modal-body"); if (mb) mb.style.padding = ""; if (typeof showCottageHandoverToast === "function") showCottageHandoverToast(""); } });
  if (_savedCottageScroll > 0) {
    const _mbRestore = document.getElementById("modal-body");
    if (_mbRestore) {
      _mbRestore.scrollTop = _savedCottageScroll;
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          const _mbRaf = document.getElementById("modal-body");
          if (_mbRaf) _mbRaf.scrollTop = _savedCottageScroll;
        });
      }
    }
  }

  window._cottageCompanionQuizActive = false;
  const btnCotZh = document.getElementById("btn-cottage-zh-helper");
  if (btnCotZh) btnCotZh.addEventListener("click", () => { SFX.click(); if (typeof openZhHelperModal === "function") openZhHelperModal({ fromCottage: true }); });
  const btnCotFood = document.getElementById("btn-cottage-tw-food");
  if (btnCotFood) btnCotFood.addEventListener("click", () => { SFX.click(); if (typeof openThemePokedexHubModal === "function") openThemePokedexHubModal({ fromCottage: true }); else if (typeof openTaiwanFoodFromCottage === "function") openTaiwanFoodFromCottage(); });
  const btnCotMail = document.getElementById("btn-cottage-mailbox");
  if (btnCotMail) btnCotMail.addEventListener("click", (ev) => {
    ev.stopPropagation();
    SFX.click();
    if (typeof captureCottagePostcardDataUrl === "function") { captureCottagePostcardDataUrl(200000).catch(() => {}); }
      if (typeof openMailboxModal === "function") openMailboxModal({ fromCottage: true });
  });
  const btnCotPocket = document.getElementById("btn-cottage-pocket");
  if (btnCotPocket) btnCotPocket.addEventListener("click", (ev) => {
    ev.stopPropagation();
    SFX.click();
    if (typeof openMagicPocketModal === "function") openMagicPocketModal({ fromCottage: true });
  });
  bindHomeHubBar();
  window._cottageEnteredAt = Date.now();
  if (typeof syncFriendMailboxFromCloud === "function") syncFriendMailboxFromCloud(false).catch(() => {});
  window._cottageLastUserInteractAt = Date.now();
  window._cottageSessionTouchCount = 0;
  window._cottageComfortShownCount = 0;
  if (window._cottageOnboardWelcomePending) {
    window._cottageOnboardWelcomePending = false;
    const obBanner = document.getElementById("cottage-onboard-banner");
    const snkBtnEl = document.getElementById("btn-cottage-quick-snack");
    const leadEl = document.getElementById("cottage-pet-lead");
    const clearNudge = () => {
      if (snkBtnEl) snkBtnEl.classList.remove("cottage-onboard-nudge");
      if (leadEl) leadEl.classList.remove("cottage-onboard-nudge");
    };
    if (obBanner) obBanner.classList.remove("hidden");
    if (snkBtnEl && !snkSt.freeUsed) {
      snkBtnEl.classList.add("cottage-onboard-nudge");
      snkBtnEl.addEventListener("click", clearNudge, { once: true });
    }
    if (leadEl) {
      leadEl.classList.add("cottage-onboard-nudge");
      leadEl.addEventListener("pointerdown", clearNudge, { once: true });
    }
    const obSpk = document.getElementById("btn-onboard-cottage-speak");
    if (obSpk) {
      obSpk.addEventListener("click", () => {
        SFX.click();
        if (typeof speakText === "function") speakText("這裡是我們的秘密基地！可以摸摸我們、餵免費布丁、擺喜歡的家具；去外面冒險完，隨時都可以再一起回來這裡休息喔！");
      });
    }
    const obClose = document.getElementById("btn-onboard-banner-close");
    if (obClose) {
      obClose.addEventListener("click", () => {
        SFX.click();
        clearNudge();
        if (obBanner) obBanner.classList.add("hidden");
      });
    }
    const obMap = document.getElementById("btn-onboard-back-map");
    if (obMap) {
      obMap.addEventListener("click", () => {
        SFX.click();
        clearNudge();
        closeModal(true);
      });
    }
    setTimeout(() => {
      if (!cottageWalkActive) return;
      ["cottage-pet-lead", "cottage-pet-partner"].forEach((pid) => {
        const pEl = document.getElementById(pid);
        if (pEl) spawnFloatingCottageFx(pEl, "heartPink");
      });
      showCottageBubble("🐾 這裡是我們的秘密基地！摸摸我們或餵免費布丁吧～");
    }, 420);
  }
  if (state.justReturnedFromBattle && state.justReturnedFromBattle.at && (Date.now() - state.justReturnedFromBattle.at) < 600000 && !state.pendingBondBubble) {
    const retInfo = state.justReturnedFromBattle;
    delete state.justReturnedFromBattle;
    saveState();
    setTimeout(() => {
      if (!cottageWalkActive) return;
      ["cottage-pet-lead", "cottage-pet-partner", "cottage-pet-third"].forEach((pid, idx) => {
        const pEl = document.getElementById(pid);
        if (pEl) spawnFloatingCottageFx(pEl, (retInfo.result === "win" && idx % 2 === 1) ? "starGold" : "heartPink");
      });
      if (retInfo.result === "win") {
        const msg = retInfo.streak >= 2
          ? `🎉 歡迎凱旋！已經 ${retInfo.streak} 連勝了好帥氣～快進來休息一下！`
          : "🎉 歡迎回來！剛才的冒險辛苦了，摸摸我們放鬆一下吧～";
        showCottageBubble(msg);
      } else {
        window._cottageComfortShownCount = 1;
        const msg = retInfo.fastWrong
          ? "🫂 歡迎回來～是不是有點累了？先放慢腳步跟我們靠在一起吧！"
          : "🫂 歡迎回來～剛才那關辛苦你了，先來我旁邊 relax（放鬆）一下喔！";
        showCottageBubble(msg);
      }
    }, 450);
  }
  startCottageWalk();
  if (state && state.pendingBondBubble) {
    const bMsg = state.pendingBondBubble;
    state.pendingBondBubble = "";
    saveState();
    setTimeout(() => { if (typeof showCottageBubble === "function") showCottageBubble(bMsg); }, 450);
  }



  const freezePetVisualPos = (el, key) => {
    if (!el || !stageEl) return;
    const sRect = stageEl.getBoundingClientRect();
    const pRect = el.getBoundingClientRect();
    if (sRect.width <= 0 || sRect.height <= 0) return;
    const visL = Math.round((((pRect.left - sRect.left) / sRect.width) * 100) * 10) / 10;
    const visB = Math.round((((sRect.bottom - pRect.bottom) / sRect.height) * 100) * 10) / 10;
    el.style.transition = "none";
    el.style.left = visL + "%";
    el.style.bottom = visB + "%";
    cottagePos[key].left = visL;
    cottagePos[key].bottom = visB;
    const inn = el.querySelector(".pet-inner");
    if (inn) { inn.classList.remove("cottage-waddling"); inn.classList.remove("cottage-flying"); }
  };

  [
    { id: "cottage-pet-lead", key: "lead", width: 22 },
    { id: "cottage-pet-partner", key: "partner", width: 20 },
    { id: "cottage-pet-third", key: "third", width: 19 }
  ].forEach(({ id: pid, key: pkey, width: pwidth }) => {
    const pEl = document.getElementById(pid);
    if (!pEl) return;
    pEl.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      e.preventDefault();
      stopCottageWalk();

      // Freeze all pets at their exact on-screen visual coordinates
      ["lead", "partner", "third"].forEach(k => {
        const elId = k === "lead" ? "cottage-pet-lead" : (k === "partner" ? "cottage-pet-partner" : "cottage-pet-third");
        freezePetVisualPos(document.getElementById(elId), k);
      });

      const stageRect = stageEl.getBoundingClientRect();
      const petRect = pEl.getBoundingClientRect();
      const grabOffsetX = e.clientX - petRect.left;
      const grabOffsetY = petRect.bottom - e.clientY;
      const startClientX = e.clientX;
      const startClientY = e.clientY;
      let lastClientX = e.clientX;
      let latestX = e.clientX;
      let latestY = e.clientY;
      let rafId = null;
      let moved = false;

      try { pEl.setPointerCapture(e.pointerId); } catch (_) {}
      window._cottageLastUserInteractAt = Date.now();
      pEl.classList.add("pet-dragging");
      pEl.style.zIndex = 68;
      const inner = pEl.querySelector(".pet-inner");
      const wasEgg = pEl.dataset.eggState || "";
      pEl.dataset.eggState = "";
      if (inner) {
        inner.classList.remove("cottage-waddling", "cottage-nap", "cottage-spin-flip", "cottage-party-dance");
        inner.style.transform = `scaleX(${cottagePos[pkey].face}) scale(1.06)`;
      }

      const applyDragFrame = () => {
        rafId = null;
        const rawL = (((latestX - grabOffsetX) - stageRect.left) / stageRect.width) * 100;
        const rawB = ((stageRect.bottom - (latestY + grabOffsetY)) / stageRect.height) * 100;
        const nextL = Math.max(2, Math.min(98 - pwidth, rawL));
        const nextB = Math.max(3, Math.min(35, rawB));
        pEl.style.left = nextL + "%";
        pEl.style.bottom = nextB + "%";
        cottagePos[pkey].left = Math.round(nextL * 10) / 10;
        cottagePos[pkey].bottom = Math.round(nextB * 10) / 10;
        if (Math.abs(latestX - lastClientX) > 4) {
          cottagePos[pkey].face = latestX >= lastClientX ? 1 : -1;
          lastClientX = latestX;
          if (inner) inner.style.transform = `scaleX(${cottagePos[pkey].face}) scale(1.06)`;
        }
      };

      const onMove = (ev) => {
        latestX = ev.clientX;
        latestY = ev.clientY;
        if (Math.hypot(latestX - startClientX, latestY - startClientY) > 6) moved = true;
        if (!rafId) rafId = requestAnimationFrame(applyDragFrame);
      };

      const onUp = (ev) => {
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        pEl.removeEventListener("pointermove", onMove);
        pEl.removeEventListener("pointerup", onUp);
        pEl.removeEventListener("pointercancel", onUp);
        try { pEl.releasePointerCapture(ev.pointerId); } catch (_) {}
        pEl.classList.remove("pet-dragging");
        pEl.style.zIndex = calcDepthZ(cottagePos[pkey].bottom);
        if (inner) {
          inner.classList.remove("cottage-waddling");
          inner.style.transform = `scaleX(${cottagePos[pkey].face})`;
          if (Date.now() < cottagePartyUntil && !inner.classList.contains("cottage-flying")) {
            inner.classList.add("cottage-party-dance");
          }
        }

        if (moved) {
          SFX.click();
          const COTTAGE_DRAG_COMMON = [
            "✨ 哇～飛高高！這個新位置風景好棒喔！",
            "😆 咻——剛才好像在坐雲霄飛車一樣好好玩！",
            "😜 喂～小主人突然把我提起來，嚇我一跳啦！",
            "🌟 這裡軟綿綿的剛剛好，謝謝幫我換位子！",
            "🧐 換個角度看小屋，感覺家具都變新鮮了耶！"
          ];
          const COTTAGE_DRAG_HERO = {
            purin: [
              "🍮 哎呀！剛才差點睡著就被提起來了啦～（揉眼睛）",
              "🍮 嘿嘿，這個新角落離點心櫃好近喔，我喜歡！",
              "🍮 軟綿綿空降成功！貝雷帽沒有掉下來對吧？",
              "🍮 哼哼～要把我放在最舒服的地方才可以喔！",
              "🍮 換到這邊曬太陽，感覺自己快融化成布丁了～"
            ],
            pochacco: [
              "🐾 哇嗚！剛才在半空中的視野好像小超人！",
              "🐾 嘿咻！降落一百分！要不要再飛一次？",
              "🐾 喂喂～人家正準備要跑步，怎麼被抓起來了啦！",
              "🐾 這個新起跑點不錯耶，隨時可以衝刺！",
              "🐾 剛剛懸空的時候，我的腳腳還在空中踩了兩下呢！"
            ],
            cinnamon: [
              "☁️ 哇～就算不用自己拍耳朵也能飛起來耶！",
              "☁️ 輕飄飄地降落在這裡囉，好像踩在雲朵上一樣～",
              "☁️ 呼～小主人的手心比微風還要溫暖呢！",
              "☁️ 哎呀，肉桂捲尾巴差點轉歪掉了啦～（鼓臉頰）",
              "☁️ 從這個高度看過去，基地的每個人都好可愛！"
            ]
          };
          const dHero = cottageRoleHeroes[pkey] || "purin";
          const dPool = (COTTAGE_DRAG_HERO[dHero] && Math.random() < 0.70) ? COTTAGE_DRAG_HERO[dHero] : COTTAGE_DRAG_COMMON;
          showCottageBubble(dPool[Math.floor(Math.random() * dPool.length)]);
        } else {
          SFX.click();
          spawnSanrioStickers(pEl, cottageRoleHeroes[pkey] || "purin");
          const today = getTodayStr();
          if (!state.petTouch || state.petTouch.date !== today) state.petTouch = { date: today, count: 0 };
          const isCinnTapped = cottageRoleHeroes[pkey] === "cinnamon";
          if (Date.now() < cottagePartyUntil && !(isCinnTapped && state.cinnamonDailyGiftDate !== today)) {
            spawnFloatingCottageFx(pEl, "heartPink");
            spawnFloatingCottageFx(pEl, "noteSky");
            showCottageBubble("🎵 大家一起唱！小夥伴們超開心～");
          } else if (isCinnTapped && state.cinnamonDailyGiftDate !== today) {
            state.cinnamonDailyGiftDate = today;
            state.stars = (state.stars || 0) + 5;
            state.bondExp = (state.bondExp || 0) + 1;
            saveState();
            renderHUD();
            SFX.win();
            showCottageBubble("☁️ 大耳狗送你雲端見面禮！獲得 +5 ⭐ 與星光友誼 +1！");
          } else if (isCinnTapped) {
            const cQuotes = ["☁️ 剛才飛起來的時候，看見彩虹了喔！", "✨ 英文或爬塔遇到困難，隨時叫我當隊長吧！", "☁️ 今天也要和布丁狗、帕恰狗一起加油喔！"];
            const cq = cQuotes[Math.floor(Math.random() * cQuotes.length)];
            if (state.petTouch.count < 3) {
              state.petTouch.count += 1;
              const cbT = getCollectionBonuses();
              const clearedToday = !!(state.daily && state.daily.date === today && (state.daily.clearCnt || 0) >= 1);
              const tStar = cbT.cottageTouchStars ? (clearedToday ? 5 : 3) : 0;
              const sofaBond = ((cbT.bondPct > 0 && state.petTouch.count === 3) ? 1 : 0) + (cbT.petBedBondBonus || 0) + (cbT.freeBalloonBondBonus || 0);
              state.bondExp = (state.bondExp || 0) + 1 + sofaBond;
              if (tStar > 0) state.stars = (state.stars || 0) + tStar;
              saveState(); renderHUD();
              const pillEl = document.getElementById("cottage-touch-pill");
              if (pillEl && cbT.cottageTouchStars) pillEl.textContent = `💕 今日互動 ${state.petTouch.count}/3（+${tStar}⭐/次）`;
              showCottageBubble(`${cq}（星光友誼 +${1 + sofaBond}${sofaBond ? "・沙發加成" : ""}${tStar > 0 ? `・茶几 +${tStar}⭐` : ""}）`);
            } else {
              showCottageBubble(cq);
            }
          } else {
            const quote = PET_QUOTES[Math.floor(Math.random() * PET_QUOTES.length)];
            if (state.petTouch.count < 3) {
              state.petTouch.count += 1;
              const cbT = getCollectionBonuses();
              const clearedToday = !!(state.daily && state.daily.date === today && (state.daily.clearCnt || 0) >= 1);
              const tStar = cbT.cottageTouchStars ? (clearedToday ? 5 : 3) : 0;
              const sofaBond = ((cbT.bondPct > 0 && state.petTouch.count === 3) ? 1 : 0) + (cbT.petBedBondBonus || 0) + (cbT.freeBalloonBondBonus || 0);
              state.bondExp = (state.bondExp || 0) + 1 + sofaBond;
              if (tStar > 0) state.stars = (state.stars || 0) + tStar;
              saveState();
              renderHUD();
              const pillEl = document.getElementById("cottage-touch-pill");
              if (pillEl && cbT.cottageTouchStars) pillEl.textContent = `💕 今日互動 ${state.petTouch.count}/3（+${tStar}⭐/次）`;
              showCottageBubble(`💕 ${quote}（星光友誼 +${1 + sofaBond}${sofaBond ? "・沙發加成" : ""}${tStar > 0 ? `・茶几 +${tStar}⭐` : ""}）`);
            } else {
              window._cottageSessionTouchCount = (window._cottageSessionTouchCount || 0) + 1;
              if (window._cottageSessionTouchCount >= 5 && (window._cottageSessionTouchCount - 5) % 3 === 0) {
                spawnFloatingCottageFx(pEl, "heartPink");
                spawnFloatingCottageFx(pEl, "heartPink");
                showCottageBubble("💕 （輕輕靠在你手心）不管發生什麼事，我們永遠站在你這邊喔！");
              } else {
                showCottageBubble(`🐾 ${quote}`);
              }
            }
          }
        }
        startCottageWalk(2500, 3400);
      };

      pEl.addEventListener("pointermove", onMove);
      pEl.addEventListener("pointerup", onUp);
      pEl.addEventListener("pointercancel", onUp);
    });
  });

  document.querySelectorAll(".feed-snack-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const cost = parseInt(btn.getAttribute("data-snack-cost"), 10);
      const sName = btn.getAttribute("data-snack-name");
      if (state.stars < cost) { showCottageBubble("⚠️ 星星還不夠買點心喔！"); return; }
      SFX.win();
      state.stars -= cost;
      state.bondExp = (state.bondExp || 0) + 3;
      if (typeof getBondInfo === "function" && getBondInfo(state.bondExp).snackRebate > 0) state.stars = (state.stars || 0) + getBondInfo(state.bondExp).snackRebate;
      grantExp(20);
      saveState();
      renderHUD();
      openShopAndCottageModal();
      setTimeout(() => showCottageBubble(`😋 謝謝主人的 ${sName}！星光友誼 +3、經驗 +20！`), 80);
    });
  });

  document.querySelectorAll(".buy-bag-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const bid = btn.getAttribute("data-buy-bag");
      const item = BAG_ITEMS.find(x => x.id === bid);
      if (!item) return;
      if (!state.bag) state.bag = { item_candy: 0, item_shield: 0, item_skip: 0 };
      const cap = (typeof BAG_ITEM_CAPS !== "undefined" && BAG_ITEM_CAPS[bid]) ? BAG_ITEM_CAPS[bid] : 10;
      if ((state.bag[bid] || 0) >= cap) { btn.textContent = "已滿"; SFX.hit(); return; }
      if (state.stars < item.price) { btn.textContent = "⭐ 不足"; return; }
      SFX.win();
      state.stars -= item.price;
      state.bag[bid] = (state.bag[bid] || 0) + 1;
      saveState();
      renderHUD();
      openShopAndCottageModal();
    });
  });

  const wallFrame = document.getElementById("cottage-wall-frame");
  if (wallFrame && wallArtObj) {
    wallFrame.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (state.furnitureLocked) {
        SFX.click();
        openArtGalleryModal(wallArtObj.id, true);
        return;
      }
      const stg = document.getElementById("cottage-stage");
      if (!stg) return;
      e.preventDefault();
      const rect = stg.getBoundingClientRect();
      const curP = getActiveRoomWallArtPos();
      const startX = e.clientX, startY = e.clientY;
      let moved = false;
      wallFrame.setPointerCapture(e.pointerId);
      const onMove = (ev) => {
        const dx = ((ev.clientX - startX) / rect.width) * 100;
        const dy = ((ev.clientY - startY) / rect.height) * 100;
        if (Math.abs(ev.clientX - startX) > 6 || Math.abs(ev.clientY - startY) > 6) moved = true;
        if (!moved) return;
        const nl = Math.max(3, Math.min(97 - wallArtW, Math.round((curP.left + dx) * 10) / 10));
        const nt = Math.max(4, Math.min(48, Math.round((curP.top + dy) * 10) / 10));
        wallFrame.style.left = `${nl}%`;
        wallFrame.style.top = `${nt}%`;
        wallFrame._nl = nl;
        wallFrame._nt = nt;
      };
      const onUp = () => {
        wallFrame.removeEventListener("pointermove", onMove);
        wallFrame.removeEventListener("pointerup", onUp);
        wallFrame.removeEventListener("pointercancel", onUp);
        if (moved && typeof wallFrame._nl === "number") {
          setActiveRoomWallArtPos({ left: wallFrame._nl, top: wallFrame._nt });
          SFX.click();
        } else {
          SFX.click();
          openArtGalleryModal(wallArtObj.id, true);
        }
      };
      wallFrame.addEventListener("pointermove", onMove);
      wallFrame.addEventListener("pointerup", onUp);
      wallFrame.addEventListener("pointercancel", onUp);
    });
  }

  document.querySelectorAll(".bg-preview-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const bid = btn.dataset.previewBg;
      previewBgId = (previewBgId === bid) ? null : bid;
      openShopAndCottageModal();
      if (previewBgId) {
        const mb = document.getElementById("modal-body");
        if (mb) mb.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  });

  document.querySelectorAll(".bg-action-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const bid = btn.dataset.bgId;
      const bg = COTTAGE_THEMES.find(x => x.id === bid);
      if (!bg) return;
      if (!state.ownedBgs) state.ownedBgs = ["bg_default"];
      const owned = state.ownedBgs.includes(bid) || (bg.price === 0 && !bg.honorOnly && !bg.roomOnly);
      if (!owned) {
        if (bg.honorOnly) { SFX.hit(); showCottageBubble("🔒 請先於「🌟 榮譽通行證」達 92★ 訂製解鎖喔！"); return; }
        if (bg.roomOnly) { SFX.hit(); showCottageBubble("🔒 請先點小屋上方的房間分頁擴建新房間即可解鎖此場景喔！"); return; }
        if (state.stars < bg.price) {
          SFX.hit();
          showCottageBubble(`⚠️ 星星不足！需要 ⭐ ${bg.price}（目前 ⭐ ${state.stars}）`);
          return;
        }
        state.stars -= bg.price;
        state.ownedBgs.push(bid);
        SFX.win();
      } else {
        SFX.click();
      }
      state.activeBg = bid;
      previewBgId = null;
      if (typeof saveLegacyStateIntoActiveRoom === "function") saveLegacyStateIntoActiveRoom();
      saveState();
      renderHUD();
      openShopAndCottageModal();
    });
  });

  const quickLockFurnBtn = document.getElementById("btn-quick-lock-furn");
  if (quickLockFurnBtn) {
    quickLockFurnBtn.addEventListener("click", () => {
      SFX.click();
      state.furnitureLocked = true;
      selectedFurnId = null;
      saveState();
      openShopAndCottageModal();
    });
  }
  const quickUnlockFurnBtn = document.getElementById("btn-quick-unlock-furn");
  if (quickUnlockFurnBtn) {
    quickUnlockFurnBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      SFX.click();
      state.furnitureLocked = false;
      saveState();
      openShopAndCottageModal();
    });
  }

  const decorToggleBtn = document.getElementById("btn-toggle-cottage-decor");
  if (decorToggleBtn) {
    decorToggleBtn.addEventListener("click", () => {
      SFX.click();
      cottageDecorOpen = !cottageDecorOpen;
      const pan = document.getElementById("cottage-decor-panel");
      const arr = document.getElementById("cottage-decor-arrow");
      if (pan) pan.classList.toggle("hidden", !cottageDecorOpen);
      if (arr) arr.textContent = cottageDecorOpen ? "收合 ▴" : "展開 ▾";
    });
  }
  const bonusToggleBtn = document.getElementById("btn-toggle-cottage-bonus");
  if (bonusToggleBtn) {
    bonusToggleBtn.addEventListener("click", () => {
      SFX.click();
      cottageBonusOpen = !cottageBonusOpen;
      const det = document.getElementById("cottage-bonus-detail");
      const arr = document.getElementById("cottage-bonus-arrow");
      if (det) det.classList.toggle("hidden", !cottageBonusOpen);
      if (arr) arr.textContent = cottageBonusOpen ? "▴" : "▾";
    });
  }

  const showcaseBtn = document.getElementById("btn-cottage-showcase");
  if (showcaseBtn) {
    showcaseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      SFX.click();
      openShowcaseCabinetModal();
    });
  }

  const polaroidBtn = document.getElementById("btn-cottage-polaroid");
  if (polaroidBtn) {
    polaroidBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      SFX.win();
      const stg = document.getElementById("cottage-stage");
      if (!stg) return;
      // Soft camera shutter flash
      const fl = document.createElement("div");
      fl.className = "absolute inset-0 bg-white pointer-events-none z-[90]";
      fl.style.transition = "opacity 0.35s ease";
      stg.appendChild(fl);
      requestAnimationFrame(() => { fl.style.opacity = "0"; });
      setTimeout(() => { if (fl.parentNode) fl.remove(); }, 360);

      try {
        const W = 1080, PAD = 32, CAP_H = 84;
        const imgW = W - PAD * 2, imgH = Math.round(imgW * 2 / 3); // 3:2
        const H = PAD + imgH + CAP_H;
        const cvs = document.createElement("canvas");
        cvs.width = W; cvs.height = H;
        const ctx = cvs.getContext("2d");

        // Polaroid white card background + soft pink border
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "#fbcfe8";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, W - 6, H - 6);

        // Clip rounded inner stage area
        const r = 24, sx = PAD, sy = PAD;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sx + r, sy);
        ctx.lineTo(sx + imgW - r, sy);
        ctx.quadraticCurveTo(sx + imgW, sy, sx + imgW, sy + r);
        ctx.lineTo(sx + imgW, sy + imgH - r);
        ctx.quadraticCurveTo(sx + imgW, sy + imgH, sx + imgW - r, sy + imgH);
        ctx.lineTo(sx + r, sy + imgH);
        ctx.quadraticCurveTo(sx, sy + imgH, sx, sy + imgH - r);
        ctx.lineTo(sx, sy + r);
        ctx.quadraticCurveTo(sx, sy, sx + r, sy);
        ctx.closePath();
        ctx.clip();

        const sRect = stg.getBoundingClientRect();
        const scaleX = imgW / Math.max(1, sRect.width);
        const scaleY = imgH / Math.max(1, sRect.height);

        // 1. Background image (cover + object-position alignment)
        const bgImg = stg.querySelector("img[alt='冒險小屋']");
        if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
          const bw = bgImg.naturalWidth, bh = bgImg.naturalHeight;
          const coverScale = Math.max(imgW / bw, imgH / bh);
          const dw = bw * coverScale, dh = bh * coverScale;
          const posX = (curBgObj && curBgObj.id === "bg_camping") ? 0.22 : 0.5;
          const dx = sx - (dw - imgW) * posX;
          const dy = sy - (dh - imgH) * 1.0; // object-bottom
          ctx.drawImage(bgImg, dx, dy, dw, dh);
        } else {
          ctx.fillStyle = "#fffbeb";
          ctx.fillRect(sx, sy, imgW, imgH);
        }

        // 2. Wall art frame
        const wf = document.getElementById("cottage-wall-frame");
        if (wf) {
          const wImg = wf.querySelector("img");
          if (wImg && wImg.complete && wImg.naturalWidth > 0) {
            const wr = wf.getBoundingClientRect();
            const wx = sx + (wr.left - sRect.left) * scaleX;
            const wy = sy + (wr.top - sRect.top) * scaleY;
            const ww = wr.width * scaleX, wh = wr.height * scaleY;
            drawCottageWallArtOnCanvas(ctx, wImg, wx, wy, ww, wh);
          }
        }

        // 3. Draw all stage sprites (furniture, heroes, accessories, mini-pets) sorted by visual z-index!
        const drawables = [];
        stg.querySelectorAll(".furn-node, .cottage-walker, .cottage-minipet").forEach(node => {
          const z = parseInt(getComputedStyle(node).zIndex, 10) || 10;
          const flipped = (node.querySelector(".pet-inner") && getComputedStyle(node.querySelector(".pet-inner")).transform.includes("-1"))
            || (node.querySelector("img") && (node.querySelector("img").style.transform || "").includes("scaleX(-1)"));
          node.querySelectorAll("img").forEach(im => {
            if (!im.complete || im.naturalWidth === 0) return;
            const ir = im.getBoundingClientRect();
            if (ir.width <= 0 || ir.height <= 0) return;
            drawables.push({ z, im, ir, flipped });
          });
        });
        drawables.sort((a, b) => a.z - b.z);
        drawables.forEach(d => {
          const x = sx + (d.ir.left - sRect.left) * scaleX;
          const y = sy + (d.ir.top - sRect.top) * scaleY;
          const w = d.ir.width * scaleX;
          const h = d.ir.height * scaleY;
          // preserve object-contain aspect inside bounding box
          const ratio = Math.min(w / d.im.naturalWidth, h / d.im.naturalHeight);
          const dw = d.im.naturalWidth * ratio, dh = d.im.naturalHeight * ratio;
          const dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;
          ctx.save();
          if (d.flipped) {
            ctx.translate(dx + dw / 2, dy + dh / 2);
            ctx.scale(-1, 1);
            ctx.drawImage(d.im, -dw / 2, -dh / 2, dw, dh);
          } else {
            ctx.drawImage(d.im, dx, dy, dw, dh);
          }
          ctx.restore();
        });
        // 3.5 Vector Weather Particles Overlay (gentle storybook particles avoiding center faces)
        const activeW = (state && state.activeWeather) || "none";
        if (activeW && activeW !== "none") {
          const pts = [
            [0.08, 0.12, 1.0], [0.18, 0.25, 0.8], [0.28, 0.10, 0.9], [0.42, 0.14, 0.75],
            [0.56, 0.11, 0.95], [0.70, 0.16, 0.85], [0.84, 0.12, 1.05], [0.92, 0.24, 0.8],
            [0.10, 0.42, 0.85], [0.90, 0.40, 0.9], [0.07, 0.68, 0.75], [0.93, 0.65, 0.85],
            [0.22, 0.34, 0.65], [0.78, 0.31, 0.75], [0.35, 0.24, 0.7], [0.64, 0.26, 0.7],
            [0.14, 0.82, 0.7], [0.86, 0.84, 0.75]
          ];
          pts.forEach(([rx, ry, sc], idx) => {
            const px = PAD + rx * imgW;
            const py = PAD + ry * imgH;
            ctx.save();
            ctx.translate(px, py);
            if (activeW === "sakura") {
              ctx.rotate((idx * 47) * Math.PI / 180);
              ctx.globalAlpha = 0.78;
              ctx.fillStyle = idx % 2 === 0 ? "#fbcfe8" : "#fda4af";
              ctx.beginPath();
              ctx.ellipse(0, 0, 12 * sc, 7 * sc, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "rgba(255,255,255,0.55)";
              ctx.beginPath();
              ctx.ellipse(-3 * sc, -2 * sc, 4 * sc, 2 * sc, 0, 0, Math.PI * 2);
              ctx.fill();
            } else if (activeW === "firefly") {
              const r = 16 * sc;
              const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, r);
              grad.addColorStop(0, "rgba(254, 249, 195, 0.95)");
              grad.addColorStop(0.45, "rgba(253, 224, 71, 0.45)");
              grad.addColorStop(1, "rgba(253, 224, 71, 0)");
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(0, 0, r, 0, Math.PI * 2);
              ctx.fill();
              if (idx % 3 === 0) {
                ctx.fillStyle = "rgba(255,255,255,0.92)";
                ctx.beginPath();
                const s = 9 * sc;
                ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0);
                ctx.quadraticCurveTo(0, 0, 0, s); ctx.quadraticCurveTo(0, 0, -s, 0);
                ctx.quadraticCurveTo(0, 0, 0, -s);
                ctx.fill();
              }
            } else if (activeW === "snow") {
              const r = (idx % 2 === 0 ? 8 : 5) * sc;
              const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 1.4);
              grad.addColorStop(0, "rgba(255,255,255,0.95)");
              grad.addColorStop(0.6, "rgba(224,242,254,0.65)");
              grad.addColorStop(1, "rgba(255,255,255,0)");
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2);
              ctx.fill();
            } else if (activeW === "bubble") {
              const r = 13 * sc;
              ctx.globalAlpha = 0.72;
              const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
              grad.addColorStop(0, "rgba(255,255,255,0.85)");
              grad.addColorStop(0.65, idx % 2 === 0 ? "rgba(186,230,253,0.35)" : "rgba(245,208,254,0.35)");
              grad.addColorStop(1, "rgba(255,255,255,0.6)");
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(0, 0, r, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = "rgba(255,255,255,0.85)";
              ctx.lineWidth = 1.6;
              ctx.stroke();
            }
            ctx.restore();
          });
        }
        ctx.restore();

        // 4. Polaroid Footer Caption (Room Name + Composed Title + Date)
        const capLeft = `${curBgObj.name}・${getComposedTitleText()}`;
        const capRight = getTodayStr().replace(/-/g, "/");
        await drawPolaroidCaptionLeftAsync(ctx, capLeft, PAD + 8, PAD + imgH + CAP_H / 2 + 2, W - PAD * 2 - 210, 26);
        ctx.font = "900 26px 'Noto Sans TC', 'PingFang TC', sans-serif";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ec4899";
        ctx.textAlign = "right";
        ctx.fillText(capRight, W - PAD - 8, PAD + imgH + CAP_H / 2 + 2);

        const dataUrl = cvs.toDataURL("image/png");
        const fileName = `sanrio_cottage_${getTodayStr().replace(/-/g, "")}.png`;
        if (!Array.isArray(state.showcasePhotos)) state.showcasePhotos = [];
        const savedCnt = state.showcasePhotos.length;
        const _activeSkinNow = (state && state.activeSkin) || "default";
        const _relSrc = (im) => {
          const raw = (im && im.getAttribute && im.getAttribute("src")) || (im && im.src) || "";
          if (!raw) return "";
          try {
            const u = new URL(raw, window.location.href);
            if (u.origin === window.location.origin) {
              const idxA = u.pathname.indexOf("/assets/");
              if (idxA >= 0) return "." + u.pathname.slice(idxA) + (u.search || "");
            }
          } catch (_) {}
          return raw;
        };
        const _r3 = (n) => Math.round(n * 1000) / 1000;
        const _capturedLayers = [];
        if (wf) {
          const wImg = wf.querySelector("img");
          if (wImg && wImg.complete && wImg.naturalWidth > 0) {
            const wr = wf.getBoundingClientRect();
            const wSrc = _relSrc(wImg);
            if (wSrc) _capturedLayers.push([wSrc, _r3((wr.left - sRect.left) / sRect.width), _r3((wr.top - sRect.top) / sRect.height), _r3(wr.width / sRect.width), _r3(wr.height / sRect.height), 0, 1]);
          }
        }
        drawables.forEach(d => {
          const dSrc = _relSrc(d.im);
          if (!dSrc) return;
          const x = (d.ir.left - sRect.left) * scaleX;
          const y = (d.ir.top - sRect.top) * scaleY;
          const w = d.ir.width * scaleX;
          const h = d.ir.height * scaleY;
          const ratio = Math.min(w / d.im.naturalWidth, h / d.im.naturalHeight);
          const dw = d.im.naturalWidth * ratio, dh = d.im.naturalHeight * ratio;
          const dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;
          _capturedLayers.push([dSrc, _r3(dx / imgW), _r3(dy / imgH), _r3(dw / imgW), _r3(dh / imgH), d.flipped ? 1 : 0, 0]);
        });
        const polaroidRecipe = {
          id: "ph_" + Date.now().toString(36),
          bgId: (curBgObj && curBgObj.id) ? curBgObj.id : "bg_default",
          roomName: (curBgObj && curBgObj.name) ? curBgObj.name : "布丁休息區",
          weather: activeW || "none",
          capLeft,
          capRight,
          skin: _activeSkinNow,
          layers: _capturedLayers,
          heroes: [
            { id: leadId, skin: _activeSkinNow, left: Math.round(cottagePos.lead.left), bottom: Math.round(cottagePos.lead.bottom), face: cottagePos.lead.face || 1 },
            { id: partnerId, skin: _activeSkinNow, left: Math.round(cottagePos.partner.left), bottom: Math.round(cottagePos.partner.bottom), face: cottagePos.partner.face || 1 },
            ...(hasCinn ? [{ id: "cinnamon", skin: _activeSkinNow, left: Math.round(cottagePos.third.left), bottom: Math.round(cottagePos.third.bottom), face: cottagePos.third.face || 1 }] : [])
          ],
          pets: Array.isArray(state.activeMiniPets) ? state.activeMiniPets.slice(0, 3) : []
        };

        showModal("📷 小屋拍立得完成！", `
          <div class="space-y-3 text-center">
            <img src="${dataUrl}" alt="小屋拍立得" class="w-full rounded-2xl border-2 border-pink-200 shadow-md" />
            <div class="grid grid-cols-2 gap-2">
              <a id="btn-dl-polaroid" href="${dataUrl}" download="${fileName}" class="sanrio-btn py-2.5 px-3 rounded-2xl bg-pink-100 hover:bg-pink-200 border-2 border-pink-300 text-pink-900 text-xs sm:text-sm font-black shadow-2xs text-center inline-flex items-center justify-center gap-1">${(typeof renderStickerIconHtml === "function") ? renderStickerIconHtml("📷", "w-4 h-4 inline-block object-contain") : "📷"}下載照片</a>
              <button id="btn-share-polaroid" type="button" class="sanrio-btn py-2.5 px-3 rounded-2xl bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-900 text-xs sm:text-sm font-black shadow-2xs inline-flex items-center justify-center gap-1">${(typeof renderStickerIconHtml === "function") ? renderStickerIconHtml("🎁", "w-4 h-4 inline-block object-contain") : "🎁"}分享給爸媽</button>
            </div>
            <button id="btn-save-showcase-photo" type="button" class="sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 text-xs sm:text-sm font-black shadow-2xs inline-flex items-center justify-center gap-1">${(typeof renderStickerIconHtml === "function") ? renderStickerIconHtml("✨", "w-4 h-4 inline-block object-contain") : "✨"}放進星光展示櫃（${savedCnt} / 6 張）</button>
            <div id="showcase-save-fb" class="hidden text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2 space-y-1.5"></div>
            <div class="text-[11px] font-bold text-stone-500">${(typeof renderStickerIconHtml === "function") ? renderStickerIconHtml("💡", "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5") : "💡 "}iPhone 也可以直接「長按上方照片」存到相簿喔！</div>
          </div>
        `, false, { closeLabel: "🏠 回小屋", hideFontBtn: true, onClose: () => openShopAndCottageModal() });

        const saveScBtn = document.getElementById("btn-save-showcase-photo");
        const saveScFb = document.getElementById("showcase-save-fb");
        if (saveScBtn) {
          let _savedToCabinet = false;
          saveScBtn.addEventListener("click", () => {
            SFX.click();
            if (_savedToCabinet) { openShowcaseCabinetModal(); return; }
            if (!Array.isArray(state.showcasePhotos)) state.showcasePhotos = [];
            if (state.showcasePhotos.length < 6) {
              state.showcasePhotos.push(polaroidRecipe);
              saveState();
              _savedToCabinet = true;
              SFX.win();
              saveScBtn.textContent = `✅ 已收藏進展示櫃（${state.showcasePhotos.length} / 6）· 點我去逛展示櫃 →`;
              saveScBtn.className = "sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#D6F3E6] to-[#D6F3E6] text-[#16543E] text-xs sm:text-sm font-black shadow border border-[#79C7A6]";
            } else if (saveScFb) {
              saveScFb.classList.remove("hidden");
              saveScFb.innerHTML = `
                <div>展示櫃已放滿 6 張拍立得囉！要替換掉最舊的第 1 張，還是先去展示櫃整理？</div>
                <div class="flex gap-2 justify-center">
                  <button id="btn-sc-replace-oldest" type="button" class="sanrio-btn px-3 py-1 rounded-xl bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black">🔄 替換最舊的</button>
                  <button id="btn-sc-go-organize" type="button" class="sanrio-btn px-3 py-1 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-black">🏆 去展示櫃整理</button>
                </div>`;
              const repBtn = document.getElementById("btn-sc-replace-oldest");
              const orgBtn = document.getElementById("btn-sc-go-organize");
              if (repBtn) repBtn.onclick = () => {
                state.showcasePhotos.shift();
                state.showcasePhotos.push(polaroidRecipe);
                saveState();
                _savedToCabinet = true;
                SFX.win();
                saveScFb.classList.add("hidden");
                saveScBtn.textContent = "✅ 已替換收藏進展示櫃（6 / 6）· 點我去逛展示櫃 →";
                saveScBtn.className = "sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#D6F3E6] to-[#D6F3E6] text-[#16543E] text-xs sm:text-sm font-black shadow border border-[#79C7A6]";
              };
              if (orgBtn) orgBtn.onclick = () => { SFX.click(); openShowcaseCabinetModal(); };
            }
          });
        }

        const shBtn = document.getElementById("btn-share-polaroid");
        if (shBtn) {
          shBtn.addEventListener("click", async () => {
            try {
              const res = await fetch(dataUrl);
              const blob = await res.blob();
              const file = new File([blob], fileName, { type: "image/png" });
              if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({ title: "我的三麗鷗冒險小屋", files: [file] });
                return;
              }
            } catch (_) {}
            const dl = document.getElementById("btn-dl-polaroid");
            if (dl) dl.click();
          });
        }
      } catch (err) {
        // Graceful fallback: clean Polaroid frame with ZERO ✕ inside the frame!
        showCottageBubble("📷 已切換純淨相框，可直接手機截圖喔！");
      }
    });
  }

  const quickSnackBtn = document.getElementById("btn-cottage-quick-snack");
  if (quickSnackBtn) {
    let _snackArmed = false;
    const refreshSnackBtnUI = () => {
      const st = getCottageSnackState();
      const isFull = st.freeUsed && (st.paidCount || 0) >= 3;
      _snackArmed = false;
      if (_snackConfirmTimer) { clearTimeout(_snackConfirmTimer); _snackConfirmTimer = null; }
      const pudImg = `<img src="./assets/images/icon_cot_pudding.webp" alt="" class="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0" />`;
      if (!st.freeUsed) {
        quickSnackBtn.innerHTML = `${pudImg}<span class="text-xs sm:text-[13px] font-black whitespace-nowrap">免費布丁</span>`;
        quickSnackBtn.className = "sanrio-btn py-1.5 px-0.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 leading-tight bg-gradient-to-b from-[#FFF3E6] to-[#FDE8EF] border-2 border-[#E99CB3] text-[#781E3E] shadow-xs";
      } else if (isFull) {
        quickSnackBtn.innerHTML = `${pudImg}<span class="text-xs sm:text-[13px] font-black whitespace-nowrap">吃飽囉</span>`;
        quickSnackBtn.className = "sanrio-btn py-1.5 px-0.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 leading-tight bg-stone-100/90 border border-stone-200 text-stone-400";
      } else {
        quickSnackBtn.innerHTML = `${pudImg}<span class="text-xs sm:text-[13px] font-black whitespace-nowrap">點心(${3 - (st.paidCount || 0)})</span>`;
        quickSnackBtn.className = "sanrio-btn py-1.5 px-0.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 leading-tight bg-[#FFFDF9] hover:bg-rose-50/70 border-2 border-[#EED3DC] text-[#66263A]";
      }
    };
    quickSnackBtn.addEventListener("click", () => {
      if (Date.now() < _snackCooldownUntil) return;
      const st = getCottageSnackState();
      const isFull = st.freeUsed && (st.paidCount || 0) >= 3;
      if (isFull) {
        SFX.click();
        showCottageBubble("🍮 吃太飽囉！明天再吃焦糖布丁吧～😋");
        return;
      }
      const isFree = !st.freeUsed;
      if (!isFree && !_snackArmed) {
        SFX.click();
        _snackArmed = true;
        quickSnackBtn.innerHTML = `<img src="./assets/images/icon_cot_pudding.webp" alt="" class="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0" /><span class="text-[11px] font-black whitespace-nowrap">-80⭐確定</span>`;
        quickSnackBtn.className = "sanrio-btn py-1.5 px-0.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 leading-tight bg-[#FCE1EB] border-2 border-[#DF7B9E] text-[#7D1E42] shadow-xs";
        if (_snackConfirmTimer) clearTimeout(_snackConfirmTimer);
        _snackConfirmTimer = setTimeout(() => refreshSnackBtnUI(), 3000);
        return;
      }
      const cost = isFree ? 0 : 80;
      if (cost > 0 && state.stars < cost) {
        SFX.hit();
        refreshSnackBtnUI();
        showCottageBubble("⚠️ 星星還不夠買焦糖布丁（需 80⭐）喔！");
        return;
      }
      _snackCooldownUntil = Date.now() + 950;
      SFX.win();
      if (isFree) {
        st.freeUsed = true;
      } else {
        state.stars -= cost;
        st.paidCount = (st.paidCount || 0) + 1;
      }
      state.bondExp = (state.bondExp || 0) + 3;
      const bNew = (typeof getBondInfo === "function") ? getBondInfo(state.bondExp) : { lv: 1, snackRebate: 0 };
      const rebate = (!isFree && bNew.snackRebate > 0) ? bNew.snackRebate : 0;
      if (rebate > 0) state.stars = (state.stars || 0) + rebate;
      grantExp(20);
      saveState();
      renderHUD();
      const sp = document.getElementById("modal-star-pill");
      if (sp) sp.textContent = `⭐ ${state.stars}`;
      const sumEl = document.getElementById("cottage-bonus-summary-txt");
      if (sumEl) {
        const cbNow = getCollectionBonuses();
        sumEl.innerHTML = (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(`💗 星光友誼 ${bNew.lv} 級・${bNew.title}`) : `💗 星光友誼 ${bNew.lv} 級・${bNew.title}`;
      }
      refreshSnackBtnUI();
      launchSanrioPuddingFx(() => {
        showCottageBubble(isFree
          ? "😋 免費焦糖布丁超好吃！星光友誼 +3、經驗 +20 🍮"
          : `😋 嚼嚼嚼！焦糖布丁超好吃！星光友誼 +3、經驗 +20${rebate > 0 ? `（返還 +${rebate}⭐）` : ""}`);
      });
    });
  }
  const teaEntryBtn = document.getElementById("btn-cottage-afternoon-tea");
  if (teaEntryBtn) {
    teaEntryBtn.addEventListener("click", () => {
      SFX.click();
      openAfternoonTeaModal(true, "");
    });
  }
  const secretBaseBtn = document.getElementById("btn-cottage-secret-base");
  if (secretBaseBtn) {
    secretBaseBtn.addEventListener("click", () => {
      SFX.click();
      if (typeof openSecretBaseModal === "function") openSecretBaseModal();
    });
  }
  const goWardrobeBtn = document.getElementById("btn-cottage-to-wardrobe");
  if (goWardrobeBtn) {
    goWardrobeBtn.addEventListener("click", () => {
      SFX.click();
      _cottageSubReturn = true;
      openHonorPassModal();
    });
  }
  const goEggBtn = document.getElementById("btn-cottage-to-egg");
  if (goEggBtn) {
    goEggBtn.addEventListener("click", () => {
      SFX.click();
      _cottageSubReturn = true;
      openPetEggModal();
    });
  }
  if (typeof bindCottageRoomAndExtrasEvents === "function") bindCottageRoomAndExtrasEvents();
  document.querySelectorAll(".cottage-minipet").forEach(el => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      window._cottageLastUserInteractAt = Date.now();
      if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
      const imgEl = el.querySelector("img");
      if (imgEl) {
        imgEl.classList.remove("pet-boop-squish");
        void imgEl.offsetWidth;
        imgEl.classList.add("pet-boop-squish");
      }
      const pid = el.getAttribute("data-minipet-id");
      const pet = MINI_PETS.find(x => x.id === pid);
      if (!pet) return;
      const petBNow = getActivePetBonuses();
      if ((state.petWalkClears || 0) >= (petBNow.walkNeed || 3)) {
        const giftMsg = claimPetWalkGift(pet);
        openShopAndCottageModal();
        setTimeout(() => showCottageBubble(giftMsg), 60);
        return;
      }
      if (typeof markDailyAction === "function") markDailyAction("petInteract", 1);
      spawnSanrioStickers(el, "minipet");
      showCottageBubble(getPetDynamicLine(pet));
    });
  });

  document.querySelectorAll(".shop-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      shopTab = btn.getAttribute("data-shop-tab");
      openShopAndCottageModal();
    });
  });
  const smartAvoidBtn = document.getElementById("btn-toggle-smart-avoid");
  if (smartAvoidBtn) {
    smartAvoidBtn.addEventListener("click", () => {
      SFX.click();
      state.equipSmartAvoid = (state.equipSmartAvoid === false) ? true : false;
      saveState();
      renderHUD();
      openShopAndCottageModal();
    });
  }
  const pureModeBtn = document.getElementById("btn-toggle-pure-mode");
  if (pureModeBtn) {
    pureModeBtn.addEventListener("click", () => {
      SFX.click();
      const ph = pureModeBtn.getAttribute("data-pure-hero");
      if (!state.equipPureMode || typeof state.equipPureMode !== "object") state.equipPureMode = {};
      state.equipPureMode[ph] = !state.equipPureMode[ph];
      saveState();
      renderHUD();
      openShopAndCottageModal();
    });
  }
  document.querySelectorAll("[data-wpn-mode]").forEach(btn => {
    btn.addEventListener("click", () => {
      const mKey = btn.getAttribute("data-wpn-mode");
      const hKey = btn.getAttribute("data-wpn-hero") || shopTab;
      if (mKey === "held" && (state.activeSkin || "default") !== "default") {
        SFX.hit();
        showCottageBubble("僅原始造型可手拿喔！換回預設造型就能手拿武器 ✨");
        return;
      }
      SFX.click();
      if (!state.heroWeaponMode || typeof state.heroWeaponMode !== "object") {
        state.heroWeaponMode = { purin: "held", pochacco: "held", cinnamon: "held" };
      }
      state.heroWeaponMode[hKey] = mKey;
      saveState();
      renderHUD();
      openShopAndCottageModal();
    });
  });
  const unlockSignBtn = document.getElementById("btn-unlock-room-sign");
  if (unlockSignBtn) {
    unlockSignBtn.addEventListener("click", () => {
      if ((state.stars || 0) < ROOM_SIGN_UNLOCK_COST) {
        SFX.hit();
        showCottageBubble(`⚠️ 解鎖秘密基地門牌需要 ${ROOM_SIGN_UNLOCK_COST} ⭐ 喔！`);
        return;
      }
      state.stars -= ROOM_SIGN_UNLOCK_COST;
      state.cottageSignUnlocked = true;
      window._draftRoomSignIcon = "";
      saveState();
      renderHUD();
      SFX.win();
      if (typeof confetti === "function") confetti({ particleCount: 45, spread: 60, origin: { y: 0.5 } });
      openShopAndCottageModal();
    });
  }
  const openRoomSignPickerBtn = document.getElementById("btn-open-room-sign-picker");
  if (openRoomSignPickerBtn) {
    openRoomSignPickerBtn.addEventListener("click", () => {
      SFX.click();
      const ridNow = state.activeRoomId || "room1";
      const curDisp = getRoomTabDisplay(ridNow);
      const inp = document.getElementById("input-room-sign-name");
      const curTok = window._draftRoomSignIcon || (state.cottageRoomNames && state.cottageRoomNames[ridNow] && state.cottageRoomNames[ridNow].icon) || curDisp.icon || "🏠";
      if (typeof openNameplateIconPickerModal === "function") {
        openNameplateIconPickerModal({
          title: "選擇小屋秘密門牌圖樣",
          currentIcon: curTok,
          previewText: (inp && inp.value.trim()) || curDisp.name,
          fallbackName: curDisp.name,
          onSelect: (tok) => {
            window._draftRoomSignIcon = tok;
            const thumbEl = document.getElementById("room-sign-picked-thumb");
            if (thumbEl) thumbEl.innerHTML = renderStickerIconHtml(tok, "w-6 h-6 object-contain");
          }
        });
      }
    });
  }
  const saveSignBtn = document.getElementById("btn-save-room-sign");
  if (saveSignBtn) {
    saveSignBtn.addEventListener("click", () => {
      SFX.win();
      const ridNow = state.activeRoomId || "room1";
      const inp = document.getElementById("input-room-sign-name");
      const txt = inp ? inp.value.trim().slice(0, 7) : "";
      if (!state.cottageRoomNames || typeof state.cottageRoomNames !== "object") state.cottageRoomNames = {};
      if (!txt) {
        delete state.cottageRoomNames[ridNow];
      } else {
        const ic = window._draftRoomSignIcon || (state.cottageRoomNames[ridNow] && state.cottageRoomNames[ridNow].icon) || getRoomTabDisplay(ridNow).icon || "🏠";
        state.cottageRoomNames[ridNow] = { icon: ic, text: txt };
      }
      window._draftRoomSignIcon = "";
      saveState();
      openShopAndCottageModal();
    });
  }
  const resetSignBtn = document.getElementById("btn-reset-room-sign");
  if (resetSignBtn) {
    resetSignBtn.addEventListener("click", () => {
      SFX.click();
      const ridNow = state.activeRoomId || "room1";
      if (state.cottageRoomNames) delete state.cottageRoomNames[ridNow];
      window._draftRoomSignIcon = "";
      saveState();
      openShopAndCottageModal();
    });
  }

  window.pushCottageLayoutUndo = () => {
    const rid = state.activeRoomId || "room1";
    const curRm = state.cottageRooms && state.cottageRooms[rid];
    window._cottageLayoutUndo = {
      activeBg: state.activeBg || "bg_default",
      wallArt: state.wallArt || "",
      wallArtPos: curRm && curRm.wallArtPos ? JSON.parse(JSON.stringify(curRm.wallArtPos)) : undefined,
      weather: state.activeWeather || "none",
      placed: [...(state.placedFurniture || [])],
      pos: JSON.parse(JSON.stringify(state.furniturePos || {}))
    };
  };
  const spawnFurnSparkle = (stageNode, leftPct, bottomPct) => {
    if (!stageNode) return;
    ["✨", "⭐"].forEach((sym, i) => {
      const sp = document.createElement("span");
      sp.className = "furn-sparkle-pop";
      sp.textContent = sym;
      sp.style.left = Math.min(92, Math.max(8, leftPct + (i === 0 ? 4 : 10))) + "%";
      sp.style.bottom = Math.min(82, Math.max(8, bottomPct + 8 + i * 4)) + "%";
      stageNode.appendChild(sp);
      setTimeout(() => sp.remove(), 680);
    });
  };
  if (window._lastDroppedFurnId) {
    const droppedEl = document.querySelector(`.furn-node[data-furn-id="${window._lastDroppedFurnId}"]`);
    if (droppedEl && document.getElementById("cottage-stage")) {
      const lp = parseFloat(droppedEl.style.left) || 40;
      const bp = parseFloat(droppedEl.style.bottom) || 20;
      spawnFurnSparkle(document.getElementById("cottage-stage"), lp, bp);
    }
    window._lastDroppedFurnId = null;
  }

  const stageEl = document.getElementById("cottage-stage");
  const lockFurnBtn = document.getElementById("btn-toggle-furn-lock");
  if (lockFurnBtn) {
    lockFurnBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      SFX.click();
      const wasLocked = !!state.furnitureLocked;
      state.furnitureLocked = !wasLocked;
      if (state.furnitureLocked) {
        selectedFurnId = null;
        window._cottageHideBuddies = false;
        const shouldPraise = !!window._cottageLayoutDirty;
        window._cottageLayoutDirty = false;
        saveState();
        openShopAndCottageModal();
        if (shouldPraise) {
          const praises = [
            "哇～小屋變得好溫馨喔！好喜歡這個新擺設 ✨",
            "耶！這個新佈置超舒服的，每天都想待在小屋裡 💛",
            "佈置得太棒了！小夥伴們都開心到轉圈圈啦 🌟"
          ];
          setTimeout(() => showCottageBubble(praises[Math.floor(Math.random() * praises.length)]), 140);
        }
      } else {
        window._cottageHideBuddies = true;
        saveState();
        openShopAndCottageModal();
      }
    });
  }

  const hideBuddiesBtn = document.getElementById("btn-toggle-hide-buddies");
  if (hideBuddiesBtn) {
    hideBuddiesBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      SFX.click();
      window._cottageHideBuddies = !window._cottageHideBuddies;
      if (stageEl) stageEl.classList.toggle("cottage-hide-buddies", !!window._cottageHideBuddies);
      openShopAndCottageModal();
    });
  }

  const undoFurnBtn = document.getElementById("btn-undo-furn");
  if (undoFurnBtn) {
    undoFurnBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const snap = window._cottageLayoutUndo;
      if (!snap) return;
      SFX.click();
      if (snap.activeBg) state.activeBg = snap.activeBg;
      if (typeof snap.wallArt === "string") state.wallArt = snap.wallArt;
      if (typeof snap.weather === "string") state.activeWeather = snap.weather;
      state.placedFurniture = [...(snap.placed || [])];
      state.furniturePos = JSON.parse(JSON.stringify(snap.pos || {}));
      const rid = state.activeRoomId || "room1";
      if (state.cottageRooms && state.cottageRooms[rid] && snap.wallArtPos) {
        state.cottageRooms[rid].wallArtPos = JSON.parse(JSON.stringify(snap.wallArtPos));
      }
      window._cottageLayoutUndo = null;
      selectedFurnId = null;
      if (typeof saveLegacyStateIntoActiveRoom === "function") saveLegacyStateIntoActiveRoom();
      saveState();
      openShopAndCottageModal();
    });
  }

  // v6.37.0 3 Full-Room Favorite Layout Presets (save & load bg + wallArt + wallArtPos + weather + furniture)
  const favToggleBtn = document.getElementById("btn-fav-save-toggle");
  if (favToggleBtn) {
    favToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      SFX.click();
      window._cottageFavSaveMode = !window._cottageFavSaveMode;
      openShopAndCottageModal();
    });
  }
  document.querySelectorAll(".btn-fav-save").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const idx = Number(btn.getAttribute("data-fav-save"));
      if (idx < 0 || idx > 2) return;
      if (!Array.isArray(state.cottageFavLayouts)) state.cottageFavLayouts = [null, null, null];
      const rid = state.activeRoomId || "room1";
      const curRm = state.cottageRooms && state.cottageRooms[rid];
      state.cottageFavLayouts[idx] = {
        activeBg: state.activeBg || "bg_default",
        wallArt: state.wallArt || "",
        wallArtPos: curRm && curRm.wallArtPos ? JSON.parse(JSON.stringify(curRm.wallArtPos)) : undefined,
        weather: state.activeWeather || "none",
        placedFurniture: [...(state.placedFurniture || [])],
        furniturePos: JSON.parse(JSON.stringify(state.furniturePos || {}))
      };
      window._cottageFavSaveMode = false;
      saveState();
      SFX.win();
      openShopAndCottageModal();
      setTimeout(() => showCottageBubble(`已把目前整間小屋存成「我的最愛 ${idx + 1}」囉！`), 90);
    });
  });
  document.querySelectorAll(".btn-fav-load").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const idx = Number(btn.getAttribute("data-fav-load"));
      const favs = Array.isArray(state.cottageFavLayouts) ? state.cottageFavLayouts : [];
      const slot = favs[idx];
      if (!slot || typeof slot !== "object") {
        SFX.click();
        window._cottageFavSaveMode = true;
        openShopAndCottageModal();
        setTimeout(() => showCottageBubble(`最愛 ${idx + 1} 還是空的喔！點上方按鈕就能把現在的佈置存進去～`), 90);
        return;
      }
      window.pushCottageLayoutUndo();
      const ownedItemsSet = new Set(state.ownedItems || []);
      const ownedBgsSet = new Set(state.ownedBgs || ["bg_default"]);
      if (slot.activeBg && (ownedBgsSet.has(slot.activeBg) || slot.activeBg === "bg_default")) {
        state.activeBg = slot.activeBg;
      }
      state.wallArt = slot.wallArt || "";
      state.activeWeather = slot.weather || "none";
      state.placedFurniture = (slot.placedFurniture || []).filter(fid => ownedItemsSet.has(fid));
      state.furniturePos = JSON.parse(JSON.stringify(slot.furniturePos || {}));
      const rid = state.activeRoomId || "room1";
      if (state.cottageRooms && state.cottageRooms[rid]) {
        state.cottageRooms[rid].wallArtPos = slot.wallArtPos ? JSON.parse(JSON.stringify(slot.wallArtPos)) : undefined;
      }
      selectedFurnId = null;
      window._cottageLayoutDirty = true;
      window._cottageFavSaveMode = false;
      if (typeof saveLegacyStateIntoActiveRoom === "function") saveLegacyStateIntoActiveRoom();
      saveState();
      SFX.win();
      openShopAndCottageModal();
      setTimeout(() => showCottageBubble(`已套用「我的最愛 ${idx + 1}」！想反悔可按「復原」還原喔！`), 90);
    });
  });

  const clearFurnBtn = document.getElementById("btn-clear-furn");
  if (clearFurnBtn) {
    clearFurnBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.furnitureLocked) return;
      SFX.click();
      window.pushCottageLayoutUndo();
      state.placedFurniture = [];
      selectedFurnId = null;
      window._cottageLayoutDirty = true;
      if (typeof saveLegacyStateIntoActiveRoom === "function") saveLegacyStateIntoActiveRoom();
      saveState();
      openShopAndCottageModal();
    });
  }

  document.querySelectorAll(".quick-furn-btn").forEach(qbtn => {
    qbtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const qid = qbtn.getAttribute("data-quick-furn");
      if (!qid) return;
      SFX.click();
      window.pushCottageLayoutUndo();
      if (!state.placedFurniture) state.placedFurniture = [];
      if (state.placedFurniture.includes(qid)) {
        state.placedFurniture = state.placedFurniture.filter(x => x !== qid);
        if (selectedFurnId === qid) selectedFurnId = null;
      } else {
        state.placedFurniture.push(qid);
        selectedFurnId = qid;
        window._lastDroppedFurnId = qid;
      }
      window._cottageLayoutDirty = true;
      if (typeof saveLegacyStateIntoActiveRoom === "function") saveLegacyStateIntoActiveRoom();
      saveState();
      openShopAndCottageModal();
    });
  });

  const openWallGalBtn = document.getElementById("btn-open-wall-gallery");
  if (openWallGalBtn) {
    openWallGalBtn.addEventListener("click", () => {
      SFX.click();
      openArtGalleryModal(wallArtObj ? wallArtObj.id : "", true);
    });
  }
  const resetFurnBtn = document.getElementById("btn-reset-furn");
  if (resetFurnBtn) {
    resetFurnBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.furnitureLocked) return;
      SFX.click();
      window.pushCottageLayoutUndo();
      state.furniturePos = {};
      selectedFurnId = null;
      window._cottageLayoutDirty = true;
      if (typeof saveLegacyStateIntoActiveRoom === "function") saveLegacyStateIntoActiveRoom();
      saveState();
      openShopAndCottageModal();
    });
  }

  document.querySelectorAll(".furn-node[data-is-preview='0']").forEach(el => {
    const fid = el.getAttribute("data-furn-id");
    const item = SHOP_ITEMS.find(x => x.id === fid);
    if (!item) return;

    el.addEventListener("pointerdown", (e) => {
      if (state.furnitureLocked) return;
      e.stopPropagation();
      e.preventDefault();
      const rect = stageEl.getBoundingClientRect();
      const cur = getFurnCoords(item);
      const startX = e.clientX;
      const startY = e.clientY;
      let moved = false;

      el.setPointerCapture(e.pointerId);
      el.style.zIndex = 65;

      const onMove = (ev) => {
        const dxPct = ((ev.clientX - startX) / rect.width) * 100;
        const dyPct = ((startY - ev.clientY) / rect.height) * 100;
        if (Math.abs(dxPct) > 2.0 || Math.abs(dyPct) > 2.0) moved = true;
        const clamped = clampFurnCoords(cur.left + dxPct, cur.bottom + dyPct, item.defWidth);
        el.style.left = clamped.left + "%";
        el.style.bottom = clamped.bottom + "%";
        el.style.zIndex = item.isRug ? 11 : calcDepthZ(clamped.bottom);
      };

      const onUp = (ev) => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
        if (moved) {
          window.pushCottageLayoutUndo();
          const dxPct = ((ev.clientX - startX) / rect.width) * 100;
          const dyPct = ((startY - ev.clientY) / rect.height) * 100;
          const clamped = clampFurnCoords(cur.left + dxPct, cur.bottom + dyPct, item.defWidth);
          if (!state.furniturePos) state.furniturePos = {};
          state.furniturePos[fid] = { left: clamped.left, bottom: clamped.bottom, scale: cur.scale || 1, flipX: !!cur.flipX };
          selectedFurnId = fid;
          window._cottageLayoutDirty = true;
          window._lastDroppedFurnId = fid;
          if (typeof saveLegacyStateIntoActiveRoom === "function") saveLegacyStateIntoActiveRoom();
          saveState();
          SFX.click();
          openShopAndCottageModal();
        } else {
          SFX.click();
          selectedFurnId = selectedFurnId === fid ? null : fid;
          openShopAndCottageModal();
        }
      };

      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
    });
  });

  if (stageEl) {
    stageEl.addEventListener("click", (e) => {
      if (!selectedFurnId || state.furnitureLocked) return;
      if (e.target.closest("button") || e.target.closest(".furn-node")) return;
      const item = SHOP_ITEMS.find(x => x.id === selectedFurnId);
      if (!item) return;
      window.pushCottageLayoutUndo();
      const cur = getFurnCoords(item);
      const rect = stageEl.getBoundingClientRect();
      const rawLeft = ((e.clientX - rect.left) / rect.width) * 100 - item.defWidth / 2;
      const rawBottom = ((rect.bottom - e.clientY) / rect.height) * 100 - 4;
      const clamped = clampFurnCoords(rawLeft, rawBottom, item.defWidth);
      if (!state.furniturePos) state.furniturePos = {};
      state.furniturePos[selectedFurnId] = { left: clamped.left, bottom: clamped.bottom, scale: cur.scale || 1, flipX: !!cur.flipX };
      window._cottageLayoutDirty = true;
      window._lastDroppedFurnId = selectedFurnId;
      if (typeof saveLegacyStateIntoActiveRoom === "function") saveLegacyStateIntoActiveRoom();
      saveState();
      SFX.click();
      openShopAndCottageModal();
    });
  }

  const stopPrevBtn = document.getElementById("btn-stop-preview");
  if (stopPrevBtn) {
    stopPrevBtn.addEventListener("click", () => {
      SFX.click();
      previewItemId = null;
      openShopAndCottageModal();
    });
  }

  document.querySelectorAll(".shop-preview-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const id = btn.getAttribute("data-preview-id");
      previewItemId = previewItemId === id ? null : id;
      openShopAndCottageModal();
      if (previewItemId) {
        const mb = document.getElementById("modal-body");
        if (mb) mb.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  });

  document.querySelectorAll(".shop-wand-dual-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const act = btn.getAttribute("data-wand-act");
      const id = btn.getAttribute("data-shop-id");
      const targetHero = btn.getAttribute("data-target-hero") || state.hero;
      const eq = getHeroEquipObj(targetHero);
      if (!state.heroWeaponMode || typeof state.heroWeaponMode !== "object") {
        state.heroWeaponMode = { purin: "held", pochacco: "held", cinnamon: "held" };
      }
      const curMode = (typeof getHeroWeaponMode === "function") ? getHeroWeaponMode(targetHero, state.activeSkin || "default") : "held";
      const isEq = eq.wands.includes(id);
      const isHeldThis = (curMode === "held" && isEq && eq.wands[0] === id);

      if (act === "hold") {
        if (isHeldThis) {
          // 點擊「✋ 手持中」→ 卸下這把武器
          eq.wands = eq.wands.filter(x => x !== id);
        } else {
          // 點擊「✋ 拿手上 / 換手持」→ 切為手拿模式並把這把拉到第 1 位（原本手拿自動退為浮游）
          state.heroWeaponMode[targetHero] = "held";
          const rest = eq.wands.filter(x => x !== id);
          eq.wands = [id, ...rest].slice(0, 3);
        }
      } else if (act === "float") {
        if (isHeldThis) {
          // 點擊「✨ 改浮游」→ 若只有這把則切全浮游；若有多把則移到隊尾改浮游，由下一把接手拿
          if (eq.wands.length <= 1) {
            state.heroWeaponMode[targetHero] = "float";
          } else {
            eq.wands = [...eq.wands.filter(x => x !== id), id];
          }
        } else if (isEq) {
          // 點擊「✨ 浮游中 / 已隱藏」→ 卸下這把武器
          eq.wands = eq.wands.filter(x => x !== id);
        } else {
          // 點擊「✨ 開浮游」→ 加入浮游；若原本空手且在手拿/隱藏模式，切為浮游讓它直接浮起來
          if (eq.wands.length === 0 || curMode === "hidden") {
            state.heroWeaponMode[targetHero] = "float";
          }
          eq.wands = [...eq.wands, id].slice(-3);
        }
      }
      eq.wand = eq.wands[0] || "";
      previewItemId = null;
      if (typeof saveLegacyStateIntoActiveRoom === "function") saveLegacyStateIntoActiveRoom();
      saveState();
      renderHUD();
      openShopAndCottageModal();
    });
  });

    document.querySelectorAll(".shop-action-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const id = btn.getAttribute("data-shop-id");
      const targetHero = btn.getAttribute("data-target-hero") || state.hero;
      const item = SHOP_ITEMS.find(x => x.id === id);
      if (!item) return;
      if (!state.ownedItems) state.ownedItems = [];
      if (!state.placedFurniture) state.placedFurniture = [];

      if (!state.ownedItems.includes(id)) {
        if (item.honorOnly) {
          SFX.hit();
          showCottageBubble("🔒 請先於「🌟 榮譽通行證」達標訂製解鎖喔！");
          return;
        }
        if (item.type === "furniture" && (item.unlockLevel || 1) > (state.level || 1)) {
          SFX.hit();
          showCottageBubble(`🔒 冒險等級達到 ${item.unlockLevel} 級就會解鎖「${item.name}」囉！`);
          return;
        }
        if (state.stars < item.price) {
          btn.textContent = "⭐ 星星還不夠喔！";
          return;
        }
        state.stars -= item.price;
        state.ownedItems.push(id);
        if (item.type === "furniture") {
          if (typeof window.pushCottageLayoutUndo === "function") window.pushCottageLayoutUndo();
          state.placedFurniture.push(id);
          window._lastDroppedFurnId = id;
          if (!state.furnitureLocked) window._cottageLayoutDirty = true;
          if (item.freeGift && item.price === 0) {
            setTimeout(() => showCottageBubble(`🎁 免費領取成功！「${item.name}」已經幫你擺進小屋囉 ✨`), 120);
          }
        } else {
          const eq = getHeroEquipObj(targetHero);
          if (item.type === "wand") {
            if (!eq.wands.includes(id)) eq.wands = [...eq.wands, id].slice(-3);
            eq.wand = eq.wands[0] || "";
            if (state.heroWeaponMode && state.heroWeaponMode[targetHero] === "hidden") {
              state.heroWeaponMode[targetHero] = ((state.activeSkin || "default") === "default") ? "held" : "float";
            }
          } else {
            eq[item.type] = id;
          }
        }
        previewItemId = null;
        SFX.win();
      } else {
        if (item.type === "furniture") {
          if (typeof window.pushCottageLayoutUndo === "function") window.pushCottageLayoutUndo();
          if (state.placedFurniture.includes(id)) {
            state.placedFurniture = state.placedFurniture.filter(x => x !== id);
            if (selectedFurnId === id) selectedFurnId = null;
          } else {
            state.placedFurniture.push(id);
            window._lastDroppedFurnId = id;
            if (!state.furnitureLocked) selectedFurnId = id;
          }
          if (!state.furnitureLocked) window._cottageLayoutDirty = true;
        } else {
          const eq = getHeroEquipObj(targetHero);
          if (item.type === "wand") {
            if (eq.wands.includes(id)) {
              eq.wands = eq.wands.filter(x => x !== id);
            } else {
              eq.wands = [...eq.wands, id].slice(-3);
              if (state.heroWeaponMode && state.heroWeaponMode[targetHero] === "hidden") {
                state.heroWeaponMode[targetHero] = ((state.activeSkin || "default") === "default") ? "held" : "float";
              }
            }
            eq.wand = eq.wands[0] || "";
          } else {
            eq[item.type] = eq[item.type] === id ? "" : id;
          }
        }
        previewItemId = null;
      }
      if (typeof saveLegacyStateIntoActiveRoom === "function") saveLegacyStateIntoActiveRoom();
      saveState();
      renderHUD();
      openShopAndCottageModal();
    });
  });
}

// ====== 📬 SHARED MAILBOX & FRIEND POSTCARD SYSTEM (v6.11.0) ======
const MAILBOX_MAX_ITEMS = 20;
const MAILBOX_EXPIRE_MS = 14 * 24 * 60 * 60 * 1000;
const MAILBOX_UNPIN_GRACE_MS = 7 * 24 * 60 * 60 * 1000;
const MAILBOX_MAX_PINS = 10;
const FRIEND_MAIL_DAILY_SEND_CAP = 3;
const FRIEND_COOKIE_DAILY_CLAIM_CAP = 3;
const FRIEND_COOKIE_STARS = 5;
const FRIEND_QUICK_PHRASES = [
  "一起開心闖關！",
  "你的小屋好可愛！",
  "今天也辛苦囉！",
  "無限塔加油！",
  "我們一起玩雙人打王吧！",
  "你是最棒的夥伴！"
];
const MAIL_BAD_WORDS = ["白痴", "笨蛋", "智障", "去死", "廢物", "幹你", "他媽", "三小", "靠北", "神經病"];
let _lastFriendMailSyncAt = 0;

function getMailboxSender(preferred = "") {
  if (preferred) return resolveMailboxText(preferred);
  const pool = ["🍮 布丁狗", "🐾 帕恰狗"];
  if (state && state.cinnamonUnlocked) pool.push("☁️ {{CIN_ZH}}");
  return resolveMailboxText(pool[Math.floor(Math.random() * pool.length)]);
}

function resolveMailboxText(str) {
  const s = String(str || "");
  if (typeof resolveStoryText === "function") return resolveStoryText(s);
  const cinZh = (state && state.cinnamonUnlocked) ? "大耳狗" : "雲朵好友";
  const cinEn = (state && state.cinnamonUnlocked) ? "Cinnamoroll" : "Momo";
  return s.replace(/\{\{CIN_ZH\}\}/g, cinZh).replace(/\{\{CIN_EN\}\}/g, cinEn);
}

function isCloudMailEnabled() {
  if (state && state.friendMailEnabled === false) return false;
  return !!(typeof cloudSession !== "undefined" && cloudSession && cloudSession.loggedIn && cloudSession.username);
}

function normalizeMailAddr(raw) {
  return String(raw || "").replace(/[^0-9]/g, "").slice(0, 6);
}

function formatMailAddr(raw) {
  const digits = normalizeMailAddr(raw);
  return digits.length === 6 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : digits;
}

function generateRandomMailAddr() {
  return String(100000 + Math.floor(Math.random() * 900000));
}

function ensureMailAddr() {
  if (!state) return "";
  if (!isCloudMailEnabled()) return normalizeMailAddr(state.mailAddr || "");
  let cur = normalizeMailAddr(state.mailAddr || "");
  if (cur.length !== 6) {
    cur = generateRandomMailAddr();
    state.mailAddr = cur;
    saveState();
  }
  return cur;
}

function regenerateMailAddr() {
  if (!state || !isCloudMailEnabled()) return "";
  state.mailAddr = generateRandomMailAddr();
  saveState();
  if (typeof pushToCloud === "function") pushToCloud(true).catch(() => {});
  return state.mailAddr;
}

function sanitizeFriendMailText(raw) {
  let s = String(raw || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 40);
  if (!s) return { ok: false, reason: "請先輸入或點選一句鼓勵的話喔！" };
  if (/\d{8,10}/.test(s.replace(/[-\s]/g, ""))) {
    return { ok: false, reason: "為了保護隱私，信件不能包含電話號碼喔！" };
  }
  for (const w of MAIL_BAD_WORDS) {
    if (s.includes(w)) return { ok: false, reason: "請使用溫馨有禮貌的鼓勵話語喔！" };
  }
  return { ok: true, text: s };
}


// v6.50.50: 640x360 JPEG 拍立得明信片定格（上限放寬至 200K 字元；支援進信箱前自動快取＋離屏完整合成備援）
function captureCottagePostcardDataUrl(maxChars = 200000) {
  return new Promise(async (resolve) => {
    try {
      const W = 640, H = 360;
      const encodeCanvasWithBudget = (cvs) => {
        const qualities = [0.72, 0.64, 0.56];
        for (const q of qualities) {
          const url = cvs.toDataURL("image/jpeg", q);
          if (url && url.startsWith("data:image/jpeg;base64,") && url.length <= maxChars) return url;
        }
        const cvs2 = document.createElement("canvas");
        cvs2.width = 480;
        cvs2.height = 270;
        const ctx2 = cvs2.getContext("2d");
        if (ctx2) {
          ctx2.drawImage(cvs, 0, 0, 480, 270);
          const url2 = cvs2.toDataURL("image/jpeg", 0.66);
          if (url2 && url2.length <= maxChars) return url2;
        }
        return "";
      };

      const drawCover = (ctx, img, dx, dy, dw, dh) => {
        if (!img || !img.complete || !img.naturalWidth || !img.naturalHeight) return false;
        const sc = Math.max(dw / img.naturalWidth, dh / img.naturalHeight);
        const cw = img.naturalWidth * sc;
        const ch = img.naturalHeight * sc;
        ctx.drawImage(img, dx + (dw - cw) / 2, dy + (dh - ch) / 2, cw, ch);
        return true;
      };

      const drawContain = (ctx, img, dx, dy, dw, dh, flipX = false) => {
        if (!img || !img.complete || !img.naturalWidth || !img.naturalHeight) return false;
        const sc = Math.min(dw / img.naturalWidth, dh / img.naturalHeight);
        const cw = img.naturalWidth * sc;
        const ch = img.naturalHeight * sc;
        ctx.save();
        if (flipX) {
          ctx.translate(dx + dw, dy);
          ctx.scale(-1, 1);
          ctx.drawImage(img, (dw - cw) / 2, (dh - ch) / 2, cw, ch);
        } else {
          ctx.drawImage(img, dx + (dw - cw) / 2, dy + (dh - ch) / 2, cw, ch);
        }
        ctx.restore();
        return true;
      };

      const curRoomId = (state && state.activeRoomId) || "room1";
      const curBgId = (state && state.activeBg) || "bg_default";

      // Path 1: Live #cottage-stage DOM capture (100% verbatim)
      const stage = document.getElementById("cottage-stage");
      if (stage) {
        const sRect = stage.getBoundingClientRect();
        if (sRect.width > 10 && sRect.height > 10) {
          const cvs = document.createElement("canvas");
          cvs.width = W;
          cvs.height = H;
          const ctx = cvs.getContext("2d");
          if (ctx) {
            ctx.fillStyle = "#FFFDF9";
            ctx.fillRect(0, 0, W, H);
            const bgImg = stage.querySelector("img[alt='小屋場景']");
            drawCover(ctx, bgImg, 0, 0, W, H);

            const nodes = [];
            stage.querySelectorAll(".furn-node, .cottage-minipet, #cottage-pet-lead, #cottage-pet-partner, #cottage-pet-third, [data-wall-art-node]").forEach(el => {
              if (!el || el.classList.contains("hidden")) return;
              const r = el.getBoundingClientRect();
              if (r.width <= 1 || r.height <= 1) return;
              const z = Number(window.getComputedStyle(el).zIndex) || 10;
              nodes.push({ el, r, z });
            });
            stage.querySelectorAll("img").forEach(im => {
              if (im === bgImg) return;
              const parent = im.parentElement;
              if (!parent || parent.closest(".furn-node, .cottage-minipet, #cottage-pet-lead, #cottage-pet-partner, #cottage-pet-third")) return;
              const r = im.getBoundingClientRect();
              if (r.width >= 30 && r.height >= 24 && r.top < sRect.top + sRect.height * 0.55) {
                const z = Number(window.getComputedStyle(parent).zIndex) || 6;
                nodes.push({ el: im, r, z, isCover: true });
              }
            });
            nodes.sort((a, b) => a.z - b.z);

            for (const nd of nodes) {
              const dx = ((nd.r.left - sRect.left) / sRect.width) * W;
              const dy = ((nd.r.top - sRect.top) / sRect.height) * H;
              const dw = (nd.r.width / sRect.width) * W;
              const dh = (nd.r.height / sRect.height) * H;
              const imgs = nd.el.tagName === "IMG" ? [nd.el] : Array.from(nd.el.querySelectorAll("img"));
              for (const im of imgs) {
                if (im.classList.contains("hidden")) continue;
                const tr = window.getComputedStyle(im).transform || "";
                const flipX = tr.includes("matrix(-1") || tr.includes("scaleX(-1)");
                if (nd.isCover) drawCover(ctx, im, dx, dy, dw, dh);
                else drawContain(ctx, im, dx, dy, dw, dh, flipX);
              }
            }
            const outUrl = encodeCanvasWithBudget(cvs);
            if (outUrl) {
              window._cachedCottagePostcardSnap = { roomId: curRoomId, bgId: curBgId, dataUrl: outUrl, ts: Date.now() };
              resolve(outUrl);
              return;
            }
          }
        }
      }

      // Path 2: Fresh cached snapshot taken right before leaving Cottage to Mailbox
      const cached = window._cachedCottagePostcardSnap;
      if (cached && cached.dataUrl && cached.roomId === curRoomId && cached.bgId === curBgId && (Date.now() - (cached.ts || 0)) < 900000) {
        if (cached.dataUrl.length <= maxChars) {
          resolve(cached.dataUrl);
          return;
        }
      }

      // Path 3: Offscreen state-based synthesis (when Mailbox opened directly from Map)
      const loadImg = (src) => new Promise((res) => {
        if (!src) { res(null); return; }
        const im = new Image();
        im.crossOrigin = "anonymous";
        im.onload = () => res(im);
        im.onerror = () => res(null);
        im.src = src;
      });
      const cvs = document.createElement("canvas");
      cvs.width = W;
      cvs.height = H;
      const ctx = cvs.getContext("2d");
      if (!ctx) { resolve(""); return; }
      ctx.fillStyle = "#FFFDF9";
      ctx.fillRect(0, 0, W, H);

      const themes = (typeof COTTAGE_THEMES !== "undefined" && Array.isArray(COTTAGE_THEMES)) ? COTTAGE_THEMES : [];
      const bgObj = themes.find(b => b && b.id === curBgId) || themes[0];
      const bgIm = await loadImg(bgObj ? bgObj.img : "");
      if (bgIm) drawCover(ctx, bgIm, 0, 0, W, H);

      // Wall art
      const waObj = (typeof resolveWallArtObj === "function") ? resolveWallArtObj(state.wallArt) : null;
      if (waObj && waObj.img) {
        const waIm = await loadImg(waObj.img);
        if (waIm) {
          const waPos = (typeof getActiveRoomWallArtPos === "function") ? getActiveRoomWallArtPos() : { left: 66, top: 14, size: "md" };
          const waW = ((typeof WALL_ART_SIZE_WIDTH === "object" && WALL_ART_SIZE_WIDTH[waPos.size]) || 21) / 100 * W;
          const waH = waW * 0.75;
          const waX = ((waPos.left || 66) / 100) * W;
          const waY = ((waPos.top || 14) / 100) * H;
          if (typeof drawCottageWallArtOnCanvas === "function") drawCottageWallArtOnCanvas(ctx, waIm, waX, waY, waW, waH);
          else drawCover(ctx, waIm, waX, waY, waW, waH);
        }
      }

      // Furniture
      const shopPool = (typeof SHOP_ITEMS !== "undefined" && Array.isArray(SHOP_ITEMS)) ? SHOP_ITEMS : [];
      const placed = Array.isArray(state.placedFurniture) ? state.placedFurniture : [];
      const furnEntries = placed.map(fid => {
        const id = typeof fid === "string" ? fid : (fid && fid.id);
        const it = shopPool.find(x => x && x.id === id && x.img);
        if (!it) return null;
        const pos = (typeof getFurnCoords === "function") ? getFurnCoords(it) : { left: it.defLeft || 10, bottom: it.defBottom || 8, width: it.defWidth || 18, scale: 1, flipX: false };
        const z = it.isRug ? 11 : (typeof calcDepthZ === "function" ? calcDepthZ(pos.bottom) : 25);
        return { it, pos, z };
      }).filter(Boolean).sort((a, b) => a.z - b.z);

      for (const f of furnEntries) {
        const im = await loadImg(f.it.img);
        if (!im || !im.naturalWidth) continue;
        const dw = (f.pos.width * (f.pos.scale || 1) / 100) * W;
        const dh = dw * (im.naturalHeight / im.naturalWidth);
        const dx = (f.pos.left / 100) * W;
        const dy = H - (f.pos.bottom / 100) * H - dh;
        drawContain(ctx, im, dx, dy, dw, dh, !!f.pos.flipX);
      }

      // Heroes (lead + partner + third if unlocked)
      const hasCin = !!(state && state.cinnamonUnlocked);
      const heroList = hasCin ? ["purin", "pochacco", "cinnamon"] : ["purin", "pochacco"];
      const heroSpots = [
        { left: 39, bottom: 12, w: 19 },
        { left: 61, bottom: 10, w: 18 },
        { left: 18, bottom: 14, w: 18 }
      ];
      for (let i = 0; i < heroList.length; i++) {
        const hid = heroList[i];
        const hSrc = (typeof getHeroSkinImg === "function") ? getHeroSkinImg(hid, state.activeSkin || "default") : `./assets/${hid}.webp`;
        const hIm = await loadImg(hSrc);
        if (!hIm || !hIm.naturalWidth) continue;
        const sp = heroSpots[i];
        const dw = (sp.w / 100) * W;
        const dh = dw * (hIm.naturalHeight / hIm.naturalWidth);
        const dx = (sp.left / 100) * W;
        const dy = H - (sp.bottom / 100) * H - dh;
        drawContain(ctx, hIm, dx, dy, dw, dh, false);
      }

      // Active mini pets
      const petPool = (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) ? MINI_PETS : [];
      const activePets = (Array.isArray(state.activeMiniPets) ? state.activeMiniPets : []).slice(0, 3);
      const petSpots = [
        { left: 10, bottom: 5, w: 12.5 },
        { left: 78, bottom: 5, w: 12.5 },
        { left: 53, bottom: 8, w: 12 }
      ];
      for (let i = 0; i < activePets.length; i++) {
        const pObj = petPool.find(x => x && x.id === activePets[i]);
        if (!pObj || !pObj.img) continue;
        const pIm = await loadImg(pObj.img);
        if (!pIm || !pIm.naturalWidth) continue;
        const sp = petSpots[i % petSpots.length];
        const dw = (sp.w / 100) * W;
        const dh = dw * (pIm.naturalHeight / pIm.naturalWidth);
        const dx = (sp.left / 100) * W;
        const dy = H - (sp.bottom / 100) * H - dh;
        drawContain(ctx, pIm, dx, dy, dw, dh, false);
      }

      const offUrl = encodeCanvasWithBudget(cvs);
      resolve(offUrl || "");
    } catch (_) {
      resolve("");
    }
  });
}

function buildCottagePostcardSnapshot() {
  const hasCinn = !!(state && state.cinnamonUnlocked);
  const heroId = (hasCinn || state.hero !== "cinnamon") && typeof HEROES !== "undefined" && HEROES[state.hero] ? state.hero : "purin";
  const rawFurn = Array.isArray(state.placedFurniture)
    ? state.placedFurniture.map(f => (typeof f === "string" ? f : (f && f.id))).filter(Boolean).slice(0, 8)
    : [];
  const fPosMap = (state.furniturePos && typeof state.furniturePos === "object") ? state.furniturePos : {};
  const furnItems = rawFurn.map(fid => {
    const p = fPosMap[fid];
    if (!p || typeof p !== "object") return { id: fid };
    return {
      id: fid,
      l: typeof p.left === "number" ? Math.round(p.left * 10) / 10 : undefined,
      b: typeof p.bottom === "number" ? Math.round(p.bottom * 10) / 10 : undefined,
      s: typeof p.scale === "number" ? Math.round(p.scale * 100) / 100 : undefined,
      fx: p.flipX ? 1 : 0
    };
  });
  const maxPets = (typeof getMaxActiveMiniPets === "function") ? getMaxActiveMiniPets() : 3;
  const activePets = (Array.isArray(state.activeMiniPets) ? state.activeMiniPets : [])
    .filter(pid => pid && (!state.ownedMiniPets || Number(state.ownedMiniPets[pid]) > 0))
    .slice(0, maxPets)
    .map(pid => {
      const pObj = (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) ? MINI_PETS.find(x => x.id === pid) : null;
      const dispName = (pObj && typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(pObj) : (pObj ? pObj.name : "");
      return { id: pid, name: String(dispName || "").slice(0, 10) };
    });
  const wallObj = (typeof resolveWallArtObj === "function") ? resolveWallArtObj(state.wallArt) : null;
  const titleTxt = (typeof getComposedTitleText === "function") ? getComposedTitleText() : "知識小冒險家";
  return {
    bgId: state.activeBg || "bg_default",
    roomId: state.activeRoomId || "room1",
    weather: state.activeWeather || "none",
    hero: heroId,
    isCin: heroId === "cinnamon",
    activeSkin: state.activeSkin || "default",
    heroEquips: (state.heroEquips && typeof state.heroEquips === "object") ? JSON.parse(JSON.stringify(state.heroEquips)) : null,
    heroWeaponMode: (state.heroWeaponMode && typeof state.heroWeaponMode === "object") ? JSON.parse(JSON.stringify(state.heroWeaponMode)) : null,
    wallArtId: wallObj ? wallObj.id : (typeof state.wallArt === "string" ? state.wallArt : ""),
    title: String(titleTxt || "").slice(0, 22),
    furnIds: rawFurn.slice(0, 4),
    furnItems,
    activePets
  };
}

function renderPostcardPreviewHtml(pc) {
  if (!pc || typeof pc !== "object") return "";
  const themes = (typeof COTTAGE_THEMES !== "undefined" && Array.isArray(COTTAGE_THEMES)) ? COTTAGE_THEMES : [];
  const bgObj = themes.find(b => b && b.id === pc.bgId) || themes[0];
  const bgUrl = bgObj ? bgObj.img : "";
  const receiverHasCin = !!(state && state.cinnamonUnlocked);
  const safeHeroId = (pc.hero === "cinnamon" && !receiverHasCin) ? "pochacco" : (pc.hero || "purin");
  const cloudMaskHint = (pc.hero === "cinnamon" && !receiverHasCin)
    ? `<span class="px-1.5 py-0.5 rounded-full bg-sky-100/95 text-sky-800 text-[10px] font-black shadow">☁️ 神秘雲朵好友來訪</span>`
    : "";
  const weatherLabelMap = { none: "", starlight: "✨ 星光夜", sakura: "🌸 櫻花雨", snow: "❄️ 暖雪紛飛", rainbow: "🌈 彩虹晴空", hearts: "💖 愛心泡泡" };
  const wLabel = weatherLabelMap[pc.weather] || "";

  let wallArtHtml = "";
  if (pc.wallArtId && typeof resolveWallArtObj === "function") {
    const waObj = resolveWallArtObj(pc.wallArtId);
    const rawWaImg = (waObj && typeof waObj.img === "string") ? waObj.img.trim() : "";
    if (rawWaImg && /^(data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+|\.\/assets\/[^\s"'<>\\]+)$/i.test(rawWaImg)) {
      const safeWaImg = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe(rawWaImg) : rawWaImg.replace(/["'<>]/g, "");
      wallArtHtml = `<div class="absolute top-[11%] left-[12%] w-[19%] aspect-[4/3] rounded-lg border-2 border-amber-200 bg-white overflow-hidden shadow-xs z-[5] pointer-events-none"><img referrerpolicy="no-referrer" src="${safeWaImg}" alt="" class="w-full h-full object-cover" /></div>`;
    }
  }

  const shopPool = (typeof SHOP_ITEMS !== "undefined" && Array.isArray(SHOP_ITEMS)) ? SHOP_ITEMS : [];
  const furnEntries = Array.isArray(pc.furnItems) && pc.furnItems.length
    ? pc.furnItems
    : (Array.isArray(pc.furnIds) ? pc.furnIds.map(id => ({ id })) : []);
  const fallbackSpots = [
    { left: 6, bottom: 5, width: 17 },
    { left: 74, bottom: 6, width: 17 },
    { left: 20, bottom: 3, width: 15 },
    { left: 63, bottom: 4, width: 15 }
  ];
  const furnLayersHtml = furnEntries.slice(0, 6).map((fe, idx) => {
    const fid = typeof fe === "string" ? fe : (fe && fe.id);
    const it = shopPool.find(x => x && x.id === fid && x.img);
    if (!it) return "";
    const fb = fallbackSpots[idx % fallbackSpots.length];
    const leftPct = (typeof fe.l === "number") ? Math.max(2, Math.min(80, fe.l)) : (typeof it.defLeft === "number" ? it.defLeft : fb.left);
    const botPct = (typeof fe.b === "number") ? Math.max(2, Math.min(34, fe.b)) : (typeof it.defBottom === "number" ? it.defBottom : fb.bottom);
    const sc = (typeof fe.s === "number" && fe.s > 0.4 && fe.s < 1.8) ? fe.s : 1;
    const wPct = Math.max(8, Math.min(28, (it.defWidth || fb.width) * sc * 0.85));
    const flipCss = fe.fx ? "transform:scaleX(-1);" : "";
    const zIdx = it.isRug ? 4 : Math.max(6, Math.min(14, 15 - Math.round(botPct / 3)));
    return `<img referrerpolicy="no-referrer" src="${it.img}" alt="" style="left:${leftPct}%;bottom:${botPct}%;width:${wPct.toFixed(1)}%;z-index:${zIdx};${flipCss}" class="absolute h-auto object-contain sprite-cutout pointer-events-none" />`;
  }).join("");

  const petPool = (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) ? MINI_PETS : [];
  const petSpots = [
    { left: 10, bottom: 5, w: 13.5 },
    { left: 77, bottom: 5, w: 13.5 },
    { left: 66, bottom: 18, w: 12.5 }
  ];
  const petsHtml = (Array.isArray(pc.activePets) ? pc.activePets : []).slice(0, 3).map((pe, idx) => {
    const pid = typeof pe === "string" ? pe : (pe && pe.id);
    const pObj = petPool.find(x => x && x.id === pid);
    if (!pObj || !pObj.img) return "";
    if (!receiverHasCin && (pid === "pet_cinnamon" || /cinnamon/i.test(pid))) return "";
    const sp = petSpots[idx % petSpots.length];
    return `<img referrerpolicy="no-referrer" src="${pObj.img}" alt="" style="left:${sp.left}%;bottom:${sp.bottom}%;width:${sp.w}%;z-index:18;" class="absolute h-auto object-contain sprite-cutout pointer-events-none" />`;
  }).join("");

  const heroVisual = (typeof renderHeroLayersHtml === "function")
    ? `<div class="w-20 h-20 sm:w-24 sm:h-24 relative flex items-end justify-center">${renderHeroLayersHtml(safeHeroId)}</div>`
    : `<div class="text-3xl">${safeHeroId === "pochacco" ? "🐾" : "🍮"}</div>`;
  const rawCard = `
    <div class="p-2 rounded-2xl bg-white border-2 border-pink-200 shadow-xs space-y-1.5">
      <div class="relative aspect-[16/9] max-h-40 w-full mx-auto rounded-xl overflow-hidden bg-gradient-to-br from-amber-50 via-pink-50 to-sky-50 border border-pink-100">
        ${bgUrl ? `<img referrerpolicy="no-referrer" src="${bgUrl}" alt="好友小屋明信片" class="absolute inset-0 w-full h-full object-cover opacity-95 pointer-events-none" />` : ""}
        ${wallArtHtml}
        ${furnLayersHtml}
        ${petsHtml}
        <div class="absolute bottom-1.5 left-1/2 -translate-x-1/2 z-20 flex items-end gap-2 pointer-events-none">${heroVisual}</div>
        <div class="absolute top-1.5 left-1.5 z-30 flex items-center gap-1">
          <span class="px-2 py-0.5 rounded-full bg-white/95 text-pink-700 text-[10px] font-black shadow-xs">📸 小屋明信片</span>
          ${wLabel ? `<span class="px-1.5 py-0.5 rounded-full border border-amber-200 text-amber-900 text-[10px] font-black" style="background:rgba(255,253,249,0.95);">${wLabel}</span>` : ""}
        </div>
        ${cloudMaskHint ? `<div class="absolute top-1.5 right-1.5 z-30">${cloudMaskHint}</div>` : ""}
      </div>
      ${pc.title ? `<div class="text-[11px] font-black text-center text-amber-800 truncate">${escapeHtmlSafe(pc.title)}</div>` : ""}
    </div>
  `;
  if (pc.snapshotImg && typeof pc.snapshotImg === "string" && /^(data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+|\.\/assets\/[^\s"'<>\\]+)$/i.test(pc.snapshotImg.trim())) {
    const safeSrc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe(pc.snapshotImg.trim()) : pc.snapshotImg.trim().replace(/["'<>]/g, "");
    const snapCard = `
      <div class="p-2 rounded-2xl bg-white border-2 border-pink-200 shadow-xs space-y-1.5">
        <div class="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-amber-50 border border-pink-100 cursor-pointer pc-snap-zoom" data-snap-src="${safeSrc}">
          <img src="${safeSrc}" alt="小屋拍立得明信片" class="w-full h-full object-cover block" />
          <span class="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white/95 text-pink-700 text-[10px] font-black shadow-xs">📸 小屋明信片</span>
          <span class="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full text-[10px] font-black text-stone-700 border border-amber-200" style="background:rgba(255,253,249,0.92);">🔍 點擊放大</span>
        </div>
        ${pc.title ? `<div class="text-[11px] font-black text-center text-amber-800 truncate">${escapeHtmlSafe(pc.title)}</div>` : ""}
      </div>`;
    return (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe(snapCard, "w-3.5 h-3.5 inline-block object-contain align-[-2px] shrink-0") : snapCard;
  }
  return (typeof renderWatercolorHtmlSafe === "function")
    ? renderWatercolorHtmlSafe(rawCard, "w-3.5 h-3.5 inline-block object-contain align-[-2px] shrink-0")
    : rawCard;
}

function ensureMailbox() {
  if (!state) return [];
  if (!Array.isArray(state.mailbox)) state.mailbox = [];
  if (!Array.isArray(state.mailboxSeenIds)) state.mailboxSeenIds = [];
  if (!Array.isArray(state.mythicClueSentIds)) state.mythicClueSentIds = [];
  if (!Array.isArray(state.mailContacts)) state.mailContacts = [];
  if (!Array.isArray(state.mailMutedAddrs)) state.mailMutedAddrs = [];
  const now = Date.now();
  const curWk = (state.weekly && state.weekly.weekKey) || (typeof getWeekKey === "function" ? getWeekKey() : "");
  state.mailbox = state.mailbox.filter(m => {
    if (!m || !m.id) return false;
    if (m.pinned) return true;
    if (m.category === "quest" && !m.claimed && curWk && m.weekKey && m.weekKey !== curWk) {
      return false; // 跨週一自動過期，不留紅點壓力
    }
    if (m.claimed) {
      const expTs = Number(m.expireAt || 0);
      if (expTs > 0) {
        if (now > expTs) return false;
      } else {
        const refTs = Number(m.claimedAt || m.ts || 0);
        if (refTs > 0 && (now - refTs) > MAILBOX_EXPIRE_MS) return false;
      }
    }
    return true;
  });
  return state.mailbox;
}

function getUnreadMailboxCount() {
  if (!state || !Array.isArray(state.mailbox)) return 0;
  return state.mailbox.filter(m => m && !m.claimed && !m.dismissed).length;
}

// v6.32.0: 神話寶物「後進度」星光線索信（每科終身僅寄 1 封，0⭐/0EXP 零通膨）
function checkAndSendMythicClueLetters() {
  if (!state || typeof MYTHIC_UNLOCK_SPECS === "undefined" || typeof getMythicUnlockProgress !== "function") return 0;
  ensureMailbox();
  const clueCopy = {
    t121: {
      title: "📖 書頁裡發光的神筆秘密",
      body: "我們一起讀了好多好多故事，書櫃深處的「星語神筆」好像聽到我們的聲音了！它最喜歡陪著愛讀國語、細心答題的小冒險家，快去百寶圖鑑看看還差幾步就能和它見面吧！"
    },
    t122: {
      title: "✨ 會算星星的神話量尺",
      body: "哇！你解開數字謎題的樣子太厲害了，連藏在星光裡的「星算神尺」都在偷偷發亮！試著在數學冒險裡累積 3 連對或繼續答題，一起去百寶圖鑑看看還差幾步吧！"
    },
    t123: {
      title: "🌿 森林與星空寄來的神鏡信號",
      body: "從小花草、動物到星空，你都觀察得好仔細！「星森神鏡」已經注意到我們的足跡了——記得多帶小跟班散步、餵點心並繼續探索自然，快打開百寶圖鑑看看還差幾步吧！"
    },
    t124: {
      title: "🏮 環島地圖上亮起的神話彩燈",
      body: "我們一起認識了好多台灣各地的故事與文化，地圖角落的「星光同心燈」終於亮起微光了！試著挑戰零失誤過關或到重溫道場淨化錯題，快去百寶圖鑑瞧瞧還差幾步吧！"
    },
    t125: {
      title: "🪽 隨著英文歌聲飛來的神話羽毛",
      body: "你的英文節奏越來越棒了，連雲端上的「晨光精靈羽」都跟著閃閃發光！在英文冒險裡善用小精靈提示答題、或是多累積英文答對數，快去百寶圖鑑看看離破冰神話還差幾步吧！"
    }
  };
  let sent = 0;
  MYTHIC_UNLOCK_SPECS.forEach(spec => {
    if (state.mythicClueSentIds.includes(spec.id)) return;
    const mp = getMythicUnlockProgress(spec.id);
    const copy = clueCopy[spec.id];
    if (mp && mp.clueReady && !mp.owned && copy) {
      const ok = pushMailboxItem({
        id: `mythic_clue_${spec.id}`,
        category: "mythic_clue",
        sender: getMythicSenderBySubject(spec.subject),
        title: copy.title,
        body: copy.body,
        mythicSubject: spec.subject,
        rewards: { stars: 0, exp: 0, eggStep: 0 }
      });
      if (ok) {
        state.mythicClueSentIds.push(spec.id);
        sent++;
      }
    }
  });
  if (sent > 0) {
    saveState();
    if (typeof renderHUD === "function") renderHUD();
  }
  return sent;
}

// v6.32.1: 依三位隊長技對應學科決定神話信寄件小夥伴（國語／社會→布丁狗、數學／自然→帕恰狗、英文→大耳狗且防劇透退回）
function getMythicSenderBySubject(subject) {
  const s = String(subject || "");
  if (s === "國語" || s === "社會") return "🍮 布丁狗";
  if (s === "數學" || s === "自然") return "🐾 帕恰狗";
  if (s === "英文") {
    if (state && state.cinnamonUnlocked) return "☁️ {{CIN_ZH}}";
    return (state && state.hero === "pochacco") ? "🐾 帕恰狗" : "🍮 布丁狗";
  }
  return "🍮 布丁狗";
}

// v6.32.0: 神話寶物甦醒「👑 紀念慶典信」（終身每件 1 封，0⭐/0EXP 零通膨，可⭐永久收藏＋🔊朗讀）
function sendMythicUnlockCelebrationLetters(unlockedItems) {
  if (!state || !Array.isArray(unlockedItems) || unlockedItems.length === 0) return 0;
  ensureMailbox();
  let sent = 0;
  unlockedItems.forEach(item => {
    if (!item || !item.id) return;
    const ok = pushMailboxItem({
      id: `mythic_unlock_${item.id}`,
      category: "mythic_clue",
      sender: getMythicSenderBySubject(item.subject),
      title: `👑 神話甦醒！獲得「${item.shortName || item.name}」`,
      body: `太棒啦！你一步一步完成了【${item.subject}】的三大神話試煉，成功喚醒傳說中的「${item.friendlyName || item.name}」！這封星光紀念信可以按右上角星星永久收藏起來喔～快去百寶箱裝備上陣吧！`,
      mythicSubject: item.subject,
      rewards: { stars: 0, exp: 0, eggStep: 0 }
    });
    if (ok) sent++;
  });
  if (sent > 0) {
    saveState();
    if (typeof renderHUD === "function") renderHUD();
  }
  return sent;
}

function pushMailboxItem(raw) {
  if (!state || !raw || !raw.id) return false;
  ensureMailbox();
  const id = String(raw.id);
  if (state.mailboxSeenIds.includes(id) || state.mailbox.some(m => m && m.id === id)) {
    return false;
  }
  const r = raw.rewards && typeof raw.rewards === "object" ? raw.rewards : {};
  const item = {
    id,
    category: String(raw.category || "system"),
    sender: getMailboxSender(raw.sender || ""),
    title: resolveMailboxText(raw.title || "小夥伴的來信"),
    body: resolveMailboxText(raw.body || ""),
    rewards: {
      stars: Math.max(0, Number(r.stars != null ? r.stars : (raw.stars || 0)) || 0),
      exp: Math.max(0, Number(r.exp != null ? r.exp : (raw.exp || 0)) || 0),
      eggStep: Math.max(0, Number(r.eggStep || 0) || 0),
      items: Array.isArray(r.items) ? r.items.slice() : []
    },
    giftBox: !!raw.giftBox,
    giftRevealed: raw.giftRevealed ? String(raw.giftRevealed) : "",
    postcard: raw.postcard && typeof raw.postcard === "object" ? raw.postcard : null,
    fromAddr: raw.fromAddr ? normalizeMailAddr(raw.fromAddr) : "",
    questType: raw.questType ? String(raw.questType) : "",
    questSubject: raw.questSubject ? String(raw.questSubject) : "",
    questStageId: raw.questStageId ? String(raw.questStageId) : "",
    questStageName: raw.questStageName ? String(raw.questStageName) : "",
    weekKey: raw.weekKey ? String(raw.weekKey) : "",
    questDone: !!raw.questDone,
    companionNote: raw.companionNote ? String(raw.companionNote).trim().slice(0, 40) : "",
    mythicSubject: raw.mythicSubject ? String(raw.mythicSubject) : "",
    dismissed: !!raw.dismissed,
    claimed: false,
    claimedAt: 0,
    pinned: !!raw.pinned,
    ts: Number(raw.ts || Date.now())
  };
  state.mailbox.unshift(item);
  state.mailboxSeenIds.push(id);
  if (state.mailboxSeenIds.length > 30) state.mailboxSeenIds = state.mailboxSeenIds.slice(-30);

  const countNonPinned = () => state.mailbox.filter(m => !m.pinned).length;
  while (countNonPinned() > MAILBOX_MAX_ITEMS) {
    let dropIdx = -1;
    for (let i = state.mailbox.length - 1; i >= 0; i--) {
      if (state.mailbox[i].claimed && !state.mailbox[i].pinned) { dropIdx = i; break; }
    }
    if (dropIdx >= 0) {
      state.mailbox.splice(dropIdx, 1);
      continue;
    }
    const mergeIdxs = [];
    for (let i = state.mailbox.length - 1; i >= 0 && mergeIdxs.length < 2; i--) {
      const m = state.mailbox[i];
      if (!m.claimed && !m.pinned && !m.giftBox && !m.postcard && (!m.rewards.items || m.rewards.items.length === 0)) {
        mergeIdxs.push(i);
      }
    }
    if (mergeIdxs.length === 2) {
      const older = state.mailbox[mergeIdxs[0]];
      const newer = state.mailbox[mergeIdxs[1]];
      newer.title = "📦 累積星星彙整信";
      newer.body = "布丁狗幫你把較早的未領獎勵通通裝進同一個大信封裡囉！";
      newer.rewards.stars = (newer.rewards.stars || 0) + (older.rewards.stars || 0);
      newer.rewards.exp = (newer.rewards.exp || 0) + (older.rewards.exp || 0);
      newer.rewards.eggStep = (newer.rewards.eggStep || 0) + (older.rewards.eggStep || 0);
      state.mailbox.splice(mergeIdxs[0], 1);
    } else {
      break;
    }
  }
  return true;
}

function rollParentGiftBoxBonus() {
  const r = Math.random();
  if (r < 0.45) return { eggStep: 2, stars: 0, bond: 0, label: "🥚 寵物蛋進度 +2" };
  if (r < 0.80) return { eggStep: 0, stars: 70, bond: 0, label: "🌟 幸運大加碼 +70 ⭐" };
  return { eggStep: 0, stars: 0, bond: 5, label: "💖 星光友誼 +5" };
}

let _mailboxClaimLock = false;
function claimMailboxItems(targetIds = null) {
  if (_mailboxClaimLock) return { count: 0, stars: 0, exp: 0, eggStep: 0, bond: 0, giftNotes: [] };
  _mailboxClaimLock = true;
  try {
    ensureMailbox();
    const idSet = Array.isArray(targetIds) ? new Set(targetIds) : null;
    const targets = state.mailbox.filter(m => m && !m.claimed && !(m.category === "quest" && !m.questDone) && (!idSet || idSet.has(m.id)));
    if (targets.length === 0) return { count: 0, stars: 0, exp: 0, eggStep: 0, bond: 0, giftNotes: [] };
    let totalStars = 0, totalExp = 0, totalEgg = 0, totalBond = 0;
    const giftNotes = [];
    const now = Date.now();
    targets.forEach(m => {
      m.claimed = true;
      m.claimedAt = now;
      const rw = m.rewards || {};
      if (m.category === "quest") {
        const used = (state.weekly && Number(state.weekly.parentQuestClaimsUsed || 0)) || 0;
        const todayS = (typeof getTodayStr === "function") ? getTodayStr() : "";
        const sameDay = !!(state.weekly && state.weekly.parentQuestLastClaimDate === todayS);
        if (used >= 2 || sameDay) {
          m.rewards = { stars: 0, exp: 0, eggStep: 0, items: [] };
        } else {
          totalStars += Math.max(0, Number(rw.stars || 0) || 0);
          totalExp += Math.max(0, Number(rw.exp || 0) || 0);
          totalEgg += Math.max(0, Number(rw.eggStep || 0) || 0);
          if (state.weekly && (rw.stars > 0 || rw.eggStep > 0)) {
            state.weekly.parentQuestClaimsUsed = used + 1;
            state.weekly.parentQuestLastClaimDate = todayS;
            state.weekly.parentQuestClaimed = (state.weekly.parentQuestClaimsUsed >= 2);
          }
        }
      } else {
        totalStars += Math.max(0, Number(rw.stars || 0) || 0);
        totalExp += Math.max(0, Number(rw.exp || 0) || 0);
        totalEgg += Math.max(0, Number(rw.eggStep || 0) || 0);
      }
      if (m.giftBox && !m.giftRevealed) {
        const bonus = rollParentGiftBoxBonus();
        totalStars += bonus.stars;
        totalEgg += bonus.eggStep;
        totalBond += bonus.bond;
        m.giftRevealed = bonus.label;
        giftNotes.push(bonus.label);
      }
    });
    if (totalStars > 0) state.stars = (state.stars || 0) + totalStars;
    let expAdded = 0;
    if (totalExp > 0 && typeof grantExp === "function") {
      const res = grantExp(totalExp);
      expAdded = (res && res.added) ? res.added : totalExp;
    }
    if (totalEgg > 0 && typeof addPetEggProgress === "function") {
      addPetEggProgress(totalEgg);
    }
    if (totalBond > 0) {
      state.bondExp = (state.bondExp || 0) + totalBond;
    }
    if (typeof syncAchievements === "function") syncAchievements();
    saveState();
    renderHUD();
    if (isCloudMailEnabled() && typeof pushToCloud === "function") {
      pushToCloud(true).catch(() => {});
    }
    return { count: targets.length, stars: totalStars, exp: expAdded, eggStep: totalEgg, bond: totalBond, giftNotes };
  } finally {
    _mailboxClaimLock = false;
  }
}

// v6.20.0: 家長一鍵派發「小夥伴任務便條」（每週最多領 2 次 +40⭐・🥚+1，每日限領 1 次，同時最多 1 張進行中）
function dispatchCompanionStudyQuest(type, subject = "", stageId = "", companionNote = "") {
  if (!state) return { ok: false, reason: "no_state" };
  if (typeof ensureDaily === "function") ensureDaily();
  ensureMailbox();
  const used = (state.weekly && Number(state.weekly.parentQuestClaimsUsed || 0)) || 0;
  if (used >= 2) return { ok: false, reason: "weekly_cap" };
  const todayS = (typeof getTodayStr === "function") ? getTodayStr() : "";
  if (state.weekly && state.weekly.parentQuestLastClaimDate === todayS) {
    return { ok: false, reason: "daily_cap" };
  }

  const qType = type === "exam" ? "exam" : "alarm";
  const qSubj = qType === "exam" ? String(subject || "國語").trim() : "";
  const qStageId = qType === "exam" ? String(stageId || "").trim() : "";
  const stObj = (qStageId && typeof STAGES !== "undefined") ? STAGES.find(s => s && s.id === qStageId) : null;
  const qStageName = stObj ? (stObj.short || stObj.name || qStageId) : "";

  // 同時最多 1 張進行中：新派發自動覆蓋先前的未領便條（不堆疊紅點）
  const replaced = state.mailbox.some(m => m && !m.claimed && !m.dismissed && m.category === "quest");
  state.mailbox = state.mailbox.filter(m => !(m && !m.claimed && !m.dismissed && m.category === "quest"));

  const targetDesc = qStageName ? `${qSubj}${qStageName}` : qSubj;
  const companions = [
    { sender: "🍮布丁狗", body: "一起去玩吧，完成後跟你分享焦糖星光小禮物！" },
    { sender: "🐾帕恰狗", body: "熱身完畢！跟我一起出發玩一趟，回來領小禮物喔！" }
  ];
  if (state.cinnamonUnlocked) {
    companions.push({ sender: "☁️{{CIN_ZH}}", body: "輕輕飛過來找你玩～一起完成後領小驚喜吧！" });
  }
  const picked = companions[Math.floor(Math.random() * companions.length)];
  const wkKey = (state.weekly && state.weekly.weekKey) || (typeof getWeekKey === "function" ? getWeekKey() : "wk");
  const rewards = { stars: 40, exp: 0, eggStep: 1 };
  const title = qType === "alarm"
    ? "走吧・記憶小鬧鐘"
    : `走吧・${targetDesc}`;
  const body = picked.body;

  const ok = pushMailboxItem({
    id: `companion_quest_${wkKey}_${qType}_${Date.now()}`,
    category: "quest",
    sender: picked.sender,
    title,
    body,
    rewards,
    questType: qType,
    questSubject: qSubj,
    questStageId: qStageId,
    questStageName: qStageName,
    weekKey: wkKey,
    questDone: false,
    companionNote: String(companionNote || "").trim().slice(0, 40)
  });
  if (!ok) return { ok: false, reason: "push_failed" };
  saveState();
  if (typeof renderHUD === "function") renderHUD();
  if (isCloudMailEnabled() && typeof pushToCloud === "function") {
    pushToCloud(true).catch(() => {});
  }
  return { ok: true, sender: resolveMailboxText(picked.sender), hasReward: true, replaced, used, targetDesc };
}

function markCompanionQuestDone(type, subject = "", stageId = "") {
  if (!state || !Array.isArray(state.mailbox)) return 0;
  const qType = type === "exam" ? "exam" : "alarm";
  const qSubj = String(subject || "").trim();
  const qStageId = String(stageId || "").trim();
  let updated = 0;
  state.mailbox.forEach(m => {
    if (!m || m.claimed || m.category !== "quest" || m.questDone) return;
    if (m.questType !== qType) return;
    if (qType === "exam") {
      if (m.questSubject && qSubj && m.questSubject !== qSubj) return;
      if (m.questStageId && qStageId !== m.questStageId) return;
    }
    m.questDone = true;
    m.dismissed = false;
    updated += 1;
  });
  if (updated > 0) {
    saveState();
    if (typeof renderHUD === "function") renderHUD();
    if (isCloudMailEnabled() && typeof pushToCloud === "function") {
      pushToCloud(true).catch(() => {});
    }
  }
  return updated;
}

function toggleMailboxPin(mailId) {
  ensureMailbox();
  const target = state.mailbox.find(m => m && m.id === mailId);
  if (!target) return { ok: false, reason: "not_found" };
  if (!target.pinned) {
    const curPins = state.mailbox.filter(m => m && m.pinned).length;
    if (curPins >= MAILBOX_MAX_PINS) return { ok: false, reason: "limit" };
    target.pinned = true;
    delete target.expireAt;
  } else {
    target.pinned = false;
    if (target.claimed) {
      target.expireAt = Date.now() + MAILBOX_UNPIN_GRACE_MS;
    }
  }
  saveState();
  return { ok: true, pinned: target.pinned, graceDays: (!target.pinned && target.claimed) ? 7 : 0 };
}

function deleteMailboxSystemItem(mailId) {
  if (!state || !Array.isArray(state.mailbox) || !mailId) return false;
  const idx = state.mailbox.findIndex(m => m && m.id === mailId && !m.pinned && m.claimed);
  if (idx < 0) return false;
  state.mailbox.splice(idx, 1);
  saveState();
  return true;
}

function muteMailboxSenderAddr(addr) {
  const clean = normalizeMailAddr(addr);
  if (!clean || !state) return false;
  if (!Array.isArray(state.mailMutedAddrs)) state.mailMutedAddrs = [];
  if (!state.mailMutedAddrs.includes(clean)) {
    state.mailMutedAddrs.push(clean);
    if (state.mailMutedAddrs.length > 20) state.mailMutedAddrs = state.mailMutedAddrs.slice(-20);
    saveState();
  }
  return true;
}

function unmuteMailboxSenderAddr(addrRaw) {
  if (!state) return false;
  const clean = normalizeMailAddr(addrRaw);
  if (!clean || !Array.isArray(state.mailMutedAddrs)) return false;
  const before = state.mailMutedAddrs.length;
  state.mailMutedAddrs = state.mailMutedAddrs.filter(a => normalizeMailAddr(a) !== clean);
  if (state.mailMutedAddrs.length === before) return false;
  saveState();
  return true;
}


async function syncFriendMailboxFromCloud(force = false) {
  if (!isCloudMailEnabled() || typeof fbReq !== "function") return 0;
  const now = Date.now();
  if (!force && (now - _lastFriendMailSyncAt) < 60000) return 0;
  _lastFriendMailSyncAt = now;
  const myAddr = ensureMailAddr();
  if (!myAddr) return 0;
  try {
    const data = await fbReq("GET", `rooms/_mailboxes/${myAddr}`);
    if (!data || typeof data !== "object") return 0;
    ensureDaily();
    const muted = Array.isArray(state.mailMutedAddrs) ? state.mailMutedAddrs : [];
    let addedCnt = 0;
    const keys = Object.keys(data);
    for (const k of keys) {
      const m = data[k];
      if (!m || typeof m !== "object") {
        fbReq("DELETE", `rooms/_mailboxes/${myAddr}/${k}`).catch(() => {});
        continue;
      }
      const ageMs = now - Number(m.ts || now);
      if (ageMs > MAILBOX_EXPIRE_MS) {
        fbReq("DELETE", `rooms/_mailboxes/${myAddr}/${k}`).catch(() => {});
        continue;
      }
      const fromAddr = normalizeMailAddr(m.fromAddr || "");
      if (!fromAddr || !muted.includes(fromAddr)) {
        const canGetCookie = (state.daily.friendCookieClaimed || 0) < FRIEND_COOKIE_DAILY_CLAIM_CAP;
        const cookieStars = (m.hasCookie && canGetCookie) ? FRIEND_COOKIE_STARS : 0;
        if (cookieStars > 0) state.daily.friendCookieClaimed = (state.daily.friendCookieClaimed || 0) + 1;
        const ok = pushMailboxItem({
          id: m.id || `fr_${k}`,
          category: "friend",
          sender: String(m.sender || "💌 好友"),
          title: m.postcard ? "📸 好友寄來的小屋明信片" : "💌 好友的鼓勵紙條",
          body: String(m.body || ""),
          rewards: { stars: cookieStars, exp: 0, eggStep: 0 },
          postcard: m.postcard || null,
          fromAddr,
          ts: Number(m.ts || now)
        });
        if (ok) addedCnt += 1;
      }
      fbReq("DELETE", `rooms/_mailboxes/${myAddr}/${k}`).catch(() => {});
    }
    if (addedCnt > 0) {
      saveState();
      if (typeof renderHUD === "function") renderHUD();
    }
    return addedCnt;
  } catch (e) {
    return 0;
  }
}

async function sendFriendMailToCloud(targetAddrRaw, nickRaw, msgRaw, includePostcard = true) {
  if (!isCloudMailEnabled()) return { ok: false, reason: "請先登入雲端帳號才能寄信給親友喔！" };
  if (typeof fbReq !== "function") return { ok: false, reason: "目前連線元件尚未就緒，請稍後再試。" };
  ensureDaily();
  if ((state.daily.friendMailSent || 0) >= FRIEND_MAIL_DAILY_SEND_CAP) {
    return { ok: false, reason: `今天已經寄出 ${FRIEND_MAIL_DAILY_SEND_CAP} 封好友信囉，明天再繼續互相打氣！` };
  }
  const myAddr = ensureMailAddr();
  const targetAddr = normalizeMailAddr(targetAddrRaw);
  if (targetAddr.length !== 6) return { ok: false, reason: "請輸入完整的 6 碼郵遞地址喔！" };
  if (targetAddr === myAddr) return { ok: false, reason: "不能寄信給自己的郵遞地址喔！" };
  const clean = sanitizeFriendMailText(msgRaw);
  if (!clean.ok) return clean;

  const mailId = `fm_${Date.now()}_${Math.floor(Math.random() * 900 + 100)}`;
  const myName = (cloudSession && cloudSession.username) ? cloudSession.username : "小冒險家";
  const payload = {
    id: mailId,
    fromAddr: myAddr,
    sender: `💌 ${String(myName).slice(0, 12)}`,
    body: clean.text,
    hasCookie: true,
    postcard: includePostcard ? await (async () => {
      const snap = buildCottagePostcardSnapshot();
      const imgData = (typeof captureCottagePostcardDataUrl === "function") ? await captureCottagePostcardDataUrl(200000) : "";
      if (imgData) snap.snapshotImg = imgData;
      return snap;
    })() : null,
    ts: Date.now()
  };

  try {
    await fbReq("PUT", `rooms/_mailboxes/${targetAddr}/${mailId}`, payload);
    state.daily.friendMailSent = (state.daily.friendMailSent || 0) + 1;
    // Save to frequent contacts (max 10)
    if (!Array.isArray(state.mailContacts)) state.mailContacts = [];
    const nick = String(nickRaw || "").trim().slice(0, 10) || `好友 ${formatMailAddr(targetAddr)}`;
    const existing = state.mailContacts.find(c => c && normalizeMailAddr(c.addr) === targetAddr);
    if (existing) {
      if (nickRaw && String(nickRaw).trim()) existing.nick = nick;
    } else {
      state.mailContacts.unshift({ addr: targetAddr, nick });
      if (state.mailContacts.length > 10) state.mailContacts = state.mailContacts.slice(0, 10);
    }
    saveState();
    if (typeof pushToCloud === "function") pushToCloud(true).catch(() => {});
    return { ok: true, targetAddr };
  } catch (e) {
    return { ok: false, reason: "網路連線暫時不穩，信件沒有寄出，請稍後再試一次！" };
  }
}

function formatMailboxDate(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function openSendFriendMailModal(opts = {}) {
  const fromCottage = !!(opts && opts.fromCottage);
  const presetAddr = normalizeMailAddr((opts && opts.presetAddr) || "");
  ensureDaily();
  if (!isCloudMailEnabled()) {
    showModal("✏️ 寫信給親友好友", `
      <div class="text-center space-y-3 py-2">
        <img src="${ASSETS.iconModalMail}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" />
        <div class="text-sm font-black text-indigo-900">登入雲端帳號後就能和親友互寄明信片！</div>
        <p class="text-xs font-bold text-stone-600 leading-relaxed">
          登入後會自動獲得專屬的 <strong>6 碼郵遞地址</strong>，可以和兄弟姊妹或認識的同學互寄鼓勵紙條與小屋拍立得明信片喔！
        </p>
        <div class="grid grid-cols-2 gap-2">
          <button id="btn-fm-go-cloud" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-[#D6F3E6] hover:bg-[#C2EBD8] border-2 border-[#79C7A6] text-[#16543E] font-black text-sm">☁️ 前往登入</button>
          <button id="btn-fm-back" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-stone-200 text-stone-700 font-black text-sm">← 回小信箱</button>
        </div>
      </div>
    `);
    document.getElementById("btn-fm-go-cloud").addEventListener("click", () => { SFX.click(); closeModal(true); if (typeof openCloudModal === "function") openCloudModal(); });
    document.getElementById("btn-fm-back").addEventListener("click", () => { SFX.click(); openMailboxModal({ fromCottage }); });
    return;
  }

  const leftSend = Math.max(0, FRIEND_MAIL_DAILY_SEND_CAP - (state.daily.friendMailSent || 0));
  const contacts = Array.isArray(state.mailContacts) ? state.mailContacts : [];
  const contactsHtml = contacts.length > 0 ? `
    <div class="space-y-1">
      <div class="text-[11px] font-black text-stone-600">📒 常用聯絡人（點一下自動帶入）：</div>
      <div class="flex flex-wrap gap-1.5">
        ${contacts.map(c => `<button type="button" data-pick-addr="${escapeHtmlSafe(c.addr)}" data-pick-nick="${escapeHtmlSafe(c.nick)}" class="btn-fm-contact sanrio-btn px-2.5 py-1 rounded-full bg-pink-50 hover:bg-pink-100 border border-pink-200 text-pink-800 text-[11px] font-black">${escapeHtmlSafe(c.nick)} (${formatMailAddr(c.addr)})</button>`).join("")}
      </div>
    </div>
  ` : "";

  showModal("✏️ 寫信給親友好友", `
    <div class="space-y-3">
      <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900 flex items-center justify-between gap-2">
        <span>🍪 每封免費附贈友情小餅乾（對方領 +${FRIEND_COOKIE_STARS}⭐）</span>
        <span class="shrink-0 font-black">今日剩 ${leftSend}/${FRIEND_MAIL_DAILY_SEND_CAP} 封</span>
      </div>
      ${contactsHtml}
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="block text-[11px] font-black text-stone-700 mb-1">對方 6 碼郵遞地址</label>
          <input id="inp-fm-addr" type="text" inputmode="numeric" maxlength="7" value="${escapeHtmlSafe(formatMailAddr(presetAddr))}" placeholder="例如 482-917" class="w-full px-3 py-2 rounded-xl border-2 border-indigo-200 bg-white text-sm font-black tracking-wider" />
        </div>
        <div>
          <label class="block text-[11px] font-black text-stone-700 mb-1">聯絡人暱稱（選填）</label>
          <input id="inp-fm-nick" type="text" maxlength="10" placeholder="例如 妹妹、小明" class="w-full px-3 py-2 rounded-xl border-2 border-pink-200 bg-white text-sm font-bold" />
        </div>
      </div>
      <div class="space-y-1.5">
        <div class="text-[11px] font-black text-stone-700">✨ 一鍵溫馨短句（低年級點一下就能寄）：</div>
        <div class="flex flex-wrap gap-1.5">
          ${FRIEND_QUICK_PHRASES.map(p => `<button type="button" data-quick-msg="${escapeHtmlSafe(p)}" class="btn-fm-quick sanrio-btn px-2.5 py-1 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-[11px] font-black">${escapeHtmlSafe(p)}</button>`).join("")}
        </div>
      </div>
      <div>
        <div class="flex items-center justify-between text-[11px] font-black text-stone-700 mb-1">
          <span>💬 想對對方說的話（限 40 字）</span>
          <span id="fm-char-cnt" class="text-stone-400">0/40</span>
        </div>
        <textarea id="inp-fm-msg" rows="2" maxlength="40" placeholder="寫一句鼓勵的話吧～（請勿填寫電話或個資）" class="w-full px-3 py-2 rounded-xl border-2 border-amber-200 bg-white text-sm font-bold resize-none"></textarea>
      </div>
      <label class="flex items-center gap-2 p-2.5 rounded-xl bg-pink-50/80 border border-pink-200 cursor-pointer">
        <input id="chk-fm-postcard" type="checkbox" checked class="w-4 h-4 accent-pink-500" />
        <span class="text-xs font-black text-pink-900">📸 附上一張我的「小屋拍立得明信片」（640×360 原封不動定格）</span>
      </label>
      <div id="fm-err-msg" class="text-xs font-black text-rose-600 min-h-[16px] text-center"></div>
      <div class="grid grid-cols-3 gap-2">
        <button id="btn-fm-cancel" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-stone-200 text-stone-700 font-black text-sm">← 返回</button>
        <button id="btn-fm-submit" type="button" ${leftSend <= 0 ? "disabled" : ""} class="col-span-2 sanrio-btn py-2.5 rounded-2xl ${leftSend <= 0 ? "bg-stone-300 text-stone-500 cursor-not-allowed" : "bg-gradient-to-r from-[#FAD9E6] to-[#FDECC8] border border-[#DF8EAA] text-[#7A2044] shadow"} font-black text-sm">📮 寄出明信片</button>
      </div>
    </div>
  `);

  let isComposing = false;
  const msgEl = document.getElementById("inp-fm-msg");
  const cntEl = document.getElementById("fm-char-cnt");
  const errEl = document.getElementById("fm-err-msg");
  if (msgEl) {
    msgEl.addEventListener("compositionstart", () => { isComposing = true; });
    msgEl.addEventListener("compositionend", () => { isComposing = false; if (cntEl) cntEl.textContent = `${msgEl.value.length}/40`; });
    msgEl.addEventListener("input", () => { if (!isComposing && cntEl) cntEl.textContent = `${msgEl.value.length}/40`; });
  }
  document.querySelectorAll(".btn-fm-contact").forEach(b => {
    b.addEventListener("click", () => {
      SFX.click();
      document.getElementById("inp-fm-addr").value = formatMailAddr(b.getAttribute("data-pick-addr"));
      document.getElementById("inp-fm-nick").value = b.getAttribute("data-pick-nick") || "";
    });
  });
  document.querySelectorAll(".btn-fm-quick").forEach(b => {
    b.addEventListener("click", () => {
      SFX.click();
      const txt = b.getAttribute("data-quick-msg") || "";
      if (msgEl) { msgEl.value = txt; if (cntEl) cntEl.textContent = `${txt.length}/40`; }
    });
  });
  document.getElementById("btn-fm-cancel").addEventListener("click", () => { SFX.click(); openMailboxModal({ fromCottage }); });

  const submitBtn = document.getElementById("btn-fm-submit");
  if (submitBtn) {
    submitBtn.addEventListener("click", async () => {
      if (submitBtn.disabled) return;
      SFX.click();
      submitBtn.disabled = true;
      submitBtn.textContent = "📮 寄送中...";
      if (errEl) errEl.textContent = "";
      const res = await sendFriendMailToCloud(
        document.getElementById("inp-fm-addr").value,
        document.getElementById("inp-fm-nick").value,
        msgEl ? msgEl.value : "",
        !!(document.getElementById("chk-fm-postcard") && document.getElementById("chk-fm-postcard").checked)
      );
      if (res.ok) {
        SFX.win();
        if (typeof confetti === "function") confetti({ particleCount: 45, spread: 60, origin: { y: 0.55 } });
        openMailboxModal({ fromCottage });
        const toast = document.getElementById("mailbox-toast");
        if (toast) {
          toast.textContent = `🎉 明信片已成功寄給 ${formatMailAddr(res.targetAddr)}！`;
          toast.classList.remove("hidden");
        }
      } else {
        SFX.hit();
        if (errEl) errEl.textContent = res.reason || "寄送失敗";
        submitBtn.disabled = false;
        submitBtn.textContent = "📮 寄出明信片";
      }
    });
  }
}

let _mailboxActiveTab = "inbox"; // "inbox" | "pinned"

function openMailboxModal(opts = {}) {
  const fromCottage = !!(opts && opts.fromCottage);
  if (opts && (opts.tab === "inbox" || opts.tab === "pinned")) _mailboxActiveTab = opts.tab;
  const activeTab = _mailboxActiveTab === "pinned" ? "pinned" : "inbox";
  if (typeof ensureTowerWeekly === "function") ensureTowerWeekly();
  checkAndSendMythicClueLetters();
  const allMailbox = ensureMailbox();
  const list = allMailbox.filter(m => !(m.dismissed && !m.claimed));
  const dismissedQuests = allMailbox.filter(m => m && m.dismissed && !m.claimed && m.category === "quest");
  const pinnedSavedList = list.filter(m => m.pinned && m.claimed);
  const inboxList = list.filter(m => !(m.pinned && m.claimed));
  const viewList = activeTab === "pinned" ? pinnedSavedList : inboxList;
  const unreadCnt = inboxList.filter(m => !m.claimed && !m.dismissed).length;
  const claimableCnt = inboxList.filter(m => !m.claimed && !m.dismissed && !(m.category === "quest" && !m.questDone)).length;
  const pinnedCnt = list.filter(m => m.pinned).length;
  const cloudOn = isCloudMailEnabled();
  const myAddrFmt = cloudOn ? formatMailAddr(ensureMailAddr()) : "";

  const renderRewardPills = (m) => {
    const rw = m.rewards || {};
    const parts = [];
    if (m.giftBox && !m.claimed) {
      parts.push(`<span class="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-200 to-pink-200 border border-amber-400 text-amber-950 font-black">🎁 驚喜禮盒（必得 +${rw.stars}⭐/+${rw.exp}經驗 ＋ 隨機加碼）</span>`);
      return parts.join(" ");
    }
    if (rw.stars > 0) parts.push(`<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-black">+${rw.stars} ⭐</span>`);
    if (rw.exp > 0) parts.push(`<span class="px-2 py-0.5 rounded-full bg-pink-100 border border-pink-300 text-pink-800 font-black">+${rw.exp} 經驗</span>`);
    if (rw.eggStep > 0) parts.push(`<span class="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 font-black">🥚+${rw.eggStep}</span>`);
    if (m.giftRevealed) parts.push(`<span class="px-2 py-0.5 rounded-full bg-purple-100 border border-purple-300 text-purple-900 font-black">✨ 開出：${escapeHtmlSafe(m.giftRevealed)}</span>`);
    return parts.join(" ");
  };

  const addrBarHtml = cloudOn ? `
    <div class="p-2.5 rounded-2xl bg-indigo-50/80 border border-indigo-200 flex flex-wrap items-center justify-between gap-2">
      <div class="text-xs font-black text-indigo-950">
        <img src="./assets/images/icon_mail_empty.webp" alt="" class="w-5 h-5 object-contain inline-block align-text-bottom mr-0.5" />我的郵遞地址：<span class="px-2 py-0.5 rounded-lg bg-white border border-indigo-300 tracking-wider text-indigo-700">${myAddrFmt}</span>
      </div>
      <div class="flex items-center gap-1">
        <button id="btn-mail-copy-addr" type="button" class="sanrio-btn px-2 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-800 text-[11px] font-black">📋 複製</button>
        <button id="btn-mail-regen-addr" type="button" title="更換新地址（防打擾）" class="sanrio-btn px-2 py-1 rounded-lg bg-white border border-stone-200 text-stone-600 text-[11px] font-black">🔄 換號</button>
        <button id="btn-mail-compose" type="button" class="sanrio-btn px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border border-[#E398B4] text-[#7D2B4C] text-[11px] font-black shadow-2xs">✏️ 寫信</button>
      </div>
      <div id="mail-regen-confirm-box" class="hidden w-full mt-1 p-2.5 rounded-xl bg-amber-50 border-2 border-amber-300 space-y-2">
        <div class="text-xs font-black text-amber-950">⚠️ 確定要更換 6 碼郵遞地址嗎？</div>
        <div class="text-xs font-bold text-stone-600">換號後目前的地址（${myAddrFmt}）會立刻失效，親友需要輸入新號碼才能寄信給你喔！</div>
        <div class="flex items-center justify-end gap-2">
          <button id="btn-mail-regen-cancel" type="button" class="sanrio-btn px-3 py-1 rounded-lg bg-white border border-stone-200 text-stone-600 text-xs font-black">先不要</button>
          <button id="btn-mail-regen-confirm" type="button" class="sanrio-btn px-3 py-1 rounded-lg bg-[#FDE2E6] hover:bg-[#FDE2E6] text-[#8E2D3D] text-xs font-black border border-[#EA9AA8]">確認換新號碼</button>
        </div>
      </div>
    </div>
  ` : (state && state.friendMailEnabled === false ? `
    <div class="p-2 rounded-xl bg-stone-50 border border-stone-200 text-[11px] font-bold text-stone-600">
      🔒 家長已於「🛡️ 家長管理中心」暫停親友互寄明信片；系統信件與爸媽鼓勵信仍會正常寄到這裡喔！
    </div>
  ` : `
    <div class="p-2 rounded-xl bg-sky-50 border border-sky-200 text-[11px] font-bold text-sky-900 flex items-center justify-between gap-2">
      <span>☁️ 登入雲端帳號即可啟用「6 碼郵遞地址」與親友互寄明信片，紀念信也會自動備份！</span>
      <button id="btn-mail-compose" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-lg bg-[#D7EFFA] hover:bg-[#C2E6F7] border border-[#7DBBE0] text-[#1A5478] text-[11px] font-black">✏️ 了解更多</button>
    </div>
  `);

  const fmtQuestTitle = (m) => {
    if (!m || m.category !== "quest") return m ? m.title : "";
    if (m.questType === "alarm") return "走吧・記憶小鬧鐘";
    if (m.questStageName) return `走吧・${m.questSubject || ""}${m.questStageName}`;
    return String(m.title || "").replace(/^📝\s*今日小夥伴邀約・/, "走吧・").replace(/[【】]/g, "").replace(/・([^・]+)$/, "$1");
  };
  const fmtQuestSender = (m) => {
    const s = String((m && m.sender) || "").trim();
    if (!m || m.category !== "quest") return s;
    if (s.includes("布丁狗")) return "🍮布丁狗";
    if (s.includes("帕恰狗")) return "🐾帕恰狗";
    if (s.includes("大耳狗") || s.includes("{{CIN_ZH}}")) return "☁️" + s.replace(/☁️/g, "").trim();
    return s;
  };
  // v6.32.1: 既有神話信件依對應學科隊長技自動同步寄件小夥伴頭像
  if (Array.isArray(state && state.mailbox) && typeof getMythicSenderBySubject === "function") {
    let _syncedMythicSender = false;
    state.mailbox.forEach(m => {
      if (m && m.category === "mythic_clue" && m.mythicSubject) {
        const expected = getMailboxSender(getMythicSenderBySubject(m.mythicSubject));
        if (m.sender !== expected) {
          m.sender = expected;
          _syncedMythicSender = true;
        }
      }
    });
    if (_syncedMythicSender) saveState();
  }
  const fmtSenderAvatarHtml = (rawSender) => {
    const s = String(rawSender || "").trim();
    const avCls = "w-5 h-5 rounded-full object-cover inline-block align-text-bottom mr-1 border border-amber-200/90 shrink-0";
    if (s.includes("布丁狗")) {
      const clean = s.replace(/🍮/g, "").trim();
      return `<img src="${ASSETS.avatarPurin}" alt="" class="${avCls}" />${escapeHtmlSafe(clean)}`;
    }
    if (s.includes("帕恰狗")) {
      const clean = s.replace(/🐾/g, "").trim();
      return `<img src="${ASSETS.avatarPochacco}" alt="" class="${avCls}" />${escapeHtmlSafe(clean)}`;
    }
    if ((s.includes("大耳狗") || s.includes("{{CIN_ZH}}")) && state && state.cinnamonUnlocked) {
      const clean = s.replace(/☁️/g, "").replace(/\{\{CIN_ZH\}\}/g, "大耳狗").trim();
      return `<img src="${ASSETS.avatarCinnamon}" alt="" class="${avCls}" />${escapeHtmlSafe(clean)}`;
    }
    return escapeHtmlSafe(s);
  };
  const fmtQuestBody = (m) => resolveMailboxText(String((m && m.body) || "一起去玩吧，完成後跟你分享小禮物！"));

  const cardsHtml = viewList.length === 0 ? (activeTab === "pinned" ? `
    <div class="p-6 rounded-2xl bg-[#FFFDF9] border-2 border-dashed border-[#E5C98E] text-center space-y-2">
      <img src="./assets/images/icon_mail_empty.webp" alt="空珍藏信本" class="w-16 h-16 mx-auto object-contain" />
      <div class="text-base font-black text-[#7A4A0A]">珍藏信本目前還是空的喔！</div>
      <p class="text-sm font-bold text-stone-600">在收件匣按下信件右上角的「☆」就能把喜歡的紀念信收進這裡永久保存（最多 ${MAILBOX_MAX_PINS} 封）！</p>
    </div>
  ` : `
    <div class="p-6 rounded-2xl bg-[#FFFDF9] border-2 border-dashed border-[#ECD6B5] text-center space-y-2">
      <img src="./assets/images/icon_mail_empty.webp" alt="空信箱" class="w-16 h-16 mx-auto object-contain" />
      <div class="text-base font-black text-amber-900">收件匣目前空空的喔！</div>
      <p class="text-sm font-bold text-stone-600">無限塔門票折現、爸媽的週報鼓勵信、以及親友同學寄來的明信片，都會溫柔寄到這裡～</p>
    </div>
  `) : viewList.map(m => {
    const rw = m.rewards || {};
    const hasReward = m.giftBox || (rw.stars > 0 || rw.exp > 0 || rw.eggStep > 0);
    const isQuest = m.category === "quest";
    const cardCls = m.claimed
      ? "bg-stone-50/90 border-stone-200"
      : (isQuest
        ? (m.questDone
          ? "bg-gradient-to-r from-emerald-50 via-amber-50 to-pink-50 border-emerald-400 shadow-sm"
          : "bg-gradient-to-r from-yellow-50 via-amber-50 to-pink-50 border-amber-400 border-dashed shadow-sm")
        : (m.category === "parent"
          ? "bg-gradient-to-r from-rose-50 via-amber-50 to-pink-50 border-rose-300 shadow-sm"
          : "bg-gradient-to-r from-amber-50 via-pink-50 to-white border-amber-300 shadow-sm"));
    const envIcon = m.claimed
      ? `<img src="./assets/images/icon_mail_read.webp" alt="" class="w-6 h-6 object-contain shrink-0" />`
      : ((m.giftBox || (isQuest && m.questDone))
        ? `<img src="./assets/images/icon_mail_gift.webp" alt="" class="w-6 h-6 object-contain shrink-0" />`
        : `<img src="./assets/images/icon_mail_new.webp" alt="" class="w-6 h-6 object-contain shrink-0" />`);
    return `
      <div class="p-3 rounded-2xl border-2 ${cardCls} space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0 flex items-center gap-1.5 font-black text-[15px] sm:text-base text-indigo-950 truncate">
            <span class="shrink-0">${envIcon}</span>
            <span class="truncate">${escapeHtmlSafe(isQuest ? fmtQuestTitle(m) : m.title)}</span>
            ${isQuest && !m.claimed ? (m.questDone
              ? `<span class="shrink-0 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-black">已完成・可領謝禮</span>`
              : `<span class="shrink-0 px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black">進行中・點我出發</span>`) : ""}
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <span class="text-xs font-bold text-stone-400">${formatMailboxDate(m.ts)}</span>
            <button type="button" data-mail-speak="${escapeHtmlSafe(m.id)}" title="唸給我聽" class="sanrio-btn px-2 py-0.5 rounded-full bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-900 text-xs font-black">🔊 唸信</button>
            ${m.pinned && !m.claimed ? `<span class="px-1.5 py-0.5 rounded-full bg-[#FFF0C8] border border-[#E5B05A] text-[#7A4A0A] text-[10px] font-black whitespace-nowrap">⭐ 領完入珍藏</span>` : ""}<button type="button" data-mail-pin="${escapeHtmlSafe(m.id)}" title="${m.pinned ? "取消收藏" : "收藏進珍藏信本"}" class="sanrio-btn w-7 h-7 rounded-full border text-xs flex items-center justify-center ${m.pinned ? "bg-[#FFF0C8] border-[#E5B05A] text-[#7A4A0A]" : "bg-white border-stone-200 text-stone-400"}">${m.pinned ? "⭐" : "☆"}</button>
          </div>
        </div>
        <div class="text-sm sm:text-[15px] font-bold text-stone-700 leading-relaxed">
          <span class="text-pink-700 font-black">${fmtSenderAvatarHtml(isQuest ? fmtQuestSender(m) : m.sender)}：</span>${escapeHtmlSafe(isQuest ? fmtQuestBody(m) : m.body)}
        </div>
        ${isQuest && m.companionNote ? `<div class="px-2.5 py-1.5 rounded-xl bg-rose-50/90 border border-rose-200 text-xs font-black text-rose-800">💞 親子陪伴小約定：${escapeHtmlSafe(resolveMailboxText(m.companionNote))}</div>` : ""}
        ${m.postcard ? renderPostcardPreviewHtml(m.postcard) : ""}
        <div class="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div class="flex flex-wrap items-center gap-1.5 text-[11px]">${renderRewardPills(m) || `<span class="text-stone-400 font-bold">💌 溫馨紀念信</span>`}</div>
          <div class="flex items-center gap-1.5">
            ${m.category === "mythic_clue" && m.mythicSubject ? `
              <button type="button" data-mail-mythic-go="${escapeHtmlSafe(m.id)}" data-mythic-subj="${escapeHtmlSafe(m.mythicSubject)}" class="sanrio-btn px-3 py-1 rounded-full bg-gradient-to-r from-[#C8F0FF] via-[#E5D4FF] to-[#FFD6EB] border border-[#9E8CE8] text-[#3B2667] text-xs font-black shadow-2xs">✨ 去百寶看看還差幾步</button>
            ` : ""}
            ${m.category === "friend" && m.fromAddr ? `
              <button type="button" data-mail-reply="${escapeHtmlSafe(m.fromAddr)}" class="sanrio-btn px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-black">↩️ 回信</button>
              <button type="button" data-mail-mute="${escapeHtmlSafe(m.fromAddr)}" title="拒收此地址來信（兩段式確認）" class="sanrio-btn px-2 py-0.5 rounded-full bg-stone-100 hover:bg-rose-50 border border-stone-200 text-stone-600 hover:text-rose-700 text-[11px] font-bold whitespace-nowrap shrink-0">拒收</button>
            ` : ""}
            ${!m.claimed ? (isQuest && !m.questDone ? `
              <button type="button" data-mail-dismiss="${escapeHtmlSafe(m.id)}" class="sanrio-btn px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-600 text-xs font-bold">
                🌸 先收好，改天再玩
              </button>
              <button type="button" data-mail-quest-go="${escapeHtmlSafe(m.id)}" class="sanrio-btn px-3 py-1.5 rounded-full bg-gradient-to-r from-[#FAD9E6] to-[#FDECC8] border border-[#DF8EAA] text-[#7A2044] text-xs font-black shadow-xs">
                ✨ 陪小夥伴出發！
              </button>
            ` : `
              <button type="button" data-mail-claim="${escapeHtmlSafe(m.id)}" class="sanrio-btn px-3 py-1 rounded-full ${isQuest ? "bg-gradient-to-r from-[#D6F3E6] to-[#FCE0A8] border border-[#79C7A6] animate-pulse" : "bg-gradient-to-r from-[#FDECC8] to-[#F5C5D9] border border-[#E5B85B]"} text-[#6B4208] text-xs font-black shadow-xs">
                ${isQuest ? (hasReward ? "🎁 領取小夥伴謝禮" : "✨ 完成打勾") : (m.giftBox ? "🎁 打開驚喜禮盒" : (hasReward ? "🎁 拆信領獎" : "💌 標記已讀"))}
              </button>
            `) : (() => {
              let cdHtml = "";
              if (!m.pinned) {
                const expTs = Number(m.expireAt || 0) > 0 ? Number(m.expireAt) : (Number(m.claimedAt || m.ts || 0) + MAILBOX_EXPIRE_MS);
                const leftDays = Math.max(1, Math.ceil((expTs - Date.now()) / 86400000));
                cdHtml = `<span class="text-[11px] font-bold text-stone-400">· ${leftDays <= 1 ? "明天清理" : `${leftDays}天後清理`}</span>`;
              }
              const canDel = !m.pinned && !!m.claimed;
              const delTitle = m.category === "friend" || m.fromAddr ? "刪除這封好友信（兩段式確認）" : "刪除這封系統信（兩段式確認）";
              const delHtml = canDel ? `<button type="button" data-mail-del="${escapeHtmlSafe(m.id)}" title="${delTitle}" class="sanrio-btn px-2 py-0.5 rounded-full bg-stone-50 hover:bg-rose-50 border border-stone-200 text-stone-400 hover:text-rose-600 text-[11px] font-bold transition-colors">🗑️</button>` : "";
              return `<span class="text-[11px] font-black text-emerald-700">✅ 已收下</span>${cdHtml}${delHtml}`;
            })()}
          </div>
        </div>
      </div>
    `;
  }).join("");

  const _mbWc = (h) => (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe(h, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") : h;
  showModal("小夥伴的小信箱", _mbWc(`
    <div class="space-y-2.5">
      ${addrBarHtml}
      <div class="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#FBF2E6] border border-[#EEDAB8]">
        <button id="btn-mail-tab-inbox" type="button" class="sanrio-btn py-2 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition-all ${activeTab === "inbox" ? "bg-[#FFFDF9] text-[#6E1F3F] border-2 border-[#DF8EAA] shadow-2xs" : "bg-transparent text-stone-600 border-2 border-transparent"}">
          <span>📬 收件匣 (${inboxList.length})</span>${unreadCnt > 0 ? `<span class="w-2 h-2 rounded-full bg-rose-500 inline-block"></span>` : ""}
        </button>
        <button id="btn-mail-tab-pinned" type="button" class="sanrio-btn py-2 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition-all ${activeTab === "pinned" ? "bg-[#FFFDF9] text-[#7A4A0A] border-2 border-[#E5B05A] shadow-2xs" : "bg-transparent text-stone-600 border-2 border-transparent"}">
          <span>⭐ 珍藏信本 (${pinnedSavedList.length}/${MAILBOX_MAX_PINS})</span>
        </button>
      </div>
      ${activeTab === "inbox" ? `
      <div class="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#EED3DC]">
        <div class="text-sm font-black text-pink-900">
          <span class="inline-flex items-center gap-1.5"><img src="./assets/images/${unreadCnt > 0 ? "icon_mail_new.webp" : "icon_mail_read.webp"}" alt="" class="w-5 h-5 object-contain shrink-0" /><span>${unreadCnt > 0 ? `有 ${unreadCnt} 封新信等你拆開！` : "收件匣的信都領完囉"}</span></span>
          <div class="text-xs font-bold text-stone-500 mt-0.5">點信件右上角「☆」可收進「⭐ 珍藏信本」永久保存</div>
        </div>
        ${claimableCnt > 0 ? `<button id="btn-mail-claim-all" type="button" class="sanrio-btn shrink-0 px-3 py-2 rounded-xl bg-gradient-to-r from-[#FDECC8] to-[#FCE0D8] border-2 border-[#E4AE72] text-[#7A4212] text-xs font-black shadow-2xs">🎁 全部領取</button>` : ""}
      </div>` : `
      <div class="p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5B05A] text-xs font-bold text-[#7A4A0A] flex items-center justify-between gap-2">
        <span>⭐ 珍藏紀念信永久保存（已收藏 ${pinnedCnt}/${MAILBOX_MAX_PINS} 封，不會自動清理喔！）</span>
      </div>`}
      ${opts && opts.questCelebration ? (() => {
        const qc = opts.questCelebration;
        return `<div id="mailbox-quest-celebrate" class="p-3 rounded-2xl bg-gradient-to-r from-amber-50 via-pink-50 to-emerald-50 border-2 border-amber-300 space-y-1.5 shadow-2xs">
          <div class="flex items-center justify-between gap-2">
            <div class="text-sm font-black text-pink-900">${fmtSenderAvatarHtml(qc.sender)} 的小小慶功話</div>
            <button id="btn-mail-celeb-speak" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-900 text-xs font-black">🔊 聽小夥伴說</button>
          </div>
          <div class="text-sm font-bold text-stone-700 leading-relaxed">「${escapeHtmlSafe(qc.line)}」</div>
          ${qc.summary ? `<div class="text-xs font-black text-emerald-700">🎁 已收下謝禮：${escapeHtmlSafe(qc.summary)}</div>` : ""}
        </div>`;
      })() : ""}
      ${list.some(m => m && !m.claimed && !m.dismissed && m.category === "quest" && !m.questDone) ? `<div class="px-2.5 py-1.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs font-bold text-amber-900 text-center">💡 進行中的小夥伴邀約需先完成，不會被「全部領取」一起領走喔！</div>` : ""}
      <div id="mailbox-toast" class="hidden p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-black text-center"></div>
      <div class="space-y-2.5 max-h-[50vh] overflow-y-auto pr-0.5" style="overscroll-behavior:contain;">
        ${cardsHtml}
        ${activeTab === "inbox" && dismissedQuests.length > 0 ? `
          <details class="p-2.5 rounded-2xl bg-stone-50 border border-dashed border-stone-300">
            <summary class="cursor-pointer list-none flex items-center justify-between gap-2 text-sm font-black text-stone-600">
              <span class="inline-flex items-center gap-1.5"><img src="./assets/images/icon_mail_new.webp" alt="" class="w-5 h-5 object-contain shrink-0" /><span>小夥伴邀約（${dismissedQuests.length}）</span></span>
              <span class="px-2 py-0.5 rounded-full bg-white border border-stone-200 text-xs">展開 ▾</span>
            </summary>
            <div class="space-y-2 pt-2 mt-2 border-t border-stone-200">
              ${dismissedQuests.map(dm => `
                <div class="p-2.5 rounded-xl bg-white border border-amber-200 space-y-1.5">
                  <div class="text-sm font-black text-indigo-950">${escapeHtmlSafe(fmtQuestTitle(dm))}</div>
                  <div class="text-sm font-bold text-stone-600 leading-relaxed">${fmtSenderAvatarHtml(fmtQuestSender(dm))}：${escapeHtmlSafe(fmtQuestBody(dm))}</div>
                  <div class="flex items-center justify-end gap-1.5 pt-0.5">
                    <button type="button" data-mail-restore="${escapeHtmlSafe(dm.id)}" class="sanrio-btn px-2.5 py-1 rounded-full bg-stone-100 border border-stone-200 text-stone-700 text-xs font-black">📌 放回信箱</button>
                    <button type="button" data-mail-quest-go="${escapeHtmlSafe(dm.id)}" class="sanrio-btn px-3 py-1 rounded-full bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border border-[#E398B4] text-[#7D2B4C] text-xs font-black shadow-2xs">✨ 陪小夥伴出發！</button>
                  </div>
                </div>
              `).join("")}
            </div>
          </details>
        ` : ""}
      </div>
      ${(() => {
        const mutedList = Array.isArray(state.mailMutedAddrs) ? state.mailMutedAddrs.map(a => normalizeMailAddr(a)).filter(Boolean) : [];
        if (!mutedList.length) return "";
        const contacts = Array.isArray(state.mailContacts) ? state.mailContacts : [];
        const nickOf = (addr) => {
          const hit = contacts.find(c => c && normalizeMailAddr(c.addr) === addr);
          return (hit && hit.nick) ? hit.nick : "";
        };
        return `
          <details class="rounded-2xl border border-stone-200 bg-[#FFFDF9] p-2.5 text-left">
            <summary class="cursor-pointer list-none text-xs font-black text-stone-700 flex items-center justify-between gap-2">
              <span>已拒收地址（${mutedList.length} 組）</span>
              <span class="px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-stone-600 text-[10px]">展開解除 ▾</span>
            </summary>
            <div class="mt-2 space-y-1.5">
              ${mutedList.map(addr => {
                const nm = nickOf(addr);
                return `
                  <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs">
                    <div class="min-w-0 truncate">
                      <span class="font-black text-stone-800">${escapeHtmlSafe(formatMailAddr(addr))}</span>
                      ${nm ? `<span class="text-stone-500 font-bold ml-1">(${escapeHtmlSafe(nm)})</span>` : ""}
                    </div>
                    <button type="button" data-mail-unmute="${escapeHtmlSafe(addr)}" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-black whitespace-nowrap">解除拒收</button>
                  </div>`;
              }).join("")}
            </div>
          </details>`;
      })()}
    </div>
  `), false, {
    titleIconImg: "./assets/images/icon_mail_empty.webp",
    closeLabel: fromCottage ? "🏠 回小屋" : "關閉",
    onClose: () => {
      if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
      if (fromCottage && typeof openShopAndCottageModal === "function") {
        openShopAndCottageModal();
      } else {
        closeModal(true);
      }
    }
  });

  const showMailToast = (txt) => {
    const el = document.getElementById("mailbox-toast");
    if (!el) return;
    el.textContent = txt;
    el.classList.remove("hidden");
  };

  const tabInboxBtn = document.getElementById("btn-mail-tab-inbox");
  if (tabInboxBtn) tabInboxBtn.addEventListener("click", () => { SFX.click(); openMailboxModal({ fromCottage, _skipSync: true, tab: "inbox" }); });
  const tabPinnedBtn = document.getElementById("btn-mail-tab-pinned");
  if (tabPinnedBtn) tabPinnedBtn.addEventListener("click", () => { SFX.click(); openMailboxModal({ fromCottage, _skipSync: true, tab: "pinned" }); });

  // Trigger silent pull for new friend mail and refresh if new mail arrived
  if (cloudOn && !opts._skipSync) {
    syncFriendMailboxFromCloud(false).then(added => {
      if (added > 0 && document.getElementById("mailbox-toast")) {
        openMailboxModal({ fromCottage, _skipSync: true });
        showMailToast(`📬 剛收到 ${added} 封好友寄來的新明信片！`);
      }
    }).catch(() => {});
  }

  const copyAddrBtn = document.getElementById("btn-mail-copy-addr");
  if (copyAddrBtn) {
    copyAddrBtn.addEventListener("click", () => {
      SFX.click();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(myAddrFmt).then(() => showMailToast(`📋 已複製郵遞地址 ${myAddrFmt}！`)).catch(() => showMailToast(`📮 你的郵遞地址是：${myAddrFmt}`));
      } else {
        showMailToast(`📮 你的郵遞地址是：${myAddrFmt}`);
      }
    });
  }
  const regenBtn = document.getElementById("btn-mail-regen-addr");
  const regenBox = document.getElementById("mail-regen-confirm-box");
  if (regenBtn && regenBox) {
    regenBtn.addEventListener("click", () => {
      SFX.click();
      regenBox.classList.toggle("hidden");
    });
  }
  const regenCancel = document.getElementById("btn-mail-regen-cancel");
  if (regenCancel && regenBox) {
    regenCancel.addEventListener("click", () => {
      SFX.click();
      regenBox.classList.add("hidden");
    });
  }
  const regenConfirm = document.getElementById("btn-mail-regen-confirm");
  if (regenConfirm) {
    regenConfirm.addEventListener("click", () => {
      SFX.click();
      const nw = formatMailAddr(regenerateMailAddr());
      openMailboxModal({ fromCottage, _skipSync: true });
      showMailToast(`🔄 已更換為新郵遞地址：${nw}`);
    });
  }
  const compBtn = document.getElementById("btn-mail-compose");
  if (compBtn) {
    compBtn.addEventListener("click", () => { SFX.click(); openSendFriendMailModal({ fromCottage }); });
  }

  const formatClaimSummary = (res) => {
    const parts = [];
    if (res.stars > 0) parts.push(`+${res.stars} ⭐`);
    if (res.exp > 0) parts.push(`+${res.exp} 經驗`);
    if (res.eggStep > 0) parts.push(`🥚+${res.eggStep}`);
    if (res.bond > 0) parts.push(`💖星光友誼+${res.bond}`);
    return parts.join("・");
  };

  const claimAllBtn = document.getElementById("btn-mail-claim-all");
  if (claimAllBtn) {
    claimAllBtn.addEventListener("click", () => {
      if (claimAllBtn.disabled) return;
      claimAllBtn.disabled = true;
      SFX.win();
      const res = claimMailboxItems(null);
      if (res.count > 0 && typeof confetti === "function") confetti({ particleCount: 60, spread: 68, origin: { y: 0.55 } });
      openMailboxModal({ fromCottage, _skipSync: true });
      if (res.count > 0) {
        const sum = formatClaimSummary(res);
        showMailToast(`🎉 已一次領取 ${res.count} 封信${sum ? `（${sum}）` : ""}！`);
      }
    });
  }

  document.querySelectorAll("[data-mail-dismiss]").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const mid = btn.getAttribute("data-mail-dismiss");
      const target = (state.mailbox || []).find(x => x && x.id === mid);
      if (target) {
        target.dismissed = true;
        saveState();
        if (typeof renderHUD === "function") renderHUD();
      }
      openMailboxModal({ fromCottage, _skipSync: true });
      showMailToast("🌸 已幫你先收好囉，不急著現在做，想玩隨時都能再開始！");
    });
  });

  document.querySelectorAll("[data-mail-restore]").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const mid = btn.getAttribute("data-mail-restore");
      const target = (state.mailbox || []).find(x => x && x.id === mid);
      if (target) {
        target.dismissed = false;
        saveState();
        if (typeof renderHUD === "function") renderHUD();
      }
      openMailboxModal({ fromCottage, _skipSync: true });
    });
  });

  document.querySelectorAll("[data-mail-quest-go]").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const mid = btn.getAttribute("data-mail-quest-go");
      const item = allMailbox.find(x => x && x.id === mid);
      if (!item) return;
      if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
      if (item.questType === "exam") {
        if (item.questStageId && typeof startStage === "function") {
          closeModal(true);
          startStage(item.questStageId);
          return;
        }
        if (typeof openStarlightExamModal === "function") openStarlightExamModal(item.questSubject || null);
      } else {
        if (typeof openMemoryAlarmModal === "function") openMemoryAlarmModal();
      }
    });
  });

  document.querySelectorAll("[data-mail-mythic-go]").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const mid = btn.getAttribute("data-mail-mythic-go");
      const subj = btn.getAttribute("data-mythic-subj") || "";
      const target = (state.mailbox || []).find(x => x && x.id === mid);
      if (target && !target.claimed) {
        target.claimed = true;
        target.claimedAt = Date.now();
        saveState();
        if (typeof renderHUD === "function") renderHUD();
      }
      if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
      if (typeof openCollectionModal === "function") {
        openCollectionModal("dex", subj, subj);
      }
    });
  });

  const celebSpeakBtn = document.getElementById("btn-mail-celeb-speak");
  if (celebSpeakBtn && opts && opts.questCelebration) {
    celebSpeakBtn.addEventListener("click", () => {
      SFX.click();
      if (typeof speakText === "function") {
        const who = resolveMailboxText(opts.questCelebration.sender || "").replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, "");
        speakText(`${who}說：${opts.questCelebration.line}`);
      }
    });
  }

  document.querySelectorAll("[data-mail-claim]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      btn.disabled = true;
      SFX.win();
      const mid = btn.getAttribute("data-mail-claim");
      const preItem = (state.mailbox || []).find(x => x && x.id === mid);
      const isQuestClaim = !!(preItem && preItem.category === "quest");
      const res = claimMailboxItems([mid]);
      if (res.count > 0 && typeof confetti === "function") confetti({ particleCount: 45, spread: 60, origin: { y: 0.58 } });
      const sum = formatClaimSummary(res);
      let questCelebration = null;
      if (res.count > 0 && isQuestClaim && preItem) {
        const rawSender = String(preItem.sender || "🍮布丁狗");
        let line = "太棒了！謝謝你陪我一起完成今天的小約定，我們又一起前進一小步囉！";
        if (rawSender.includes("帕恰狗")) {
          line = "耶！跟你一起動動腦最開心了，下次也繼續當最棒的冒險搭檔吧！";
        } else if (rawSender.includes("{{CIN_ZH}}") && state.cinnamonUnlocked) {
          line = "哇～跟你一起慢慢完成感覺好溫暖，我們去小屋休息一下吧！";
        }
        if (preItem.companionNote) {
          line += ` 別忘了今天的親子小約定：${resolveMailboxText(preItem.companionNote)}喔！`;
        }
        questCelebration = { sender: resolveMailboxText(rawSender), line, summary: sum };
      }
      openMailboxModal({ fromCottage, _skipSync: true, questCelebration });
      if (res.count > 0 && !questCelebration) {
        const giftTxt = (res.giftNotes && res.giftNotes.length) ? `・禮盒開出 ${res.giftNotes.join("、")}` : "";
        showMailToast(`🎉 已收下禮物${sum ? `（${sum}）` : ""}${giftTxt}！`);
      }
    });
  });

  document.querySelectorAll("[data-mail-speak]").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const mid = btn.getAttribute("data-mail-speak");
      const target = (state.mailbox || []).find(m => m && m.id === mid);
      if (target && typeof speakText === "function") {
        const cleanSender = resolveMailboxText(String(target.sender || "")).replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, "");
        const bodyTxt = resolveMailboxText(String(target.body || ""));
        const noteTxt = target.companionNote ? `。親子陪伴小約定：${resolveMailboxText(target.companionNote)}` : "";
        speakText(`${cleanSender}寄來的信。${resolveMailboxText(target.title || "")}。${bodyTxt}${noteTxt}`);
      }
    });
  });

  document.querySelectorAll(".pc-snap-zoom").forEach(el => {
    el.addEventListener("click", () => {
      const src = String(el.getAttribute("data-snap-src") || "").trim();
      const isAllowedSrc = /^(data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+|\.\/assets\/[^\s"'<>\\]+)$/i.test(src);
      if (!src || !isAllowedSrc) return;
      SFX.click();
      const old = document.getElementById("pc-snap-lightbox");
      if (old) old.remove();
      const safeLbSrc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe(src) : src.replace(/["'<>]/g, "");
      const box = document.createElement("div");
      box.id = "pc-snap-lightbox";
      box.className = "fixed inset-0 z-[130] bg-stone-950/80 flex items-center justify-center p-4";
      box.innerHTML = `<div class="w-full max-w-xl rounded-3xl bg-white p-3 border-4 border-pink-200 shadow-2xl space-y-2.5"><img src="${safeLbSrc}" alt="小屋明信片放大" class="w-full aspect-[16/9] object-contain rounded-2xl bg-amber-50" /><button type="button" class="sanrio-btn w-full py-2 rounded-2xl bg-[#FCE1EC] border-2 border-[#E398B4] text-[#7D2B4C] font-black text-sm">關閉預覽</button></div>`;
      box.addEventListener("click", (e) => { if (e.target === box || e.target.tagName === "BUTTON") box.remove(); });
      document.body.appendChild(box);
    });
  });

  document.querySelectorAll("[data-mail-pin]").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const mid = btn.getAttribute("data-mail-pin");
      const r = toggleMailboxPin(mid);
      if (!r.ok && r.reason === "limit") {
        showMailToast(`⭐ 最多只能收藏 ${MAILBOX_MAX_PINS} 封紀念信喔！請先取消一封再收藏。`);
        return;
      }
      openMailboxModal({ fromCottage, _skipSync: true });
      showMailToast(r.pinned ? "⭐ 已收入「珍藏信本」永久保存！" : (r.graceDays ? `已移回收件匣（${r.graceDays} 天後自動清理）` : "已取消收藏並移回收件匣"));
    });
  });

  document.querySelectorAll("[data-mail-del]").forEach(btn => {
    let resetTimer = null;
    btn.addEventListener("click", () => {
      SFX.click();
      if (btn.getAttribute("data-armed") !== "1") {
        btn.setAttribute("data-armed", "1");
        btn.textContent = "確定刪除？";
        btn.classList.remove("bg-stone-50", "border-stone-200", "text-stone-400");
        btn.classList.add("bg-rose-50", "border-rose-300", "text-rose-600", "font-black");
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          btn.removeAttribute("data-armed");
          btn.textContent = "🗑️";
          btn.classList.remove("bg-rose-50", "border-rose-300", "text-rose-600", "font-black");
          btn.classList.add("bg-stone-50", "border-stone-200", "text-stone-400");
        }, 3000);
        return;
      }
      if (resetTimer) clearTimeout(resetTimer);
      const mid = btn.getAttribute("data-mail-del");
      if (deleteMailboxSystemItem(mid)) {
        openMailboxModal({ fromCottage, _skipSync: true });
        showMailToast("🗑️ 已刪除這封信件");
      }
    });
  });

  document.querySelectorAll("[data-mail-reply]").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      openSendFriendMailModal({ fromCottage, presetAddr: btn.getAttribute("data-mail-reply") });
    });
  });

  document.querySelectorAll("[data-mail-mute]").forEach(btn => {
    let armTimer = null;
    btn.addEventListener("click", () => {
      SFX.click();
      const addr = btn.getAttribute("data-mail-mute");
      if (btn.getAttribute("data-armed") !== "1") {
        btn.setAttribute("data-armed", "1");
        btn.textContent = "確定拒收？";
        btn.className = "sanrio-btn px-2 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-rose-800 text-[11px] font-black whitespace-nowrap shrink-0";
        if (armTimer) clearTimeout(armTimer);
        armTimer = setTimeout(() => {
          btn.removeAttribute("data-armed");
          btn.textContent = "拒收";
          btn.className = "sanrio-btn px-2 py-0.5 rounded-full bg-stone-100 hover:bg-rose-50 border border-stone-200 text-stone-600 hover:text-rose-700 text-[11px] font-bold whitespace-nowrap shrink-0";
        }, 3000);
        return;
      }
      if (armTimer) clearTimeout(armTimer);
      muteMailboxSenderAddr(addr);
      openMailboxModal({ fromCottage, _skipSync: true });
      showMailToast(`已拒收地址 ${formatMailAddr(addr)}，可於下方「已拒收地址」隨時解除。`);
    });
  });

  document.querySelectorAll("[data-mail-unmute]").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.win();
      const addr = btn.getAttribute("data-mail-unmute");
      if (unmuteMailboxSenderAddr(addr)) {
        openMailboxModal({ fromCottage, _skipSync: true });
        showMailToast(`已解除拒收 ${formatMailAddr(addr)}，可再次接收來信！`);
      }
    });
  });


}

// ====== 🗼 STARLIGHT INFINITE TOWER v6.10.0 ======
const TOWER_WEEKLY_TICKETS = 3;
const TOWER_DAILY_TICKETS = TOWER_WEEKLY_TICKETS; // backward-compatible alias
const TOWER_MAX_FLOOR = 50;
const TOWER_STAR_CAP = 650;
const TOWER_SUMMIT_STAR_CAP = 850;
const TOWER_PRACTICE_RATE = 0.2;
const TOWER_ROLLOVER_STARS = 30;
const TOWER_ROLLOVER_EXP = 20;
const TOWER_ELEVATOR_FLOORS = [1, 11, 21, 31, 41];
const TOWER_WEEKLY_MILESTONES = [
  { floors: 10, eggStep: 1, stars: 30, icon: "🥚" },
  { floors: 25, eggStep: 2, stars: 60, icon: "🌟" }
];
const TOWER_ZONE_MODS = [
  { id: "comboFever", icon: "🔥", name: "連擊狂熱區", desc: "3 連擊以上每層額外 +3 ⭐" },
  { id: "weakDrill",  icon: "📚", name: "新題特訓區", desc: "優先抽沒出過的新題，每題額外 +5 經驗" },
  { id: "shieldZone", icon: "🛡️", name: "星光庇護區", desc: "本 10 層享 1 次首錯免傷" },
  { id: "bossBounty", icon: "⚡", name: "塔王賞金區", desc: "塔王血量+20%，賞金翻倍 +60⭐" }
];

const TOWER_POSITIVE_BLESSINGS = [
  { id: "heal2", icon: "💖", title: "愛心補給", desc: "立刻回復 +2（滿血可轉為 🛡️ 護盾，高層保命神器）" },
  { id: "fifty2", icon: "✂️", title: "智慧剪刀", desc: "本輪「刪去 1 錯選項」次數 +2" },
  { id: "star30", icon: "⭐", title: "星光加倍", desc: "本輪爬塔結算星星額外 +30%（可疊加）" },
  { id: "hint2", icon: "💡", title: "精靈明燈", desc: "本輪免費提示次數 +2" },
  { id: "eggAura", icon: "🥚", title: "孵蛋光環", desc: "本輪每答對 2 題額外 +1 寵物蛋進度" },
  { id: "bossSlayer", icon: "⚔️", title: "鳳凰剋星", desc: "本輪對小鳳凰王傷害 +40%，輕鬆秒殺塔王！" }
];

const TOWER_INNER_ZONE_MODS = [
  { id: "critStreak", icon: "⚡", name: "連擊暴擊區", desc: "3 連擊以上對塔王傷害 +50%，爽快破防！" },
  { id: "lastStand",  icon: "🔥", name: "背水一戰區", desc: "剩 1 格防護時全傷害 +60%，絕地反攻！" }
];

// v6.50.54: 每 50 層「星穹祝福三選一」（最多 4 格，重複抽到自動升級 Lv.1→Lv.2→Lv.3）
const TOWER_ASTRAL_MAX_SLOTS = 4;
const TOWER_ASTRAL_BOONS = [
  { id: "fastUlt",    icon: "⚡", title: "連擊快充", descByLv: ["大招需求 -1 題（最低 3）", "大招需求 -1・大招傷 +25%", "大招需求 -1・大招傷 +55%"] },
  { id: "allyEcho",   icon: "🐾", title: "夥伴元氣", descByLv: ["每 4 連對喚醒 1 位夥伴", "每 3 連對喚醒 1 位夥伴", "每 3 連對喚醒＋合擊傷 +30%"] },
  { id: "starHeart",  icon: "🛡️", title: "星光護心", descByLv: ["每過 5 層自動補 +1 護盾", "每過 4 層自動補 +1 護盾", "每過 3 層自動補 +1 護盾"] },
  { id: "prismBlade", icon: "🌈", title: "稜鏡星刃", descByLv: ["對塔王傷害 +25%", "對塔王傷害 +45%", "對塔王傷害 +70%"] },
  { id: "wisdomLens", icon: "💡", title: "智慧星鏡", descByLv: ["每 10 層補 +2 提示・+1 刪錯", "每 10 層補 +3 提示・+2 刪錯", "每 10 層補 +4 提示・+3 刪錯"] }
];

// v6.50.54: 201F+ 主題樓層趣味規則（每 10 層自動輪換）
const TOWER_FLOOR_RULES = [
  { id: "speedFever", icon: "⚡", name: "速答狂熱層", desc: "12 秒內答對塔王傷害 +80%" },
  { id: "allyParty",  icon: "🐾", name: "夥伴主場層", desc: "小夥伴全力合擊傷害翻倍" },
  { id: "ultBurst",   icon: "🌟", name: "連擊蓄能層", desc: "大招需求暫時 -1（最低 3）" }
];

function applyTowerAstralBoonUpgrade(b, bid) {
  if (!b || !bid) return 0;
  if (!b.towerAstralBoons || typeof b.towerAstralBoons !== "object") b.towerAstralBoons = {};
  const curLv = Number(b.towerAstralBoons[bid] || 0);
  if (curLv >= 3) {
    // Overflow safety: small instant heal/star thank-you
    b.shields = Math.min(getBattleVitalMeta(b).hardCap, (b.shields || 0) + 1);
    return 3;
  }
  const nextLv = curLv + 1;
  b.towerAstralBoons[bid] = nextLv;
  if (bid === "wisdomLens") {
    b.hintLeft = (b.hintLeft || 0) + 1;
    b.fiftyLeft = (b.fiftyLeft || 0) + 1;
  } else if (bid === "starHeart") {
    b.shields = Math.min(getBattleVitalMeta(b).hardCap, (b.shields || 0) + 1);
  }
  return nextLv;
}

function rollTowerFloorRule(floor) {
  if ((Number(floor) || 1) < 201) return null;
  return TOWER_FLOOR_RULES[Math.floor(Math.random() * TOWER_FLOOR_RULES.length)];
}

function rollTowerBossAffixes(floor) {
  const f = Number(floor) || 1;
  if (f <= 50 || f % 10 !== 0) return [];
  const pool = (typeof TOWER_BOSS_AFFIX_POOL !== "undefined") ? TOWER_BOSS_AFFIX_POOL : [
    { id: "mist",   icon: "🌫️", name: "迷霧結界" },
    { id: "armor",  icon: "🛡️", name: "堅硬星甲" },
    { id: "frenzy", icon: "🔥", name: "狂暴氣場" }
  ];
  const need = f >= 201 ? 2 : 1;
  return shuffle(pool.slice()).slice(0, need);
}
const TOWER_LOCAL_SAVE_KEY = "sanrio_rpg_tower_saved_run_v1";
function getTowerSavedRun() {
  try {
    if (state && state.towerSavedRun) {
      localStorage.setItem(TOWER_LOCAL_SAVE_KEY, JSON.stringify(state.towerSavedRun));
      state.towerSavedRun = null;
    }
    const raw = localStorage.getItem(TOWER_LOCAL_SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
function setTowerSavedRun(obj) {
  try {
    if (state) state.towerSavedRun = null;
    if (!obj) localStorage.removeItem(TOWER_LOCAL_SAVE_KEY);
    else localStorage.setItem(TOWER_LOCAL_SAVE_KEY, JSON.stringify(obj));
  } catch (e) {}
}

function getTowerFloorHp(floor, zoneMod, estAtk) {
  if (floor % 5 !== 0) return 20;
  const atk = Number(estAtk) || ((typeof getTowerPlayerBaseAtk === "function") ? getTowerPlayerBaseAtk("") : 35);
  let base;
  if (floor > 50) {
    const rawCore = (floor % 50 === 0) ? Math.max(620, Math.round(atk * 8.0))
      : ((floor % 10 === 0) ? Math.max(360, Math.round(atk * 5.0)) : Math.max(260, Math.round(atk * 3.5)));
    // v6.50.54: 溫和對數軟上限，確保 401F/1000F 仍維持 6～8 題內擊破，不拖時間刮痧
    const softMult = floor <= 400
      ? 1 + Math.min(0.25, Math.log10(1 + (floor - 50) / 150) * 0.32)
      : 1.25 + Math.min(0.35, Math.log10(1 + (floor - 400) / 250) * 0.38);
    base = Math.round(rawCore * softMult);
  } else if (floor >= 50) {
    base = Math.max(560, Math.round(atk * 8.0));
  } else if (floor >= 25) {
    base = Math.max(240, Math.round(atk * 3.4));
  } else {
    base = Math.max(120, Math.round(atk * 2.2));
  }
  return (zoneMod && zoneMod.id === "bossBounty") ? Math.round(base * 1.2) : base;
}

function rollTowerZoneMod(floor) {
  if (floor <= 10) return null;
  const pool = floor > 50 ? TOWER_ZONE_MODS.concat(TOWER_INNER_ZONE_MODS) : TOWER_ZONE_MODS;
  return pool[Math.floor(Math.random() * pool.length)];
}
const TOWER_EYECARE_MS = 15 * 60 * 1000;
const TOWER_MILESTONES = [
  { floor: 5, stars: 100, icon: "🥉" },
  { floor: 10, stars: 200, icon: "🥈" },
  { floor: 20, stars: 400, icon: "🥇" },
  { floor: 30, stars: 600, icon: "💎" },
  { floor: 50, stars: 1000, icon: "👑" }
];
const TOWER_INNER_MILESTONES = [
  { floor: 60,  stars: 300,  eggStep: 1, icon: "🌌", label: "星廊行者",   titlePreId: null,           titleSufId: null,          titleText: "" },
  { floor: 75,  stars: 450,  eggStep: 2, icon: "🌠", label: "星穹守望者", titlePreId: "pre_tower75",  titleSufId: null,          titleText: "🌌 漫步星穹的" },
  { floor: 90,  stars: 600,  eggStep: 2, icon: "🔮", label: "星海摘星手", titlePreId: null,           titleSufId: "suf_tower90", titleText: "🌠 摘星傳奇" },
  { floor: 100, stars: 1200, eggStep: 3, icon: "🏆", label: "百層星穹王", titlePreId: "pre_tower100", titleSufId: null,          titleText: "🏆 征服百層的", mail100: true }
];
function claimTowerInnerMilestonesForFloor(floorReached) {
  if (!Array.isArray(state.towerMilestonesClaimed)) state.towerMilestonesClaimed = [];
  if (!Array.isArray(state.ownedTitlePre)) state.ownedTitlePre = ["pre_1", "pre_2"];
  if (!Array.isArray(state.ownedTitleSuf)) state.ownedTitleSuf = ["suf_1", "suf_2"];
  const newly = [];
  let stars = 0;
  let eggStep = 0;
  const titles = [];
  let mailSent100 = false;
  TOWER_INNER_MILESTONES.forEach(m => {
    if (floorReached >= m.floor && !state.towerMilestonesClaimed.includes(m.floor)) {
      state.towerMilestonesClaimed.push(m.floor);
      newly.push(m);
      stars += m.stars;
      eggStep += (m.eggStep || 0);
      if (m.titlePreId && !state.ownedTitlePre.includes(m.titlePreId)) {
        state.ownedTitlePre.push(m.titlePreId);
        if (m.titleText) titles.push(m.titleText);
      }
      if (m.titleSufId && !state.ownedTitleSuf.includes(m.titleSufId)) {
        state.ownedTitleSuf.push(m.titleSufId);
        if (m.titleText) titles.push(m.titleText);
      }
      if (m.mail100 && typeof pushMailboxItem === "function") {
        pushMailboxItem({
          id: "tower_inner_100_honor",
          category: "tower",
          sender: "🍮 布丁狗",
          title: "🏆 100 層星穹裏塔百層傳奇賀信",
          body: "太不可思議了！你竟然一路突破了星穹裏塔第 100 層！這封百層傳奇紀念信布丁狗幫你釘上星星永久珍藏囉！",
          rewards: { stars: 100, exp: 0, eggStep: 2 },
          pinned: true
        });
        mailSent100 = true;
      }
    }
  });
  return { newly, stars, eggStep, titles, mailSent100 };
}

// v6.50.54: 動態百層榮譽勳章（200F, 300F, 400F, 500F...；零額外星星通膨）
function claimTowerCenturyBadgesForFloor(floorReached) {
  if (!state) return [];
  if (!Array.isArray(state.towerCenturyBadges)) state.towerCenturyBadges = [];
  const f = Math.floor(Number(floorReached) || 0);
  const newly = [];
  for (let c = 200; c <= f; c += 100) {
    if (!state.towerCenturyBadges.includes(c)) {
      state.towerCenturyBadges.push(c);
      newly.push(c);
      if ((c === 200 || c % 500 === 0) && typeof pushMailboxItem === "function") {
        pushMailboxItem({
          id: `tower_century_${c}_honor`,
          category: "tower",
          sender: "🍮 布丁狗",
          title: `🌌 ${c} 層星穹征服者紀念信`,
          body: `哇～你一路突破到了星穹裏塔第 ${c} 層！這枚「${c}F 星穹征服者」榮譽徽章永久記錄在你的塔廳裡囉！`,
          rewards: { stars: 0, exp: 0, eggStep: 0 },
          pinned: true
        });
      }
    }
  }
  if (newly.length > 0) {
    state.towerCenturyBadges.sort((a, b) => a - b);
  }
  return newly;
}

function applyTowerBlessingEffect(b, bid) {
  if (!b || !bid) return;
  if (bid === "heal2") b.shields = Math.min(getBattleVitalMeta(b).hardCap, (b.shields || 0) + 2);
  else if (bid === "fifty2") b.fiftyLeft = (b.fiftyLeft || 0) + 2;
  else if (bid === "star30") {
    if ((b.towerStarMultPct || 0) >= 90) {
      b.shields = Math.min(getBattleVitalMeta(b).hardCap, (b.shields || 0) + 1);
      b.towerBonusStars = (b.towerBonusStars || 0) + 15;
    } else {
      b.towerStarMultPct = Math.min(90, (b.towerStarMultPct || 0) + 30);
    }
  }
  else if (bid === "hint2") b.hintLeft = (b.hintLeft || 0) + 2;
  else if (bid === "eggAura") b.towerEggAura = true;
  else if (bid === "bossSlayer") {
    if ((b.towerBossDmgMult || 1) >= 2.2) {
      b.shields = Math.min(getBattleVitalMeta(b).hardCap, (b.shields || 0) + 1);
      b.towerBonusStars = (b.towerBonusStars || 0) + 15;
    } else {
      b.towerBossDmgMult = Math.min(2.2, (b.towerBossDmgMult || 1) + 0.4);
    }
  }
  else if (bid === "gamble") {
    b.shields = Math.max(1, (b.shields || 1) - 1);
    b.towerStarMultPct = Math.min(120, (b.towerStarMultPct || 0) + 60);
    b.fiftyLeft = (b.fiftyLeft || 0) + 1;
  }
}

function ensureTowerWeekly() {
  const wk = (typeof getWeekKey === "function") ? getWeekKey() : getTodayStr();
  let dirty = false;

  // 1. Handle rollover ONLY if previous towerWeekly existed with an older weekKey (prevents new-account freebie)
  if (state.towerWeekly && state.towerWeekly.weekKey && state.towerWeekly.weekKey !== wk) {
    const oldWk = state.towerWeekly.weekKey;
    const oldRuns = Math.max(0, Number(state.towerWeekly.runs || 0) || 0);
    const unused = Math.max(0, TOWER_WEEKLY_TICKETS - oldRuns);
    if (unused > 0) {
      const added = pushMailboxItem({
        id: `tower_rollover_${oldWk}`,
        category: "tower",
        sender: "🍮 布丁狗",
        title: `上週無限塔門票折現（${unused} 張）`,
        body: `上週還有 ${unused} 張無限塔門票沒用到，布丁狗幫你換成星星跟經驗存進信箱囉！`,
        rewards: { stars: unused * TOWER_ROLLOVER_STARS, exp: unused * TOWER_ROLLOVER_EXP }
      });
      if (added) dirty = true;
    }
    state.towerWeekly = { weekKey: wk, runs: 0, floorsCleared: 0, weeklyMilestonesClaimed: [] };
    dirty = true;
  } else if (!state.towerWeekly || typeof state.towerWeekly !== "object") {
    state.towerWeekly = { weekKey: wk, runs: 0, floorsCleared: 0, weeklyMilestonesClaimed: [] };
    dirty = true;
  } else {
    if (typeof state.towerWeekly.runs !== "number") state.towerWeekly.runs = 0;
    if (typeof state.towerWeekly.floorsCleared !== "number") state.towerWeekly.floorsCleared = 0;
    if (!Array.isArray(state.towerWeekly.weeklyMilestonesClaimed)) state.towerWeekly.weeklyMilestonesClaimed = [];
  }

  // 2. Auto-settle expired cross-week saved run gently into mailbox without consuming new week's ticket
  const _oldSr = getTowerSavedRun();
  if (_oldSr && _oldSr.weekKey && _oldSr.weekKey !== wk) {
    const sr = _oldSr;
    const actualCleared = Math.max(0, (sr.towerFloor || 1) - (sr.towerStartFloor || 1));
    if (sr.towerRewarded && actualCleared >= 1) {
      const baseRun = Math.round(actualCleared * 6 * (1 + (sr.towerStarMultPct || 0) / 100)) + (sr.towerBossStars || 0) + (sr.towerBonusStars || 0);
      const cappedStars = Math.min(TOWER_STAR_CAP, baseRun);
      const finalStars = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(cappedStars) : cappedStars;
      const totalExp = actualCleared * 10 + (sr.towerBossExp || 0) + (sr.towerBonusExp || 0);
      pushMailboxItem({
        id: `tower_saved_expired_${sr.weekKey}_${sr.savedAt || actualCleared}`,
        category: "tower",
        sender: "🐾 帕恰狗",
        title: `上週未完爬塔暖心結算（過 ${actualCleared} 層）`,
        body: `上週暫存在第 ${sr.towerFloor} 層的冒險已經幫你安全結算好囉，完全不扣本週新門票！`,
        rewards: { stars: finalStars, exp: totalExp }
      });
    }
    setTowerSavedRun(null);
    dirty = true;
  }

  if (!Array.isArray(state.towerMilestonesClaimed)) state.towerMilestonesClaimed = [];
  if (dirty) {
    saveState();
    if (typeof renderHUD === "function") renderHUD();
  }
  return state.towerWeekly;
}

function ensureTowerDaily() {
  return ensureTowerWeekly();
}

// v6.50.55: 無限塔純新題優先抽題（停用錯題本抽題，錯題統一交由記憶小鬧鐘練習）
// - 本機 localStorage 依年級記錄已出題目雜湊（不進雲端存檔，避免膨脹）
// - 優先順序：① 本趟未出＋塔未出＋主線未精通 → ② 本趟未出＋塔未出
//            → ③ 若當階難度全出過，擴充同年級其他難度中未出過新題 → ④ 全題庫皆出過時依最久未出 (LRU) 輪替
const TOWER_SEEN_LOCAL_KEY = "sanrio_rpg_tower_seen_v1";
const TOWER_SEEN_MAX_PER_GRADE = 1800;
let _towerSeenMemMap = null;

function normalizeTowerQCore_(txt) {
  return String(txt || "")
    .replace(/^(?:\s*【[^】]+】\s*)+/, "")
    .replace(/\s*[（(]#\d+[）)]\s*$/, "")
    .trim();
}

function hashTowerQ_(txt) {
  const core = normalizeTowerQCore_(txt);
  if (typeof qHash === "function") return qHash(core);
  let h = 2166136261;
  for (let i = 0; i < core.length; i++) {
    h ^= core.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return "h_" + (h >>> 0).toString(36);
}

function _loadTowerSeenMap_() {
  if (_towerSeenMemMap && typeof _towerSeenMemMap === "object") return _towerSeenMemMap;
  try {
    const raw = localStorage.getItem(TOWER_SEEN_LOCAL_KEY);
    const obj = raw ? JSON.parse(raw) : null;
    _towerSeenMemMap = (obj && typeof obj === "object" && !Array.isArray(obj)) ? obj : {};
  } catch (e) {
    _towerSeenMemMap = {};
  }
  return _towerSeenMemMap;
}

function getTowerSeenList_(gradeCode) {
  const gk = String(gradeCode || (typeof CLOUD_GRADE === "string" ? CLOUD_GRADE : "G4")).trim().toUpperCase();
  const map = _loadTowerSeenMap_();
  return Array.isArray(map[gk]) ? map[gk] : [];
}

function markTowerQuestionSeen_(gradeCode, qText) {
  if (!qText) return;
  const gk = String(gradeCode || (typeof CLOUD_GRADE === "string" ? CLOUD_GRADE : "G4")).trim().toUpperCase();
  const tk = hashTowerQ_(qText);
  const map = _loadTowerSeenMap_();
  const prev = Array.isArray(map[gk]) ? map[gk] : [];
  const next = [tk, ...prev.filter(x => x !== tk)].slice(0, TOWER_SEEN_MAX_PER_GRADE);
  map[gk] = next;
  try {
    localStorage.setItem(TOWER_SEEN_LOCAL_KEY, JSON.stringify(map));
  } catch (e) {}
}

function _getTowerMasteredHashSet_(stages) {
  const out = new Set();
  const mastery = (state && state.stageMastery && typeof state.stageMastery === "object") ? state.stageMastery : null;
  if (!mastery) return out;
  (stages || []).forEach(s => {
    const arr = s && mastery[s.id];
    if (!Array.isArray(arr)) return;
    arr.forEach(entry => {
      if (!entry) return;
      if (typeof entry === "string" && entry.startsWith("h_") && entry.length <= 12) out.add(entry);
      else out.add(hashTowerQ_(entry));
    });
  });
  return out;
}

function _buildTowerCandidatePool_(stages, excludeSubjs, applyExclude) {
  const seenKey = new Set();
  const out = [];
  (stages || []).forEach(s => {
    if (!s || !Array.isArray(s.questions)) return;
    if (applyExclude && Array.isArray(excludeSubjs) && excludeSubjs.length > 0 && excludeSubjs.includes(s.subject)) return;
    s.questions.forEach(q => {
      if (!q || !q.q) return;
      const tk = hashTowerQ_(q.q);
      if (seenKey.has(tk)) return;
      seenKey.add(tk);
      out.push({ ...q, _subj: s.subject, _tk: tk });
    });
  });
  return out;
}

function _pickOldestBand_(arr, seenRankMap) {
  if (!arr.length) return null;
  const sorted = arr.slice().sort((a, b) => {
    const ra = seenRankMap.has(a._tk) ? seenRankMap.get(a._tk) : Infinity;
    const rb = seenRankMap.has(b._tk) ? seenRankMap.get(b._tk) : Infinity;
    return rb - ra;
  });
  const bandSize = Math.max(Math.min(6, sorted.length), Math.ceil(sorted.length * 0.35));
  return sorted[Math.floor(Math.random() * bandSize)];
}

function pickTowerQuestionForFloor(floor, subjFilter = "ALL", usedSet = null, excludeSubjs = null, _ignoredAllowWrong = false) {
  const isValidSubj = subjFilter && subjFilter !== "ALL";
  const gradeCode = String((typeof CLOUD_GRADE === "string" && CLOUD_GRADE) ? CLOUD_GRADE : "G4").trim().toUpperCase();
  const wantTier = floor <= 10 ? "normal" : (floor <= 25 ? "elite" : "hero");
  const applyGrandExclude = (floor % 50 === 0 && !isValidSubj && Array.isArray(excludeSubjs) && excludeSubjs.length > 0);

  const allSubjStages = STAGES.filter(s => !isValidSubj || s.subject === subjFilter);
  const baseSubjStages = allSubjStages.length > 0 ? allSubjStages : STAGES;
  const useRoute = !isValidSubj && floor > 50 && typeof battle !== "undefined" && battle && battle.towerInnerRoute && Math.random() < 0.75;
  const rSubjs = useRoute ? (battle.towerInnerRoute === "stem" ? ["數學", "自然"] : ["國語", "社會", "英文"]) : null;

  let tierStages = baseSubjStages.filter(s => s.tier === wantTier);
  if (rSubjs) {
    const rt = tierStages.filter(s => rSubjs.includes(s.subject));
    if (rt.length > 0) tierStages = rt;
  }
  if (tierStages.length === 0) tierStages = baseSubjStages;

  let tierPool = _buildTowerCandidatePool_(tierStages, excludeSubjs, applyGrandExclude);
  if (tierPool.length === 0) tierPool = _buildTowerCandidatePool_(tierStages, null, false);
  if (tierPool.length === 0) tierPool = _buildTowerCandidatePool_(baseSubjStages, excludeSubjs, applyGrandExclude);
  if (tierPool.length === 0) tierPool = _buildTowerCandidatePool_(baseSubjStages, null, false);

  const seenArr = getTowerSeenList_(gradeCode);
  const seenRankMap = new Map();
  seenArr.forEach((tk, idx) => { if (!seenRankMap.has(tk)) seenRankMap.set(tk, idx); });
  const masteredSet = _getTowerMasteredHashSet_(baseSubjStages);

  const isUsedInRun = (q) => !!(usedSet && (usedSet.has(q._tk) || usedSet.has(q.q)));
  const isSeenInTower = (q) => seenRankMap.has(q._tk);
  const isMastered = (q) => masteredSet.has(q._tk);

  const pickUnseenFrom = (pool) => {
    const b0 = pool.filter(q => !isUsedInRun(q) && !isSeenInTower(q) && !isMastered(q));
    if (b0.length > 0) return b0[Math.floor(Math.random() * b0.length)];
    const b1 = pool.filter(q => !isUsedInRun(q) && !isSeenInTower(q));
    if (b1.length > 0) return b1[Math.floor(Math.random() * b1.length)];
    return null;
  };

  // 1. 優先抽當前難度池中「從沒出過的新題」（且更優先主線尚未精通的新題）
  let chosen = pickUnseenFrom(tierPool);

  // 2. 若當前難度池新題已全出過，先擴充同年級其他難度找未出過新題（尊重路線優先與百層王跨科）
  if (!chosen && tierStages.length < baseSubjStages.length) {
    if (rSubjs) {
      const routeAllStages = baseSubjStages.filter(s => rSubjs.includes(s.subject));
      const routeAllPool = _buildTowerCandidatePool_(routeAllStages, excludeSubjs, applyGrandExclude);
      chosen = pickUnseenFrom(routeAllPool);
    }
    if (!chosen) {
      const allPool = _buildTowerCandidatePool_(baseSubjStages, excludeSubjs, applyGrandExclude);
      chosen = pickUnseenFrom(allPool);
    }
  }

  // 3. 若該年級／科目全題庫皆已在無限塔出過至少 1 次，回到當前難度池依「最久沒出過 (LRU)」輪替
  if (!chosen) {
    const notUsedThisRun = tierPool.filter(q => !isUsedInRun(q));
    chosen = _pickOldestBand_(notUsedThisRun.length > 0 ? notUsedThisRun : tierPool, seenRankMap);
  }

  if (!chosen) {
    return prepareQuestion({ q: "準備好了嗎？", opts: ["準備好了","出發","加油","衝啊"], ans: 0, hint: "選第一個！", explain: "一起出發吧！", tag: "暖身" });
  }
  if (usedSet) usedSet.add(chosen._tk);
  markTowerQuestionSeen_(gradeCode, chosen.q);
  const { _tk, ...cleanQ } = chosen;
  return prepareQuestion(cleanQ);
}

let _selectedElevatorFloor = 1;

async function startTowerMode() {
  if (typeof ensureAllSubjectBanksLoaded === "function") await ensureAllSubjectBanksLoaded(CLOUD_GRADE);
  if (!Array.isArray(STAGES) || STAGES.length === 0) {
    const ok = await switchActiveGrade((state && state.activeGrade) || CLOUD_GRADE || "G4", false, true);
    if (!ok || !Array.isArray(STAGES) || STAGES.length === 0) return;
  }
  const tw = ensureTowerWeekly();
  const leftTickets = Math.max(0, TOWER_WEEKLY_TICKETS - (tw.runs || 0));
  const bf = state.bestTowerFloor || 0;
  const claimedMs = state.towerMilestonesClaimed || [];
  const innerUnlockedLobby = bf >= TOWER_MAX_FLOOR;
  const allActiveMs = innerUnlockedLobby ? [...TOWER_MILESTONES, ...TOWER_INNER_MILESTONES] : TOWER_MILESTONES;
  const allMsClaimed = allActiveMs.every(m => claimedMs.includes(m.floor));
  const unclaimedRetroInner = TOWER_INNER_MILESTONES.filter(m => bf >= m.floor && !claimedMs.includes(m.floor));
  const msHtml = TOWER_MILESTONES.map(m => {
    const done = claimedMs.includes(m.floor);
    return `<div class="p-1.5 rounded-xl border text-center ${done ? "bg-emerald-50/80 border-[#BFE0CE] text-[#266047]" : "bg-[#FFFDF9] border-[#ECD6B5] text-stone-700"}"><div class="text-xs font-black">${done ? "✅" : m.icon} ${m.floor}層</div><div class="text-xs font-black text-amber-800">+${m.stars}⭐</div></div>`;
  }).join("");
  const innerMsHtml = innerUnlockedLobby ? `
    <div class="pt-2 mt-2 border-t border-dashed border-[#DFC9F0] space-y-1.5">
      <div class="text-[11px] font-black text-[#5B3B8C] flex items-center justify-between">
        <span>🌌 星穹裏塔榮耀里程碑（60F–100F）</span>
        <span class="text-[10px] text-[#7D5AA6]">一次性獎勵</span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        ${TOWER_INNER_MILESTONES.map(m => {
          const done = claimedMs.includes(m.floor);
          const ready = !done && bf >= m.floor;
          return `<div class="p-1.5 rounded-xl border text-center ${done ? "bg-emerald-50/80 border-[#BFE0CE] text-[#266047]" : (ready ? "bg-[#FFF6DA] border-[#E4B858] text-[#6E450A]" : "bg-[#FAF6FF] border-[#DFC9F0] text-[#5B3B8C]")}">
            <div class="text-xs font-black">${done ? "✅" : m.icon} ${m.floor}層</div>
            <div class="text-[11px] font-black text-amber-800">+${m.stars}⭐・🥚+${m.eggStep}</div>
            ${m.titleText ? `<div class="text-[10px] font-bold ${done ? "text-emerald-700" : "text-purple-700"} truncate">稱號：${m.titleText}</div>` : `<div class="text-[10px] font-bold text-stone-500">${m.label}</div>`}
          </div>`;
        }).join("")}
      </div>
    </div>` : "";

  // Clamp selected elevator floor to highest unlocked
  const maxUnlockedElev = TOWER_ELEVATOR_FLOORS.reduce((acc, f) => (bf >= (f - 1) ? f : acc), 1);
  if (!TOWER_ELEVATOR_FLOORS.includes(_selectedElevatorFloor) || _selectedElevatorFloor > maxUnlockedElev) {
    _selectedElevatorFloor = 1;
  }

  const getElevHint = (f) => {
    if (f <= 1) return "🌱 從 1F 輕鬆熱身出發，邊爬邊挑星光祝福卡！";
    const totalB = Math.floor((f - 1) / 10);
    const randB = Math.max(0, totalB - 1);
    const highWarn = f >= 31 ? "・⚠️高塔傷害×2" : "";
    return randB > 0
      ? `🛗 直達 ${f}F！系統先配 ${randB} 張正面祝福＋開局親手 3 選 1${highWarn}`
      : `🛗 直達 ${f}F！開局立刻親手 3 選 1 星光祝福${highWarn}`;
  };

  const elevPillsHtml = TOWER_ELEVATOR_FLOORS.map(f => {
    const unlocked = bf >= (f - 1);
    const active = unlocked && _selectedElevatorFloor === f;
    const cls = !unlocked
      ? "bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed"
      : (active
        ? "bg-gradient-to-r from-[#E4DDF8] to-[#D8CCF5] border-[#9B82DA] text-[#452B7A] shadow-2xs"
        : "bg-white hover:bg-indigo-50/70 border-[#D5CEF0] text-[#4C3980]");
    return `<button type="button" data-elev-floor="${f}" ${!unlocked ? "disabled" : ""} class="btn-tower-elev sanrio-btn py-1.5 px-1 rounded-xl border-2 text-xs font-black ${cls}">${unlocked ? `${f}F` : `🔒${f}F`}</button>`;
  }).join("");

  const _curSr = getTowerSavedRun();
  const savedRun = (_curSr && _curSr.weekKey === tw.weekKey) ? _curSr : null;
  const savedBannerHtml = savedRun ? `
    <div class="p-3 rounded-2xl bg-[#F4FBF7] border-2 border-[#BFE0CE] space-y-2">
      <div class="flex items-center justify-between gap-2">
        <div class="text-xs font-black text-[#266047]">🌿 你有一場暫存中的爬塔進度！</div>
        <span class="px-2 py-0.5 rounded-full bg-[#D8F1E4] text-[#1E5D46] text-[11px] font-black">第 ${savedRun.towerFloor} 層</span>
      </div>
      <div class="text-xs font-bold text-[#2D6E52]">
        模式：${savedRun.towerSubj === "ALL" ? "五科綜合塔" : savedRun.towerSubj + "衝刺塔"}・防護 ${savedRun.shields} 格・祝福 ${(savedRun.towerBlessings || []).length} 張
      </div>
      <div class="grid grid-cols-3 gap-1.5">
        <button id="btn-resume-tower-run" type="button" class="col-span-2 sanrio-btn py-2 rounded-xl bg-[#D6F0E4] hover:bg-[#C3E9D7] border-2 border-[#7BC2A4] text-[#1E5D46] font-black text-xs shadow-2xs">🌿 繼續第 ${savedRun.towerFloor} 層</button>
        <button id="btn-discard-tower-run" type="button" class="sanrio-btn py-2 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 font-black text-xs">捨棄重開</button>
      </div>
    </div>
  ` : "";

  const wkFloors = tw.floorsCleared || 0;
  const wkClaimed = tw.weeklyMilestonesClaimed || [];
  const wkPct = Math.min(100, Math.round((wkFloors / 25) * 100));
  const wkBarHtml = `
    <div class="p-2.5 rounded-2xl bg-[#FFFDF9] border border-[#D6E2F5] space-y-1.5 shadow-2xs">
      <div class="flex items-center justify-between text-xs font-black text-[#38537A]">
        <span>📈 本週累計爬塔進度（含練功場）</span>
        <span>${wkFloors} / 25 層</span>
      </div>
      <div class="w-full h-2 rounded-full bg-[#E8EFFB] overflow-hidden">
        <div class="h-full rounded-full bg-gradient-to-r from-[#93C5FD] to-[#B49AE8] transition-all" style="width:${wkPct}%"></div>
      </div>
      <div class="flex items-center justify-between text-xs font-black text-[#4A648A]">
        ${TOWER_WEEKLY_MILESTONES.map(m => {
          const got = wkClaimed.includes(m.floors);
          return `<span>${got ? "✅" : m.icon} 滿 ${m.floors} 層：+${m.stars}⭐・🥚+${m.eggStep}</span>`;
        }).join("")}
      </div>
    </div>
  `;

  const _msClaimedCnt = allActiveMs.filter(m => (state.towerMilestonesClaimed || []).includes(m.floor)).length;
  showModal("星光無限塔｜挑戰入口", (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="space-y-2.5">
      <!-- Tier 1: Storybook Clear Panoramic Hero + Attached Status Strip -->
      <div class="rounded-2xl border-2 border-[#DCD5F2] overflow-hidden shadow-2xs bg-[#FFFDF9]">
        <div class="relative w-full h-48 sm:h-56 overflow-hidden">
          <img src="./assets/images/starlight_tower_bg.webp" alt="星光無限塔" class="w-full h-full object-cover object-center" />
          <div class="tower-king-aura"></div>
          <div class="tower-king-ground-shadow"></div>
          <img src="./assets/tower_phoenix_king.webp" class="w-44 h-44 sm:w-52 sm:h-52 object-contain sprite-cutout drop-shadow-md absolute left-1/2 -bottom-1 -translate-x-1/2 pointer-events-none z-[2]" alt="星穹鳳凰王" />
          <details class="absolute top-2 right-2 z-10">
            <summary class="cursor-pointer list-none px-2.5 py-1 rounded-full hover:bg-purple-50 border border-[#D8C7EE] text-[11px] font-black text-[#553B82] shadow-sm select-none text-right" style="background:rgba(255,253,249,0.95);">規則 ▾</summary>
            <div class="mt-1.5 p-2 rounded-xl bg-white/95 border border-[#E6D9F5] text-[11px] font-bold text-[#553B82] space-y-1 text-left shadow-md w-[178px]">
              <div>⭐ 單場上限 ${TOWER_STAR_CAP} 星（登頂 ${TOWER_SUMMIT_STAR_CAP}・練功 20%）</div>
              <div>⏸️ 隨時暫存・0 層不扣票</div>
              <div>🎫 週一刷新・未用寄信箱</div>
            </div>
          </details>
        </div>
        <div class="p-2.5 space-y-1.5 border-t border-[#EAE4F8] bg-[#FFFDF9]">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-sm font-black text-[#452B7A]">
                ${bf > TOWER_MAX_FLOOR ? `👑 最高第 ${TOWER_MAX_FLOOR} 層` : `👑 最高第 ${bf} / ${TOWER_MAX_FLOOR} 層`}
              </span>
              ${bf > TOWER_MAX_FLOOR ? `<span class="px-1.5 py-0.5 rounded-full bg-[#F5EEFD] border border-[#D4BEEF] text-[#5B3B8C] text-[10px] font-black">傳奇 ${bf} 層</span>` : ""}
            </div>
            <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-black ${leftTickets > 0 ? "bg-[#FFF8E6] text-[#7A4B0E] border border-[#E8CC8C]" : "bg-stone-100/90 text-stone-600 border border-stone-200"}">
              ${leftTickets > 0 ? `🎫 本週門票 ${leftTickets}/${TOWER_WEEKLY_TICKETS}` : "🎫 門票已用完（練功 20%）"}
            </span>
          </div>
          ${leftTickets > 0 && (tw.runs || 0) === 0 ? `<div class="px-2.5 py-1 rounded-xl bg-[#FFF8E6] border border-[#ECD39B] text-[11.5px] font-black text-[#7A4B0E] text-center">🍱 布丁狗應援便當：本週首場免費送 +1 🛡️ 護盾</div>` : ""}
        </div>
      </div>

      ${savedBannerHtml}

      <!-- Tier 2: Hero Launch Zone (Elevator + Main CTA + 5 Subjects) -->
      <div class="p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#DCD5F2] space-y-2.5 shadow-2xs">
        <div class="flex items-center justify-between text-xs font-black text-[#452B7A]">
          <span>🛗 星光免費電梯（依最高紀錄解鎖）</span>
          <span class="text-[11px] font-bold text-[#6F58A8]">五科綜合專屬</span>
        </div>
        <div class="grid grid-cols-5 gap-1">${elevPillsHtml}</div>
        <div id="tower-elev-hint" class="text-[11.5px] font-bold text-[#5A4492]">${getElevHint(_selectedElevatorFloor)}</div>
        <button id="btn-launch-tower-all" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#E8DCF9] via-[#F2DDF3] to-[#FCE0EC] hover:from-[#DFCEF7] hover:to-[#FAD1E3] border-2 border-[#C7A4E0] text-[#4E2A70] font-black text-sm shadow-xs">
          🌈 從第 <span id="tower-launch-floor-num">${_selectedElevatorFloor}</span> 層開始「五科綜合無限塔」
        </button>
        ${bf >= 50 ? (() => {
          const dynFloor = Math.max(51, Math.floor(bf / 10) * 10 + 1);
          const _portalCandidates = [];
          const _topCentury = Math.floor(bf / 100) * 100;
          const _startC = Math.max(100, _topCentury - 300);
          for (let c = _startC; c <= _topCentury; c += 100) {
            if (bf >= c) _portalCandidates.push(c + 1);
          }
          if (bf >= 200) claimTowerCenturyBadgesForFloor(bf);
          const _badgesNow = Array.isArray(state.towerCenturyBadges) ? state.towerCenturyBadges : [];
          return `
            <div class="p-2.5 rounded-2xl bg-gradient-to-r from-[#EFE8FF] via-[#F5E8FA] to-[#E6F4FE] border-2 border-[#B9A4E8] space-y-2">
              <div class="flex items-center justify-between gap-2 text-xs font-black text-[#452B7A]">
                <span>🌌 星穹裏塔（51F+ 無限輪迴）</span>
                <span class="px-2 py-0.5 rounded-full bg-white/90 border border-[#C8B5EE] text-[10.5px]">8 色星域・每 50 層祝福</span>
              </div>
              <div class="grid grid-cols-2 gap-1.5">
                <button id="btn-launch-inner-51" type="button" class="sanrio-btn py-2 px-2 rounded-xl bg-white hover:bg-purple-50 border-2 border-[#C7B3EE] text-[#4E2A70] text-xs font-black">🌌 從 51F 暖身</button>
                <button id="btn-launch-inner-dyn" type="button" data-dyn-f="${dynFloor}" class="sanrio-btn py-2 px-2 rounded-xl bg-gradient-to-r from-[#DFD1FA] to-[#FAD8EC] hover:from-[#D2C0F8] border-2 border-[#A78CE0] text-[#452B7A] text-xs font-black">🚀 直達 ${dynFloor}F</button>
              </div>
              ${_portalCandidates.length > 0 ? `
                <div class="space-y-1 pt-1 border-t border-dashed border-[#CBB8EC]">
                  <div class="text-[10.5px] font-black text-[#5B3B8C]">🚪 百層傳送門（直接帶星穹祝福出發）</div>
                  <div class="grid grid-cols-4 gap-1">
                    ${_portalCandidates.map(pf => `<button type="button" data-portal-f="${pf}" class="btn-launch-inner-portal sanrio-btn py-1 px-1 rounded-lg bg-white hover:bg-purple-50 border border-[#C7B3EE] text-[#4E2A70] text-[11px] font-black whitespace-nowrap">${pf}F</button>`).join("")}
                  </div>
                </div>` : ""}
              ${_badgesNow.length > 0 ? `
                <div class="flex flex-wrap items-center gap-1 pt-0.5">
                  <span class="text-[10px] font-black text-[#5B3B8C]">🏅 星穹勳章：</span>
                  ${_badgesNow.slice(-4).map(cf => `<span class="px-1.5 py-0.5 rounded-full bg-[#FFF6DA] border border-[#E4BE6A] text-[#6E450A] text-[10px] font-black">${cf}F 征服者</span>`).join("")}
                </div>` : ""}
            </div>`;
        })() : ""}
        <div class="pt-1.5 border-t border-[#EEE7FA] space-y-1.5">
          <div class="text-[11.5px] font-black text-stone-600">🎯 單科衝刺塔（自由練習該科題庫）</div>
          <div class="grid grid-cols-5 gap-1.5">
            ${["國語","數學","自然","社會","英文"].map(s => {
              const sb = (state.bestTowerBySubj && state.bestTowerBySubj[s]) ? state.bestTowerBySubj[s] : 0;
              return `<button data-tower-subj="${s}" class="btn-launch-tower-subj sanrio-btn py-1.5 px-1 rounded-xl bg-[#FFFDF9] hover:bg-pink-50/70 border-2 border-[#EED3DC] text-center"><div class="text-xs font-black text-[#7D2B4C]">${s}</div><div class="text-[10.5px] font-bold ${sb > 0 ? "text-amber-700" : "text-stone-400"}">${sb > 0 ? `最佳 ${sb}層` : "-"}</div></button>`;
            }).join("")}
          </div>
        </div>
      </div>

      <!-- Tier 3: Weekly Progress & Collapsible First-Clear Chests -->
      ${wkBarHtml}
      ${unclaimedRetroInner.length > 0 ? `
        <button id="btn-tower-claim-retro-inner" type="button" class="sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#FFF0C8] via-[#FCE1EC] to-[#EAE0FA] border-2 border-[#D9A760] text-[#5E3608] font-black text-xs sm:text-sm shadow-xs animate-pulse">
          🎁 領取已達成的星穹裏塔里程碑（${unclaimedRetroInner.map(m => `${m.floor}F`).join("・")}）！
        </button>
      ` : ""}
      <details class="rounded-2xl bg-[#FFFDF9] border ${allMsClaimed ? "border-[#BFE0CE]" : "border-[#ECD5B4]"} px-3 py-2">
        <summary class="cursor-pointer list-none flex items-center justify-between text-xs font-black ${allMsClaimed ? "text-[#266047]" : "text-amber-900"}">
          <span>🎁 首次登層大寶箱（${_msClaimedCnt}/${allActiveMs.length}${allMsClaimed ? " 已全領" : " 已領"}）</span>
          <span class="text-[11px] ${allMsClaimed ? "text-[#3B7D60]" : "text-amber-700"}">查看 ▾</span>
        </summary>
        <div class="grid grid-cols-5 gap-1 pt-2">${msHtml}</div>
        ${innerMsHtml}
      </details>
    </div>
  `), false, { titleIconImg: "./assets/images/icons/icon_mode_tower.webp", backToSpecial: true, hideFontBtn: true });

  const retroInnerBtn = document.getElementById("btn-tower-claim-retro-inner");
  if (retroInnerBtn) {
    retroInnerBtn.addEventListener("click", () => {
      SFX.win();
      const rIn = claimTowerInnerMilestonesForFloor(state.bestTowerFloor || 0);
      if (rIn.newly.length > 0) {
        state.stars = (state.stars || 0) + rIn.stars;
        if (rIn.eggStep > 0 && typeof addPetEggProgress === "function") addPetEggProgress(rIn.eggStep);
        saveState();
        renderHUD();
        if (typeof confetti === "function") confetti({ particleCount: 70, spread: 75, origin: { y: 0.55 } });
        const titleMsg = rIn.titles.length ? `<div class="p-2 rounded-xl bg-purple-50 border border-purple-200 text-xs font-black text-purple-900">👑 解鎖限定稱號字卡：${rIn.titles.join("、")}！</div>` : "";
        const mailMsg = rIn.mailSent100 ? `<div class="p-2 rounded-xl bg-amber-50 border border-amber-300 text-xs font-black text-amber-900">💌 已寄出「100 層百層傳奇賀信」至小信箱並永久珍藏！</div>` : "";
        showModal("🌌 星穹裏塔榮耀領獎！", (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
          <div class="text-center space-y-3 py-1">
            <div class="text-sm font-black text-indigo-950">恭喜補領 ${rIn.newly.map(m => `${m.icon} ${m.floor}層`).join("、")} 榮耀大獎！</div>
            <div class="p-2.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-sm font-black text-amber-900">+${rIn.stars.toLocaleString()} ⭐・🥚 孵蛋進度 +${rIn.eggStep}</div>
            ${titleMsg}
            ${mailMsg}
            <button id="btn-retro-inner-ok" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#EAE0FA] hover:bg-[#DDD0F7] border-2 border-[#B99BE2] text-[#4C2A78] font-black text-sm">開心收下回無限塔</button>
          </div>
        `), false, { lockClose: true, hideFontBtn: true });
        const okB = document.getElementById("btn-retro-inner-ok");
        if (okB) okB.addEventListener("click", () => { SFX.click(); closeModal(true); startTowerMode(); });
      }
    });
  }

  document.querySelectorAll(".btn-tower-elev").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      SFX.click();
      _selectedElevatorFloor = Number(btn.getAttribute("data-elev-floor")) || 1;
      document.querySelectorAll(".btn-tower-elev").forEach(b => {
        if (b.disabled) return;
        const f = Number(b.getAttribute("data-elev-floor")) || 1;
        const act = f === _selectedElevatorFloor;
        b.className = `btn-tower-elev sanrio-btn py-1.5 px-1 rounded-xl border-2 text-xs font-black ${act ? "bg-gradient-to-r from-[#E4DDF8] to-[#D8CCF5] border-[#9B82DA] text-[#452B7A] shadow-2xs" : "bg-white hover:bg-indigo-50/70 border-[#D5CEF0] text-[#4C3980]"}`;
      });
      const hintEl = document.getElementById("tower-elev-hint");
      if (hintEl) hintEl.textContent = getElevHint(_selectedElevatorFloor);
      const numEl = document.getElementById("tower-launch-floor-num");
      if (numEl) numEl.textContent = String(_selectedElevatorFloor);
    });
  });

  const resumeBtn = document.getElementById("btn-resume-tower-run");
  if (resumeBtn) {
    resumeBtn.addEventListener("click", () => {
      SFX.click();
      closeModal(true);
      resumeTowerRun();
    });
  }
  const discardBtn = document.getElementById("btn-discard-tower-run");
  if (discardBtn) {
    discardBtn.addEventListener("click", () => {
      SFX.click();
      setTowerSavedRun(null);
      saveState();
      startTowerMode();
    });
  }

  document.getElementById("btn-launch-tower-all").addEventListener("click", () => {
    SFX.click();
    closeModal(true);
    launchTowerRun("ALL", _selectedElevatorFloor);
  });
  const btnIn51 = document.getElementById("btn-launch-inner-51");
  if (btnIn51) btnIn51.addEventListener("click", () => { SFX.click(); closeModal(true); launchTowerRun("ALL", 51); });
  const btnInDyn = document.getElementById("btn-launch-inner-dyn");
  if (btnInDyn) btnInDyn.addEventListener("click", () => { SFX.click(); const df = Number(btnInDyn.getAttribute("data-dyn-f")) || 51; closeModal(true); launchTowerRun("ALL", df); });
  document.querySelectorAll(".btn-launch-inner-portal").forEach(pb => {
    pb.addEventListener("click", () => {
      SFX.click();
      const pf = Number(pb.getAttribute("data-portal-f")) || 51;
      closeModal(true);
      launchTowerRun("ALL", pf);
    });
  });
  document.querySelectorAll(".btn-launch-tower-subj").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const s = btn.getAttribute("data-tower-subj");
      closeModal(true);
      launchTowerRun(s, 1);
    });
  });
}

function launchTowerRun(subjFilter = "ALL", startFloor = 1) {
  applyAutoCaptainForContext(subjFilter === "ALL" ? "綜合" : subjFilter, "tower");
  const tw = ensureTowerWeekly();
  const rewarded = (tw.runs || 0) < TOWER_WEEKLY_TICKETS;
  const _bfNow = state.bestTowerFloor || 0;
  const _dynInnerF = _bfNow >= 50 ? Math.max(51, Math.floor(_bfNow / 10) * 10 + 1) : 1;
  const _validInner = subjFilter === "ALL" && _bfNow >= 50 && (startFloor === 51 || startFloor === _dynInnerF || (startFloor >= 101 && startFloor % 100 === 1 && startFloor <= _bfNow + 1));
  const safeStart = _validInner ? startFloor : ((subjFilter === "ALL" && TOWER_ELEVATOR_FLOORS.includes(startFloor) && _bfNow >= (startFloor - 1)) ? startFloor : 1);
  const usedSet = new Set();
  const firstQ = pickTowerQuestionForFloor(safeStart, subjFilter, usedSet);
  const tb = getTreasureBonuses(subjFilter === "ALL" ? "" : subjFilter);
  const cb = getCollectionBonuses();
  const isFirstWeeklyRun = rewarded && (tw.runs || 0) === 0;
  const initSh = 4 + cb.startShieldBonus + (isFirstWeeklyRun ? 1 : 0);

  const initZoneIdx = Math.floor((safeStart - 1) / 10);
  const initZoneMod = safeStart > 10 ? rollTowerZoneMod(safeStart) : null;
  const initBarrier = (initZoneMod && initZoneMod.id === "shieldZone") ? 1 : 0;
  const isBossStart = (safeStart % 5 === 0);
  const initEstAtk = (typeof getTowerPlayerBaseAtk === "function") ? getTowerPlayerBaseAtk(subjFilter) : 35;
  const initHp = getTowerFloorHp(safeStart, initZoneMod, initEstAtk);
  const initAllies = (typeof buildTowerAllyRoster === "function") ? buildTowerAllyRoster() : [];

  battle = {
    mode: "tower",
    subjectDmgMult: tb.dmgMult || 1,
    towerEstAtk: initEstAtk,
    towerFloor: safeStart,
    towerDisplayFloor: safeStart,
    tower50UsedSubjs: (safeStart % 50 === 0 && firstQ && firstQ._subj) ? [firstQ._subj] : [],
    tower50BarrierTriggered: false,
    tower50Phase: 0,
    tower50MercyGiven: false,
    tower50DropLabel: "",
    tower50DropLabels: [],
    towerChallengeBonusStars: 0,
    towerChallengeTierLabel: "",
    towerAllies: initAllies,
    towerAllyBoostActive: false,
    towerAllyBoostName: "",
    towerGutsUsed: false,
    towerStartFloor: safeStart,
    towerSubj: subjFilter,
    towerRewarded: rewarded,
    towerFirstRunBento: isFirstWeeklyRun,
    towerManualPaused: false,
    towerStartTs: Date.now(),
    towerUsedSet: usedSet,
    towerStarMultPct: 0,
    towerBossDmgMult: 1,
    towerEggAura: false,
    towerEggTick: 0,
    towerBossStars: 0,
    towerBossExp: 0,
    towerBonusStars: 0,
    towerBonusExp: 0,
    towerZoneMod: initZoneMod,
    towerZoneIdx: initZoneIdx,
    towerZoneBarrierLeft: initBarrier,
    towerBossQCount: 0,
    towerBossQCap: isBossStart ? (safeStart === 50 ? 8 : (safeStart > 50 ? (safeStart % 50 === 0 ? 8 : (safeStart % 10 === 0 ? 4 : 3)) : (safeStart >= 25 ? 3 : 2))) : 1,
    towerBossAffix: null,
    towerBossAffixes: [],
    towerFloorRule: safeStart >= 201 ? rollTowerFloorRule(safeStart) : null,
    towerAstralBoons: {},
    towerStarHeartTick: 0,
    towerInnerRoute: "",
    towerLuckyDoubleFloors: 0,
    towerSurpriseDoneZones: [],
    towerBlessings: [],
    stage: {
      id: "TOWER",
      subject: subjFilter === "ALL" ? "跨科" : subjFilter,
      name: `${safeStart > 50 ? "星穹裏塔" : "無限塔"}${isBossStart ? (safeStart % 50 === 0 ? "（👑終極塔王）" : "（👑塔王）") : (subjFilter !== "ALL" ? `（${subjFilter}）` : "")}`,
      monsterName: isBossStart ? getTowerBossMeta(safeStart).name : ((typeof getTowerInnerTheme === "function" && getTowerInnerTheme(safeStart)) ? getTowerInnerTheme(safeStart).guardName : "星塵齒輪小守衛"),
      monsterImg: isBossStart ? getTowerBossMeta(safeStart).img : ASSETS.tower_guard,
      isBoss: isBossStart
    },
    questions: [firstQ],
    qIndex: 0,
    monsterMaxHp: initHp,
    monsterHp: initHp,
    baseMaxShields: 4 + cb.startShieldBonus,
    shields: initSh,
    wrongCount: 0,
    combo: 0,
    answered: false,
    ultThreshold: tb.ultThreshold || 4,
    usedFiftyThisQ: 0,
    fiftyLeft: tb.fiftyUses,
    healLeft: Math.min(2, tb.healUses + cb.healBonus),
    hintLeft: 1 + (tb.freeHintUses || 0) + cb.hintBonus + Math.ceil(((state.training && state.training.hintLv) || 0) / 2), hintCountedThisBattle: 0, hintOpenedAt: 0,
    usedHintThisQ: false
  };

  // Elevator start: auto-apply N-1 random positive blessings, then open 3-pick-1 for the final 1 blessing!
  const totalElevBlessings = safeStart > 1 ? Math.min(4, Math.floor((safeStart - 1) / 10)) : 0;
  const autoBlessCount = Math.max(0, totalElevBlessings - 1);
  if (autoBlessCount > 0) {
    const shuffled = shuffle(TOWER_POSITIVE_BLESSINGS.slice());
    for (let i = 0; i < autoBlessCount; i++) {
      const card = shuffled[i % shuffled.length];
      applyTowerBlessingEffect(battle, card.id);
      battle.towerBlessings.push(`${card.icon}${card.title}`);
    }
  }

  openBattleView();
  const initBest = subjFilter === "ALL" ? (state.bestTowerFloor || 0) : ((state.bestTowerBySubj && state.bestTowerBySubj[subjFilter]) || 0);
  battle.towerStartBest = initBest;
  renderTowerBattleHeaderBadges(battle);
  if (typeof applyTowerBossScale === "function") applyTowerBossScale(battle);

  if (safeStart >= 51 && subjFilter === "ALL") {
    // High-floor portal start: pre-apply 1–3 random Astral Boons if >= 101F, then open 3-pick-1 Astral Boon modal
    const preAstral = safeStart >= 101 ? Math.min(3, Math.floor((safeStart - 51) / 50)) : 0;
    if (preAstral > 0) {
      const aPool = shuffle(TOWER_ASTRAL_BOONS.slice());
      for (let i = 0; i < preAstral; i++) {
        applyTowerAstralBoonUpgrade(battle, aPool[i % aPool.length].id);
      }
    }
    openTowerAstralBoonModal(safeStart, { isPortalStart: true, autoAstralCount: preAstral });
  } else if (totalElevBlessings >= 1) {
    openTowerBlessingModal(safeStart, { isElevatorStart: true, autoBlessCount });
  }
}

function pauseTowerRun(reason = "eyecare") {
  if (!battle || battle.mode !== "tower" || battle.finished) return;
  if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
  battle.finished = true;
  clearBattleReadLock();
  const tw = ensureTowerWeekly();
  const isManual = (reason === "manual");
  const curQ = (!battle.answered && Array.isArray(battle.questions)) ? battle.questions[battle.qIndex] : null;
  const usedArr = battle.towerUsedSet ? Array.from(battle.towerUsedSet).slice(-200) : [];

  const _srObj = {
    weekKey: tw.weekKey,
    savedAt: Date.now(),
    reason,
    towerFloor: battle.towerFloor || 1,
    towerStartFloor: battle.towerStartFloor || 1,
    towerSubj: battle.towerSubj || "ALL",
    towerRewarded: !!battle.towerRewarded,
    towerFirstRunBento: !!battle.towerFirstRunBento,
    towerManualPaused: isManual ? true : !!battle.towerManualPaused,
    shields: battle.shields || 1,
    baseMaxShields: battle.baseMaxShields || 4,
    fiftyLeft: battle.fiftyLeft || 0,
    healLeft: battle.healLeft || 0,
    hintLeft: battle.hintLeft || 0,
    ultThreshold: battle.ultThreshold || 4,
    combo: battle.combo || 0,
    wrongCount: battle.wrongCount || 0,
    towerBlessings: Array.isArray(battle.towerBlessings) ? battle.towerBlessings.slice() : [],
    towerStarMultPct: battle.towerStarMultPct || 0,
    towerBossDmgMult: battle.towerBossDmgMult || 1,
    towerEggAura: !!battle.towerEggAura,
    towerEggTick: battle.towerEggTick || 0,
    towerBossStars: battle.towerBossStars || 0,
    towerBossExp: battle.towerBossExp || 0,
    towerBonusStars: battle.towerBonusStars || 0,
    towerBonusExp: battle.towerBonusExp || 0,
    towerZoneIdx: battle.towerZoneIdx || 0,
    towerZoneMod: battle.towerZoneMod || null,
    towerZoneBarrierLeft: battle.towerZoneBarrierLeft || 0,
    towerBossQCount: battle.towerBossQCount || 0,
    towerBossQCap: battle.towerBossQCap || 1,
    towerEstAtk: battle.towerEstAtk || 35,
    tower50Phase: battle.tower50Phase || 0,
    tower50UsedSubjs: Array.isArray(battle.tower50UsedSubjs) ? battle.tower50UsedSubjs.slice() : [],
    towerAllies: Array.isArray(battle.towerAllies) ? battle.towerAllies.map(a => ({ id: a.id, name: a.name, img: a.img, used: !!a.used })) : [],
    towerGutsUsed: !!battle.towerGutsUsed,
    towerChallengeBonusStars: battle.towerChallengeBonusStars || 0,
    towerChallengeTierLabel: battle.towerChallengeTierLabel || "",
    monsterHp: battle.monsterHp || 20,
    monsterMaxHp: battle.monsterMaxHp || 20,
    towerConfidentZone: battle.towerConfidentZone,
    towerUsedRecent: usedArr,
    lockedQuestion: curQ ? JSON.parse(JSON.stringify(curQ)) : null,
    keepBossHpOnResume: !!(battle._towerBossContinue || (battle.lastWrong && ((battle.towerFloor || 1) % 5 === 0) && battle.monsterHp > 0 && battle.monsterHp < battle.monsterMaxHp)),
    towerInnerRoute: battle.towerInnerRoute || "",
    towerLuckyDoubleFloors: battle.towerLuckyDoubleFloors || 0,
    towerSurpriseDoneZones: Array.isArray(battle.towerSurpriseDoneZones) ? battle.towerSurpriseDoneZones.slice() : [],
    towerAstralBoons: (battle.towerAstralBoons && typeof battle.towerAstralBoons === "object") ? { ...battle.towerAstralBoons } : {},
    towerStarHeartTick: battle.towerStarHeartTick || 0,
    towerBossAffixes: Array.isArray(battle.towerBossAffixes) ? battle.towerBossAffixes.slice() : [],
    towerFloorRule: battle.towerFloorRule || null,
    towerBossCharging: !!battle.towerBossCharging
  };
  setTowerSavedRun(_srObj);
  saveState();
  renderHUD();

  const title = isManual ? "🌿 爬塔進度已安全暫存！" : "🌿 15 分鐘護眼休息時間到！";
  const bodyMsg = isManual
    ? `布丁狗已經幫你把 <strong>第 ${_srObj.towerFloor} 層</strong> 的祝福與狀態存好了！先去忙吧，本週隨時可以回來接著爬（不扣門票）！`
    : `你已經連續專心爬塔滿 15 分鐘囉！布丁狗先幫你把 <strong>第 ${_srObj.towerFloor} 層</strong> 的進度暫存起來，看遠方休息 3 分鐘後隨時回來繼續挑戰（不扣門票）！`;

  showModal(title, (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="text-center space-y-3 py-1">
      <img src="${ASSETS.iconModalLeaf}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" />
      <p class="text-xs font-bold text-stone-700 leading-relaxed">${bodyMsg}</p>
      <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-[11px] font-black text-emerald-800">
        📌 已保留：第 ${_srObj.towerFloor} 層・防護 ${_srObj.shields} 格・祝福 ${_srObj.towerBlessings.length} 張
      </div>
      <button id="btn-tw-pause-map" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#D6F3E6] hover:bg-[#C2EBD8] border-2 border-[#79C7A6] text-[#16543E] font-black text-sm">🗺️ 先去休息（返回地圖）</button>
    </div>
  `), false, { lockClose: true });
  document.getElementById("btn-tw-pause-map").addEventListener("click", () => {
    SFX.click();
    closeModal(true);
    backToMap();
  });
}

function resumeTowerRun() {
  const tw = ensureTowerWeekly();
  const sr = getTowerSavedRun();
  if (!sr || sr.weekKey !== tw.weekKey) {
    startTowerMode();
    return;
  }
  const subjFilter = sr.towerSubj || "ALL";
  applyAutoCaptainForContext(subjFilter === "ALL" ? "綜合" : subjFilter, "tower");
  const usedSet = new Set(Array.isArray(sr.towerUsedRecent) ? sr.towerUsedRecent : []);
  const curF = sr.towerFloor || 1;
  const isBossF = (curF % 5 === 0);
  const isGrandBossF = isBossF && (curF % 50 === 0);
  const isValidLockedQ = !!(
    sr.lockedQuestion &&
    typeof sr.lockedQuestion === "object" &&
    typeof sr.lockedQuestion.q === "string" &&
    sr.lockedQuestion.q.trim() &&
    Array.isArray(sr.lockedQuestion.opts) &&
    sr.lockedQuestion.opts.length >= 2 &&
    Number.isInteger(Number(sr.lockedQuestion.ans)) &&
    Number(sr.lockedQuestion.ans) >= 0 &&
    Number(sr.lockedQuestion.ans) < sr.lockedQuestion.opts.length
  );
  const keepHp = isValidLockedQ || !!sr.keepBossHpOnResume;
  const resumeQ = isValidLockedQ ? sr.lockedQuestion : pickTowerQuestionForFloor(curF, subjFilter, usedSet);
  const resEstAtk = sr.towerEstAtk || ((typeof getTowerPlayerBaseAtk === "function") ? getTowerPlayerBaseAtk(subjFilter) : 35);
  const maxHp = keepHp ? (sr.monsterMaxHp || getTowerFloorHp(curF, sr.towerZoneMod, resEstAtk)) : getTowerFloorHp(curF, sr.towerZoneMod, resEstAtk);
  const curHp = keepHp ? Math.max(1, sr.monsterHp || maxHp) : maxHp;
  const defBossCap = isBossF ? (curF === 50 ? 8 : (curF > 50 ? (curF % 50 === 0 ? 8 : (curF % 10 === 0 ? 4 : 3)) : (curF >= 25 ? 3 : 2))) : 1;
  const _resInTheme = (typeof getTowerInnerTheme === "function") ? getTowerInnerTheme(curF) : null;

  const tbResume = getTreasureBonuses(subjFilter === "ALL" ? "" : subjFilter);
  const restored50UsedSubjs = Array.isArray(sr.tower50UsedSubjs)
    ? sr.tower50UsedSubjs.filter(x => typeof x === "string" && x)
    : ((isGrandBossF && resumeQ && resumeQ._subj) ? [resumeQ._subj] : []);
  battle = {
    mode: "tower",
    subjectDmgMult: tbResume.dmgMult || 1,
    towerEstAtk: resEstAtk,
    towerFloor: curF,
    towerDisplayFloor: curF,
    towerResumedBanner: true,
    tower50UsedSubjs: restored50UsedSubjs,
    tower50BarrierTriggered: !!(isGrandBossF && keepHp && ((sr.tower50Phase || 0) >= 1 || curHp <= Math.ceil(maxHp * 0.65))),
    tower50Phase: (isGrandBossF && keepHp) ? (sr.tower50Phase || (curHp <= Math.ceil(maxHp * 0.30) ? 2 : (curHp <= Math.ceil(maxHp * 0.65) ? 1 : 0))) : 0,
    tower50MercyGiven: isGrandBossF,
    tower50DropLabel: "",
    tower50DropLabels: [],
    towerChallengeBonusStars: sr.towerChallengeBonusStars || 0,
    towerChallengeTierLabel: sr.towerChallengeTierLabel || "",
    towerAllies: (Array.isArray(sr.towerAllies) && sr.towerAllies.length >= 4) ? sr.towerAllies.map(a => ({ id: a.id, name: a.name, img: a.img, used: !!a.used })) : ((typeof buildTowerAllyRoster === "function") ? buildTowerAllyRoster() : []),
    towerAllyBoostActive: false,
    towerAllyBoostName: "",
    towerGutsUsed: !!sr.towerGutsUsed,
    towerStartFloor: sr.towerStartFloor || 1,
    towerSubj: subjFilter,
    towerRewarded: !!sr.towerRewarded,
    towerFirstRunBento: !!sr.towerFirstRunBento,
    towerManualPaused: !!sr.towerManualPaused,
    towerStartTs: Date.now(), // fresh 15-min eyecare timer
    towerUsedSet: usedSet,
    towerStarMultPct: sr.towerStarMultPct || 0,
    towerBossDmgMult: sr.towerBossDmgMult || 1,
    towerEggAura: !!sr.towerEggAura,
    towerEggTick: sr.towerEggTick || 0,
    towerBossStars: sr.towerBossStars || 0,
    towerBossExp: sr.towerBossExp || 0,
    towerBonusStars: sr.towerBonusStars || 0,
    towerBonusExp: sr.towerBonusExp || 0,
    towerZoneMod: sr.towerZoneMod || null,
    towerZoneIdx: sr.towerZoneIdx || 0,
    towerZoneBarrierLeft: sr.towerZoneBarrierLeft || 0,
    towerBossQCount: keepHp ? (sr.towerBossQCount || 0) : 0,
    towerBossQCap: keepHp ? (sr.towerBossQCap || defBossCap) : defBossCap,
    towerInnerRoute: sr.towerInnerRoute || "",
    towerLuckyDoubleFloors: sr.towerLuckyDoubleFloors || 0,
    towerSurpriseDoneZones: Array.isArray(sr.towerSurpriseDoneZones) ? sr.towerSurpriseDoneZones.slice() : [],
    towerAstralBoons: (sr.towerAstralBoons && typeof sr.towerAstralBoons === "object") ? { ...sr.towerAstralBoons } : {},
    towerStarHeartTick: sr.towerStarHeartTick || 0,
    towerBossAffixes: (keepHp && Array.isArray(sr.towerBossAffixes)) ? sr.towerBossAffixes.slice() : [],
    towerBossAffix: (keepHp && Array.isArray(sr.towerBossAffixes) && sr.towerBossAffixes[0]) ? sr.towerBossAffixes[0] : null,
    towerFloorRule: sr.towerFloorRule || null,
    towerBossCharging: !!(keepHp && sr.towerBossCharging),
    _lastRouteZone: curF > 50 ? Math.floor((curF - 1) / 10) : -1,
    towerBlessings: Array.isArray(sr.towerBlessings) ? sr.towerBlessings.slice() : [],
    towerConfidentZone: sr.towerConfidentZone,
    stage: {
      id: "TOWER",
      subject: subjFilter === "ALL" ? "跨科" : subjFilter,
      name: `${curF > 50 ? "星穹裏塔" : "無限塔"}${isBossF ? (isGrandBossF ? "（👑終極塔王）" : "（👑塔王）") : (subjFilter !== "ALL" ? `（${subjFilter}）` : "")}`,
      monsterName: isBossF ? getTowerBossMeta(curF).name : (_resInTheme ? _resInTheme.guardName : "星塵齒輪小守衛"),
      monsterImg: isBossF ? getTowerBossMeta(curF).img : ASSETS.tower_guard,
      isBoss: isBossF
    },
    questions: [resumeQ],
    qIndex: 0,
    monsterMaxHp: maxHp,
    monsterHp: curHp,
    baseMaxShields: sr.baseMaxShields || 4,
    shields: Math.max(1, sr.shields || 1),
    wrongCount: sr.wrongCount || 0,
    combo: sr.combo || 0,
    answered: false,
    ultThreshold: sr.ultThreshold || getTreasureBonuses(subjFilter === "ALL" ? "" : subjFilter).ultThreshold || 4,
    usedFiftyThisQ: 0,
    fiftyLeft: sr.fiftyLeft || 0,
    healLeft: sr.healLeft || 0,
    hintLeft: sr.hintLeft || 0,
    hintCountedThisBattle: 0,
    hintOpenedAt: 0,
    usedHintThisQ: false
  };

  setTowerSavedRun(null);
  saveState();
  openBattleView();
  renderTowerBattleHeaderBadges(battle);
  if (typeof applyTowerBossScale === "function") applyTowerBossScale(battle);
}

function openTowerLeaveConfirm() {
  if (!battle || battle.mode !== "tower" || battle.finished) return;
  const actualCleared = Math.max(0, (battle.towerFloor || 1) - (battle.towerStartFloor || 1));
  const canManualPause = !battle.towerManualPaused;
  const retPrev = (actualCleared >= 1 && typeof computeTowerRunRewardPreview === "function")
    ? computeTowerRunRewardPreview(battle, "retreat")
    : null;
  if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
  showModal("⏸️ 暫停星光無限塔", (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="text-center space-y-2.5">
      <p class="text-xs font-bold text-stone-600 leading-relaxed">
        目前在 <strong>第 ${battle.towerFloor || 1} 層</strong>（本次已突破 ${actualCleared} 層）。想先暫停休息，還是直接結算收工呢？
      </p>
      ${canManualPause ? `
        <button id="btn-tw-leave-pause" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#D6F3E6] hover:bg-[#C6EBD9] text-[#16543E] font-black text-sm shadow-xs border-2 border-[#79C7A6]">
          🌿 暫停並保留進度（不扣票、晚點續爬）
        </button>
      ` : `<div class="p-2 rounded-xl bg-stone-100 text-[11px] font-bold text-stone-500">本輪已使用過 1 次主動暫存，可直接繼續爬或提前撤退結算。</div>`}
      ${actualCleared >= 1 && retPrev ? `
        <button id="btn-tw-leave-retreat" type="button" class="sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-[#FFF3D6] hover:bg-[#FFE9BA] border-2 border-[#DFAF53] text-[#663E08] font-black text-xs sm:text-sm shadow-xs">
          🎒 提前撤退並結算（帶走 +${retPrev.stars} ⭐・80% 星星與 100% 經驗）
        </button>
      ` : ""}
      <button id="btn-tw-leave-stay" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#EAE0FA] hover:bg-[#DDD0F7] border-2 border-[#B99BE2] text-[#4C2A78] font-black text-sm">
        ⚔️ 繼續挑戰
      </button>
      ${actualCleared < 1 ? `
        <button id="btn-tw-leave-quit" type="button" class="sanrio-btn w-full py-2 rounded-2xl bg-stone-200 hover:bg-rose-100 text-stone-700 font-black text-xs">
          🚪 返回特別挑戰（不扣門票）
        </button>
      ` : ""}
    </div>
  `), false);

  const pBtn = document.getElementById("btn-tw-leave-pause");
  if (pBtn) pBtn.addEventListener("click", () => { SFX.click(); closeModal(true); pauseTowerRun("manual"); });
  const rBtn = document.getElementById("btn-tw-leave-retreat");
  if (rBtn) rBtn.addEventListener("click", () => { SFX.win(); closeModal(true); finishTowerBattle("retreat"); });
  document.getElementById("btn-tw-leave-stay").addEventListener("click", () => { SFX.click(); closeModal(true); });
  const qBtn = document.getElementById("btn-tw-leave-quit");
  if (qBtn) qBtn.addEventListener("click", () => {
    SFX.click();
    closeModal(true);
    backToMap();
    if (typeof openSpecialHubModal === "function") openSpecialHubModal();
  });
}

function openTowerInnerRouteModal(nextF, onDone) {
  showModal(`🌌 進入第 ${nextF} 層・選擇星廊路線`, (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="text-center space-y-3">
      <div class="text-xs font-black text-purple-900 bg-purple-50 border border-purple-200 rounded-2xl p-2.5">
        ✨ 前方出現兩扇星光之門！挑選未來 10 層的冒險路線吧：
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button id="btn-route-stem" type="button" class="sanrio-btn p-4 rounded-2xl border-2 border-sky-300 bg-gradient-to-br from-sky-50 to-emerald-50 hover:from-sky-100 text-center space-y-1.5">
          <div class="flex justify-center"><img src="./assets/images/icons/icon_subj_science.webp" alt="數理星廊" class="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-xs" /></div>
          <div class="text-base font-black text-sky-900">數理星廊</div>
          <div class="text-xs font-bold text-stone-600">數學＋自然為主・本區星星 +20%</div>
        </button>
        <button id="btn-route-hum" type="button" class="sanrio-btn p-4 rounded-2xl border-2 border-pink-300 bg-gradient-to-br from-pink-50 to-amber-50 hover:from-pink-100 text-center space-y-1.5">
          <div class="flex justify-center"><img src="./assets/images/icon_hub_book.webp" alt="人文星廊" class="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-xs" /></div>
          <div class="text-base font-black text-pink-900">人文星廊</div>
          <div class="text-xs font-bold text-stone-600">國語＋社會＋英文為主・立刻補 +1 🛡️</div>
        </button>
      </div>
    </div>
  `), false, { lockClose: true });
  document.getElementById("btn-route-stem").onclick = () => {
    SFX.win();
    battle.towerInnerRoute = "stem";
    battle.towerStarMultPct = Math.min(120, (battle.towerStarMultPct || 0) + 20);
    closeModal(true);
    if (typeof onDone === "function") onDone();
  };
  document.getElementById("btn-route-hum").onclick = () => {
    SFX.win();
    battle.towerInnerRoute = "humanities";
    battle.shields = Math.min(getBattleVitalMeta(battle).hardCap, (battle.shields || 0) + 1);
    closeModal(true);
    if (typeof onDone === "function") onDone();
  };
}

function openTowerSurpriseEventModal(nextF, onDone) {
  const isCart = Math.random() < 0.5;
  const title = isCart ? `🍮 第 ${nextF} 層驚喜・布丁狗補給車` : `🎁 第 ${nextF} 層驚喜・星光神秘寶箱`;
  const optA = isCart
    ? { img: "./assets/images/tea/tea_purin_01.webp", t: "吃焦糖布丁", d: "立刻回復 +1 格防護（滿血轉 🛡️）" }
    : { img: "./assets/images/icons/icon_ui_star.webp", t: "穩穩收下星星", d: "立刻獲得 +30 ⭐（計入結算加碼）" };
  const optB = isCart
    ? { img: "./assets/images/icons/icon_bond_cookie.webp", t: "拿幸運餅乾", d: "接下來 3 層每層額外 +6 ⭐！" }
    : { img: "./assets/images/icons/icon_t_paw.webp", t: "喚醒小夥伴＋加碼", d: "喚醒 1 位已用過的小夥伴並 +10 ⭐（全隊待命則補 +1 🛡️）！" };
  showModal(title, (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="text-center space-y-3">
      <div class="text-xs font-black text-amber-900 bg-amber-50 border border-amber-200 rounded-2xl p-2.5">
        ✨ 爬塔途中巧遇驚喜事件！二選一領取補給吧：
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button id="btn-surp-a" type="button" class="sanrio-btn p-4 rounded-2xl border-2 border-amber-300 bg-amber-50/80 hover:bg-amber-100 text-center space-y-1.5">
          <div class="flex justify-center"><img src="${optA.img}" alt="${optA.t}" class="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-xs" /></div>
          <div class="text-base font-black text-amber-900">${optA.t}</div>
          <div class="text-xs font-bold text-stone-600">${optA.d}</div>
        </button>
        <button id="btn-surp-b" type="button" class="sanrio-btn p-4 rounded-2xl border-2 border-purple-300 bg-purple-50/80 hover:bg-purple-100 text-center space-y-1.5">
          <div class="flex justify-center"><img src="${optB.img}" alt="${optB.t}" class="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-xs" /></div>
          <div class="text-base font-black text-purple-900">${optB.t}</div>
          <div class="text-xs font-bold text-stone-600">${optB.d}</div>
        </button>
      </div>
    </div>
  `), false, { lockClose: true });
  document.getElementById("btn-surp-a").onclick = () => {
    SFX.win();
    if (isCart) battle.shields = Math.min(getBattleVitalMeta(battle).hardCap, (battle.shields || 0) + 1);
    else battle.towerBonusStars = (battle.towerBonusStars || 0) + 30;
    closeModal(true);
    if (typeof onDone === "function") onDone();
  };
  document.getElementById("btn-surp-b").onclick = () => {
    SFX.win();
    if (isCart) {
      battle.towerLuckyDoubleFloors = (battle.towerLuckyDoubleFloors || 0) + 3;
    } else {
      battle.towerBonusStars = (battle.towerBonusStars || 0) + 10;
      let wokeOne = false;
      if (Array.isArray(battle.towerAllies)) {
        const u = battle.towerAllies.find(a => a && a.used);
        if (u) { u.used = false; wokeOne = true; }
      }
      if (!wokeOne) {
        battle.shields = Math.min(getBattleVitalMeta(battle).hardCap, (battle.shields || 0) + 1);
      }
    }
    closeModal(true);
    if (typeof onDone === "function") onDone();
  };
}

function advanceTowerToNextFloor(keepBossHp = false, skipInnerEvent = false) {
  const _preF = battle.towerFloor;
  if (!keepBossHp && !skipInnerEvent && _preF > 50 && battle.towerSubj === "ALL") {
    const _zKey = Math.floor((_preF - 1) / 10);
    if (_preF % 10 === 1 && battle._lastRouteZone !== _zKey) {
      battle._lastRouteZone = _zKey;
      openTowerInnerRouteModal(_preF, () => advanceTowerToNextFloor(false, true));
      return;
    }
    if (!Array.isArray(battle.towerSurpriseDoneZones)) battle.towerSurpriseDoneZones = [];
    if (_preF % 5 !== 0 && [3, 4, 6, 7, 8].includes(_preF % 10) && !battle.towerSurpriseDoneZones.includes(_zKey) && Math.random() < 0.38) {
      battle.towerSurpriseDoneZones.push(_zKey);
      openTowerSurpriseEventModal(_preF, () => advanceTowerToNextFloor(false, true));
      return;
    }
  }
  const nextF = battle.towerFloor;
  const isBossF = (nextF % 5 === 0);
  const zoneIdx = Math.floor((nextF - 1) / 10);
  if (zoneIdx !== (battle.towerZoneIdx || 0)) {
    battle.towerZoneIdx = zoneIdx;
    battle.towerZoneMod = rollTowerZoneMod(nextF);
    battle.towerFloorRule = nextF >= 201 ? rollTowerFloorRule(nextF) : null;
    battle.towerZoneBarrierLeft = (battle.towerZoneMod && battle.towerZoneMod.id === "shieldZone") ? 1 : 0;
    const _wLensLv = Number((battle.towerAstralBoons && battle.towerAstralBoons.wisdomLens) || 0);
    if (_wLensLv >= 1) {
      battle.hintLeft = (battle.hintLeft || 0) + (1 + _wLensLv);
      battle.fiftyLeft = (battle.fiftyLeft || 0) + _wLensLv;
    }
    const newAllyCnt = (typeof getTowerAllyUnlockedCount === "function") ? getTowerAllyUnlockedCount(nextF) : 0;
    if (newAllyCnt >= 1 && newAllyCnt <= 4 && Array.isArray(battle.towerAllies) && battle.towerAllies[newAllyCnt - 1]) {
      const joined = battle.towerAllies[newAllyCnt - 1];
      if (typeof showBattleDrama === "function") showBattleDrama(`🐾 ${joined.name} 跑來加入應援小隊啦！（${newAllyCnt}/4 位）`, "", 2200);
    }
  }
  battle.towerDisplayFloor = nextF;
  const isGrandBossNext = isBossF && (nextF % 50 === 0);
  if (isGrandBossNext && !keepBossHp) {
    battle.tower50UsedSubjs = [];
    battle.tower50BarrierTriggered = false;
    battle.tower50Phase = 0;
    if ((battle.shields || 0) <= 1 && !battle.tower50MercyGiven) {
      battle.shields = Math.min(getBattleVitalMeta(battle).hardCap, (battle.shields || 0) + 1);
      battle.tower50MercyGiven = true;
      if (typeof showBattleDrama === "function") showBattleDrama("🛡️ 登頂勇氣應援！布丁狗補上 +1 護盾！", "", 1800);
    }
  }
  const nextQ = pickTowerQuestionForFloor(nextF, battle.towerSubj, battle.towerUsedSet, isGrandBossNext ? battle.tower50UsedSubjs : null);
  if (isGrandBossNext && nextQ && nextQ._subj) {
    if (!Array.isArray(battle.tower50UsedSubjs)) battle.tower50UsedSubjs = [];
    if (!battle.tower50UsedSubjs.includes(nextQ._subj)) battle.tower50UsedSubjs.push(nextQ._subj);
  }
  battle.questions.push(nextQ);
  battle.qIndex = battle.questions.length - 1;
  if (!keepBossHp) {
    const hp = getTowerFloorHp(nextF, battle.towerZoneMod, battle.towerEstAtk);
    battle.monsterMaxHp = hp;
    battle.monsterHp = hp;
    battle.towerBossQCount = 0;
    battle.towerBossQCap = isBossF ? (nextF === 50 ? 8 : (nextF > 50 ? (nextF % 50 === 0 ? 8 : (nextF % 10 === 0 ? 4 : 3)) : (nextF >= 25 ? 3 : 2))) : 1;
    battle.towerBossCharging = false;
    if (nextF > 50 && nextF % 10 === 0) {
      const rolledAffs = rollTowerBossAffixes(nextF);
      battle.towerBossAffixes = rolledAffs;
      battle.towerBossAffix = rolledAffs[0] || null;
    } else {
      battle.towerBossAffixes = [];
      battle.towerBossAffix = null;
    }
  }
  const _bossMeta = isBossF ? getTowerBossMeta(nextF) : null;
  const _inTheme = (typeof getTowerInnerTheme === "function") ? getTowerInnerTheme(nextF) : null;
  battle.stage.isBoss = isBossF;
  battle.stage.monsterName = isBossF ? _bossMeta.name : (_inTheme ? _inTheme.guardName : "星塵齒輪小守衛");
  battle.stage.monsterImg = isBossF ? _bossMeta.img : ASSETS.tower_guard;
  battle.stage.name = `${nextF > 50 ? "星穹裏塔" : "無限塔"}${isBossF ? ((nextF === 50 || nextF % 50 === 0) ? "（👑終極塔王）" : "（👑塔王）") : (battle.towerSubj !== "ALL" ? `（${battle.towerSubj}）` : "")}`;
  const _wcAdv = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") : s;
  document.getElementById("battle-stage-title").innerHTML = _wcAdv(battle.stage.name);
  document.getElementById("battle-monster-name").innerHTML = _wcAdv(battle.stage.monsterName);
  renderTowerBattleHeaderBadges(battle);
  setBattleMonsterImage(battle.stage.monsterImg);
  applyTowerBossScale(battle);
  renderBattleStatus();
  renderCurrentQuestion();
}

function openTowerBlessingModal(clearedFloor, opts = {}) {
  const isElevatorStart = !!(opts && opts.isElevatorStart);
  const autoBlessCount = Number((opts && opts.autoBlessCount) || 0);
  const actualClearedNow = Math.max(0, (battle.towerFloor || 1) - (battle.towerStartFloor || 1));
  const canCashOut = !isElevatorStart && (clearedFloor % 10 === 0) && clearedFloor !== TOWER_MAX_FLOOR && actualClearedNow >= 5;
  const pool = TOWER_POSITIVE_BLESSINGS.slice();
  if (!isElevatorStart && (battle.shields || 0) >= 2) {
    pool.push({ id: "gamble", icon: "🎲", title: "布丁狗豪賭", desc: "主動消耗 1 格防護（優先扣🛡️，無盾扣❤️），換取本輪星星 +60% ＋ 刪錯 +1！" });
  }
  const picks = shuffle(pool).slice(0, 3);
  const _isBountyNow = !!(battle.towerZoneMod && battle.towerZoneMod.id === "bossBounty");
  const _isGrandNow = (clearedFloor % 50 === 0);
  const _isMidNow = !_isGrandNow && clearedFloor >= 25;
  const bossStarReward = _isGrandNow ? (_isBountyNow ? 240 : 180) : (_isMidNow ? (_isBountyNow ? 90 : 45) : (_isBountyNow ? 60 : 30));
  const bossExpReward = _isGrandNow ? 200 : (_isMidNow ? 75 : 50);
  const modalTitle = isElevatorStart
    ? `🛗 星光電梯抵達第 ${clearedFloor} 層！挑選開局祝福`
    : `👑 第 ${clearedFloor} 層塔王擊破！選擇星光祝福`;
  const bannerHtml = isElevatorStart
    ? `<div class="p-2.5 rounded-2xl bg-indigo-50 border-2 border-indigo-200 text-xs font-black text-indigo-900">
        ✨ 電梯直達第 ${clearedFloor} 層！${autoBlessCount > 0 ? `已先幫你配好 ${autoBlessCount} 張隨機祝福（${battle.towerBlessings.join("・")}），` : ""}再親手挑 1 張喜歡的祝福開局吧！
      </div>`
    : `<div class="p-2.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-xs font-black text-amber-900">
        🎉 成功擊敗${_isGrandNow ? "終極星穹大鳳凰王" : "星穹鳳凰王"}！獲得塔王賞金 +${bossStarReward} ⭐、+${bossExpReward} 經驗！（目前 ❤️${getBattleVitalMeta(battle).hp}${getBattleVitalMeta(battle).shield > 0 ? ` 🛡️${getBattleVitalMeta(battle).shield}` : ""}）
      </div>`;

  showModal(modalTitle, (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="text-center space-y-3">
      ${bannerHtml}
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        ${picks.map(c => `
          <button data-bless-id="${c.id}" class="btn-pick-bless sanrio-btn p-3.5 rounded-2xl border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-pink-50 hover:from-purple-100 text-center space-y-1.5">
            <div class="flex justify-center text-3xl">${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml(c.icon, "w-11 h-11 inline-block object-contain") : c.icon}</div>
            <div class="text-lg sm:text-xl font-black text-purple-900 leading-tight">${c.title}</div>
            <div class="text-sm sm:text-base font-bold text-stone-700 leading-snug">${c.desc}</div>
          </button>
        `).join("")}
      </div>
      ${canCashOut ? (() => {
        const _coPrev = computeTowerRunRewardPreview(battle, "cashout");
        return `
        <div class="pt-2 mt-1 border-t-2 border-dashed border-[#E8C988]">
          <button id="btn-tower-cashout" class="sanrio-btn w-full py-3 px-3 rounded-2xl bg-gradient-to-r from-[#FFF3C4] via-[#FFE69A] to-[#FFF3C4] hover:from-[#FFECAA] hover:to-[#FFECAA] border-2 border-[#D9A234] text-[#5C3606] font-black text-xs sm:text-sm shadow-sm space-y-0.5">
            <div>🏆 見好就收！立刻安全帶走 +${_coPrev.stars} ⭐（含 +20⭐ 撤退獎）</div>
            <div class="text-[11px] font-bold text-[#7A4D10]">已完成第 ${clearedFloor} 層・全額保留 100% 星星與經驗</div>
          </button>
        </div>`;
      })() : ""}
    </div>
  `), false, { lockClose: true });

  document.querySelectorAll(".btn-pick-bless").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.win();
      const bid = btn.getAttribute("data-bless-id");
      const picked = picks.find(x => x.id === bid);
      applyTowerBlessingEffect(battle, bid);
      if (picked) battle.towerBlessings.push(`${picked.icon}${picked.title}`);
      closeModal(true);
      renderBattleStatus();
      if (isElevatorStart) return;
      // Check eyecare AFTER blessing card is picked so the player never loses a blessing
      if (battle.towerStartTs && (Date.now() - battle.towerStartTs) >= TOWER_EYECARE_MS) {
        pauseTowerRun("eyecare");
        return;
      }
      advanceTowerToNextFloor();
    });
  });

  const coBtn = document.getElementById("btn-tower-cashout");
  if (coBtn) {
    coBtn.addEventListener("click", () => {
      SFX.win();
      closeModal(true);
      finishTowerBattle("cashout");
    });
  }
}


// v6.50.54: 每 50 層「星穹祝福三選一」（最多 4 格，重複自動升級 Lv.1→Lv.2→Lv.3）
function openTowerAstralBoonModal(floorMark, opts = {}) {
  const isPortalStart = !!(opts && opts.isPortalStart);
  const autoAstralCount = Number((opts && opts.autoAstralCount) || 0);
  if (!battle.towerAstralBoons || typeof battle.towerAstralBoons !== "object") battle.towerAstralBoons = {};
  const ownedIds = Object.keys(battle.towerAstralBoons).filter(k => Number(battle.towerAstralBoons[k]) > 0);
  const isFullSlots = ownedIds.length >= TOWER_ASTRAL_MAX_SLOTS;

  // Build eligible pool: if 4 slots full, only show owned boons < Lv.3 so player upgrades cleanly!
  let pool = TOWER_ASTRAL_BOONS.filter(b => {
    const lv = Number(battle.towerAstralBoons[b.id] || 0);
    if (lv >= 3) return false;
    if (isFullSlots && lv <= 0) return false;
    return true;
  });
  if (pool.length === 0) {
    // All 4 boons maxed at Lv.3 -> fallback gracefully to standard blessing modal
    openTowerBlessingModal(floorMark, isPortalStart ? { isElevatorStart: true, autoBlessCount: 0 } : {});
    return;
  }
  const picks = shuffle(pool.slice()).slice(0, Math.min(3, pool.length));
  const actualClearedNow = Math.max(0, (battle.towerFloor || 1) - (battle.towerStartFloor || 1));
  const canCashOut = !isPortalStart && actualClearedNow >= 5;
  const _thNext = (typeof getTowerInnerTheme === "function") ? getTowerInnerTheme(floorMark + 1) : null;
  const titleTxt = isPortalStart
    ? `🚪 傳送門抵達第 ${floorMark} 層！挑選星穹祝福`
    : `🌌 突破第 ${floorMark} 層！星穹祝福三選一`;
  const bannerTxt = isPortalStart
    ? `✨ ${autoAstralCount > 0 ? `已先幫你帶上 ${autoAstralCount} 項星穹祝福，` : ""}挑選 1 項本趟專屬強化（最多 ${TOWER_ASTRAL_MAX_SLOTS} 格，重複可升級 Lv.3）！`
    : `🎉 成功擊敗星穹塔王！${_thNext ? `前方即將進入「${_thNext.label}」！` : ""}挑選 1 項星穹祝福強化（${ownedIds.length}/${TOWER_ASTRAL_MAX_SLOTS} 格，重複自動升級）：`;

  showModal(titleTxt, (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="text-center space-y-3">
      <div class="p-2.5 rounded-2xl bg-[#F4EEFD] border-2 border-[#C7A4E0] text-xs font-black text-[#4E2A70] leading-relaxed">${bannerTxt}</div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        ${picks.map(c => {
          const curLv = Number(battle.towerAstralBoons[c.id] || 0);
          const nextLv = Math.min(3, curLv + 1);
          const badgeTxt = curLv > 0 ? `升級 Lv.${curLv} → Lv.${nextLv}` : `全新 Lv.1`;
          const badgeCls = curLv > 0 ? "bg-[#FFF0C8] border-[#E5B05A] text-[#7A4A0A]" : "bg-[#D6F3E6] border-[#79C7A6] text-[#16543E]";
          return `
            <button type="button" data-astral-id="${c.id}" class="btn-pick-astral sanrio-btn p-3.5 rounded-2xl border-2 border-[#C7A4E0] bg-gradient-to-br from-[#FAF5FF] to-[#FFF2F8] hover:from-[#F2E8FF] text-center space-y-1.5 shadow-2xs">
              <div class="flex justify-center text-3xl">${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml(c.icon, "w-11 h-11 inline-block object-contain") : c.icon}</div>
              <div class="text-base sm:text-lg font-black text-[#4E2A70] leading-tight">${c.title}</div>
              <span class="inline-block px-2 py-0.5 rounded-full border text-[10.5px] font-black ${badgeCls}">${badgeTxt}</span>
              <div class="text-xs sm:text-sm font-bold text-stone-700 leading-snug">${c.descByLv[nextLv - 1]}</div>
            </button>`;
        }).join("")}
      </div>
      ${canCashOut ? (() => {
        const _coPrev = computeTowerRunRewardPreview(battle, "cashout");
        return `
        <div class="pt-2 mt-1 border-t-2 border-dashed border-[#E8C988]">
          <button id="btn-tower-astral-cashout" type="button" class="sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#FFF3C4] via-[#FFE69A] to-[#FFF3C4] border-2 border-[#D9A234] text-[#5C3606] font-black text-xs sm:text-sm shadow-sm">
            🏆 見好就收！安全帶走 +${_coPrev.stars} ⭐（含 +20⭐ 撤退獎）
          </button>
        </div>`;
      })() : ""}
    </div>
  `), false, { lockClose: true });

  document.querySelectorAll(".btn-pick-astral").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.win();
      const bid = btn.getAttribute("data-astral-id");
      const spec = TOWER_ASTRAL_BOONS.find(x => x.id === bid);
      const newLv = applyTowerAstralBoonUpgrade(battle, bid);
      if (spec) {
        battle.towerBlessings = (battle.towerBlessings || []).filter(t => !t.includes(spec.title));
        battle.towerBlessings.push(`${spec.icon}${spec.title}Lv.${newLv}`);
      }
      closeModal(true);
      renderTowerBattleHeaderBadges(battle);
      renderBattleStatus();
      if (isPortalStart) return;
      if (battle.towerStartTs && (Date.now() - battle.towerStartTs) >= TOWER_EYECARE_MS) {
        pauseTowerRun("eyecare");
        return;
      }
      advanceTowerToNextFloor();
    });
  });

  const coBtn = document.getElementById("btn-tower-astral-cashout");
  if (coBtn) {
    coBtn.addEventListener("click", () => {
      SFX.win();
      closeModal(true);
      finishTowerBattle("cashout");
    });
  }
}

function getTowerCollectionBonusPcts(subjFilter) {
  const tb = (typeof getTreasureBonuses === "function") ? getTreasureBonuses(subjFilter === "ALL" ? "" : subjFilter) : { starPct: 0, milestone: null };
  const cb = (typeof getCollectionBonuses === "function") ? getCollectionBonuses() : { starPct: 0, expPct: 0, cinnamonSpecialStarPct: 0 };
  const petB = (typeof getActivePetBonuses === "function") ? getActivePetBonuses() : { starPct: 0, expPct: 0 };
  const bondB = (typeof getBondInfo === "function") ? getBondInfo((state && state.bondExp) || 0) : { starPct: 0 };
  const starPct = (tb.starPct || 0) + (cb.starPct || 0) + (cb.cinnamonSpecialStarPct || 0) + (petB.starPct || 0) + (bondB.starPct || 0);
  const msExpPct = (tb.milestone && tb.milestone.expPct) ? tb.milestone.expPct : 0;
  const expPct = (cb.expPct || 0) + msExpPct + (petB.expPct || 0);
  return { starPct, expPct };
}

function computeTowerRunRewardPreview(b, reason = "progress") {
  if (!b || b.mode !== "tower") return { stars: 0, exp: 0, cap: TOWER_STAR_CAP, isPractice: false, isMax: false };
  const actualCleared = Math.max(0, (b.towerFloor || 1) - (b.towerStartFloor || 1));
  const isPractice = b.towerRewarded === false;
  const rawCap = (reason === "summit" || (b.towerFloor || 1) >= TOWER_MAX_FLOOR) ? TOWER_SUMMIT_STAR_CAP : TOWER_STAR_CAP;
  const cap = isPractice ? Math.round(rawCap * TOWER_PRACTICE_RATE) : rawCap;
  if (actualCleared <= 0 && !(b.towerBossStars > 0) && !(b.towerBonusStars > 0)) {
    return { stars: 0, exp: 0, cap, isPractice, isMax: false };
  }
  const col = getTowerCollectionBonusPcts(b.towerSubj || "ALL");
  // 方案 A：收藏加成僅套用在過層基礎星，塔王賞金維持定額，避免中途撞上限
  const floorMult = 1 + ((b.towerStarMultPct || 0) + col.starPct) / 100;
  const baseRun = Math.round(actualCleared * 6 * floorMult) + (b.towerBossStars || 0) + (b.towerBonusStars || 0);
  const cashoutBonus = (reason === "cashout" && actualCleared >= 5) ? 20 : 0;
  const riskAdjusted = (reason === "defeat" || reason === "retreat") ? Math.round(baseRun * 0.8) : (baseRun + cashoutBonus);
  const scaledStars = isPractice ? Math.round(riskAdjusted * TOWER_PRACTICE_RATE) : riskAdjusted;
  const cappedStars = Math.min(cap, scaledStars);
  const finalStars = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(cappedStars) : cappedStars;
  const rawExp = Math.round(actualCleared * 10 * (1 + col.expPct / 100)) + (b.towerBossExp || 0) + (b.towerBonusExp || 0);
  const finalExp = isPractice ? Math.round(rawExp * TOWER_PRACTICE_RATE) : rawExp;
  return { stars: finalStars, exp: finalExp, cap, isPractice, isMax: scaledStars >= cap && cap > 0 };
}

let _towerFinishGuard = false;
function finishTowerBattle(reason = "defeat") {
  if (!battle || battle.finished || battle._towerSettled || _towerFinishGuard) return;
  _towerFinishGuard = true;
  battle.finished = true;
  battle._towerSettled = true;
  if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
  clearBattleReadLock();

  const absCleared = Math.max(0, (battle.towerFloor || 1) - 1);
  const actualCleared = Math.max(0, (battle.towerFloor || 1) - (battle.towerStartFloor || 1));
  if (typeof recordSpecialPlayProgress === "function" && actualCleared >= 1) recordSpecialPlayProgress("tower", 0);
  SFX.win();
  if (typeof confetti === "function") confetti({ particleCount: reason === "summit" ? 110 : 60, spread: 70, origin: { y: 0.55 } });

  const isAllMode = battle.towerSubj === "ALL";
  const prevBestTower = state.bestTowerFloor || 0;
  let isNewRecord = false;
  let recordBonusStars = 0;
  let innerEggBonus = 0;
  if (isAllMode && absCleared > prevBestTower) {
    const newlyBroken = absCleared - prevBestTower;
    state.bestTowerFloor = absCleared;
    isNewRecord = true;
    recordBonusStars = newlyBroken * 15;
    if (absCleared > 50) {
      const oldTens = Math.floor(Math.max(50, prevBestTower) / 10);
      const newTens = Math.floor(absCleared / 10);
      if (newTens > oldTens) {
        innerEggBonus = (newTens - oldTens) * 2;
        if (typeof addPetEggProgress === "function") addPetEggProgress(innerEggBonus);
      }
    }
  }

  // 首次登層大寶箱（依絕對樓層 absCleared，不受單場上限限制）
  const twNow = ensureTowerWeekly();
  const newMilestones = [];
  let msStars = 0;
  let newInnerMs = [];
  let innerMsTitles = [];
  let innerMsEgg = 0;
  if (isAllMode) {
    TOWER_MILESTONES.forEach(m => {
      if (absCleared >= m.floor && !state.towerMilestonesClaimed.includes(m.floor)) {
        state.towerMilestonesClaimed.push(m.floor);
        newMilestones.push(m);
        msStars += m.stars;
      }
    });
    const rInFinish = claimTowerInnerMilestonesForFloor(absCleared);
    if (rInFinish.newly.length > 0) {
      newInnerMs = rInFinish.newly;
      msStars += rInFinish.stars;
      innerMsEgg = rInFinish.eggStep;
      innerMsTitles = rInFinish.titles;
      if (innerMsEgg > 0 && typeof addPetEggProgress === "function") addPetEggProgress(innerMsEgg);
    }
  }
  const newCenturyBadges = isAllMode ? claimTowerCenturyBadgesForFloor(absCleared) : [];

  // 本週累計爬塔里程碑（含練功場，以實際通過層數 actualCleared 計算）
  const newWeeklyMs = [];
  let wkMsStars = 0;
  let wkMsEgg = 0;
  if (actualCleared >= 1) {
    twNow.floorsCleared = (twNow.floorsCleared || 0) + actualCleared;
    TOWER_WEEKLY_MILESTONES.forEach(m => {
      if (twNow.floorsCleared >= m.floors && !twNow.weeklyMilestonesClaimed.includes(m.floors)) {
        twNow.weeklyMilestonesClaimed.push(m.floors);
        newWeeklyMs.push(m);
        wkMsStars += m.stars;
        wkMsEgg += m.eggStep;
      }
    });
    if (wkMsEgg > 0 && typeof addPetEggProgress === "function") addPetEggProgress(wkMsEgg);
  }

  let earnedStars = 0;
  let expAdded = 0;
  let ticketConsumed = false;
  let summitTitleUnlocked = false;
  if (absCleared >= TOWER_MAX_FLOOR && isAllMode) {
    if (!Array.isArray(state.ownedTitlePre)) state.ownedTitlePre = ["pre_1", "pre_2"];
    if (!state.ownedTitlePre.includes("pre_tower50")) {
      state.ownedTitlePre.push("pre_tower50");
      summitTitleUnlocked = true;
      pushMailboxItem({
        id: "tower_summit_50_honor",
        category: "tower",
        sender: "🍮 布丁狗",
        title: "👑 50 層星光塔登頂榮譽賀信",
        body: "太厲害了！你成功登上星光無限塔第 50 層，這封紀念信布丁狗先幫你釘上星星永久珍藏囉！",
        rewards: { stars: 50, exp: 0, eggStep: 1 },
        pinned: true
      });
    }
  }

  // 扣票與星星／EXP 嚴格以實際通過層數 actualCleared 計算，杜絕電梯套利（v6.47.1 方案 A + 練功 20% 微量獎勵）
  const _twPreview = computeTowerRunRewardPreview(battle, reason);
  if (battle.towerRewarded && actualCleared >= 1 && (twNow.runs || 0) < TOWER_WEEKLY_TICKETS) {
    twNow.runs = (twNow.runs || 0) + 1;
    ticketConsumed = true;
    earnedStars = _twPreview.stars;
    const expRes = grantExp(_twPreview.exp);
    expAdded = expRes.added;
  } else if (!battle.towerRewarded && actualCleared >= 1) {
    earnedStars = _twPreview.stars;
    const expRes = grantExp(_twPreview.exp);
    expAdded = expRes.added;
  }
  // v6.47.1 無限塔實爬滿 5 層或擊敗任一塔王，同步計入每日委託「過關任意場」進度
  if ((actualCleared >= 5 || (battle.towerBossStars || 0) > 0) && typeof ensureDailyQuestState === "function") {
    const _dqT = ensureDailyQuestState();
    _dqT.stageClears = (_dqT.stageClears || 0) + 1;
  }

  setTowerSavedRun(null);
  state.stars = (Number(state.stars) || 0) + earnedStars + msStars + wkMsStars + recordBonusStars;
  syncAchievements();
  saveState();
  _towerFinishGuard = false;
  renderHUD();
  renderMap();

  const headerMap = {
    summit: "👑 50 層榮譽登頂通關！",
    eyecare: "🌿 15 分鐘護眼溫柔結算",
    cashout: "🏆 見好就收！滿載而歸",
    retreat: "🎒 提前撤退！平安收工",
    defeat: "🗼 星光無限塔冒險結算"
  };
  const subMsgMap = {
    summit: "太神啦！你征服了整座星光無限塔第 50 層終極鳳凰王！",
    eyecare: "你已經連續專心爬塔滿 15 分鐘囉！布丁狗請你先看遠方休息 3 分鐘，所有戰利品全數帶走！",
    cashout: "聰明的見好就收！全額帶走 100% 獎勵再加碼 +20 ⭐ 安全撤退獎！",
    retreat: "平安提前撤退！帶走 80% 星星與 100% 經驗，下次想領滿額＋20⭐ 記得在每 10 層點「見好就收」喔！",
    defeat: "生命歸零戰敗（溫柔保留 80% 星星與 100% 經驗），下次善用見好就收或選 💖 愛心補給吧！"
  };

  const elevSummary = (battle.towerStartFloor || 1) > 1 ? `（由 ${battle.towerStartFloor}F 出發・實爬 ${actualCleared} 層）` : "";

  const _twBadge = reason === "summit" ? ASSETS.badgePerfect : (reason === "eyecare" ? ASSETS.iconModalLeaf : ASSETS.iconModalTower);
  showModal(headerMap[reason] || headerMap.defeat, (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="text-center space-y-3 py-1">
      ${typeof renderVictoryStageBannerHtml === "function" ? renderVictoryStageBannerHtml({ badgeImg: _twBadge }) : `<img src="${_twBadge}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />`}
      <div class="text-base font-black text-indigo-900">本次抵達：第 ${absCleared} 層${isNewRecord ? " ✨破紀錄！" : ""}</div>
      ${reason === "summit" ? `<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-xs font-black text-amber-900 leading-relaxed">👑 終極鳳凰王登頂加碼：孵蛋進度 +3${battle.tower50DropLabel ? `・星穹羽毛禮 ${battle.tower50DropLabel}` : ""}！</div>` : ""}
      ${recordBonusStars > 0 ? `<div class="p-2 rounded-xl bg-amber-50 border-2 border-amber-300 text-xs font-black text-amber-900">🚀 刷新個人最高紀錄（突破至第 ${absCleared} 層）！破紀錄獨立加碼 +${recordBonusStars} ⭐${innerEggBonus > 0 ? ` ＋ 🥚+${innerEggBonus}` : ""}</div>` : ""}
      ${(battle.towerChallengeBonusStars || 0) > 0 ? `<div class="p-2 rounded-xl bg-purple-50 border border-purple-200 text-xs font-black text-purple-900">✨ 強敵挑戰加碼（${battle.towerChallengeTierLabel || "高階星穹王"}）：+${battle.towerChallengeBonusStars} ⭐！</div>` : ""}
      ${elevSummary ? `<div class="text-[11px] font-bold text-indigo-600">${elevSummary}</div>` : ""}
      <p class="text-xs font-bold text-stone-600 leading-relaxed">${subMsgMap[reason] || ""}</p>
      <div class="grid grid-cols-2 gap-2 text-xs font-black">
        <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-stone-500">本輪獲得星星</div><div class="text-base text-amber-600">+${earnedStars + msStars + wkMsStars + recordBonusStars} ⭐</div></div>
        <div class="p-2.5 rounded-2xl bg-pink-50 border border-pink-200"><div class="text-stone-500">本輪獲得經驗</div><div class="text-base text-pink-600">+${expAdded} 經驗</div></div>
      </div>
      ${!battle.towerRewarded ? `<div class="p-2 rounded-xl bg-stone-100 text-[11px] font-bold text-stone-600">🌱 練功模式（本週 ${TOWER_WEEKLY_TICKETS} 張有獎門票已用完）：本輪獲得 20% 練習獎勵（上限 ${Math.round((reason === "summit" ? TOWER_SUMMIT_STAR_CAP : TOWER_STAR_CAP) * TOWER_PRACTICE_RATE)}⭐），並照常累計本週過層！</div>` : (actualCleared === 0 ? `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">🎫 本場尚未突破樓層，門票沒有扣除，放心再挑戰一次吧！</div>` : (ticketConsumed ? `<div class="text-[11px] font-bold text-stone-500">🎫 已消耗 1 張本週有獎門票（剩餘 ${Math.max(0, TOWER_WEEKLY_TICKETS - (twNow.runs || 0))} / ${TOWER_WEEKLY_TICKETS} 張）</div>` : ""))}
      ${newWeeklyMs.length ? `<div class="p-2 rounded-xl bg-sky-50 border border-sky-300 text-xs font-black text-sky-900">📈 達成本週累計里程碑：${newWeeklyMs.map(m => `${m.icon}${m.floors}層(+${m.stars}⭐・🥚+${m.eggStep})`).join("、")}！</div>` : ""}
      ${summitTitleUnlocked ? `<div class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-100 to-pink-100 border-2 border-amber-400 text-xs font-black text-amber-950">👑 首次登頂 50 層榮耀！解鎖稱號「🗼 登頂星塔的」並寄出紀念賀信至小信箱！</div>` : ""}
      ${newMilestones.length ? `<div class="p-2.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-xs font-black text-emerald-800">🎁 領取首次登層大寶箱：${newMilestones.map(m => `${m.icon}${m.floor}層(+${m.stars}⭐)`).join("、")}！</div>` : ""}
      ${newInnerMs.length ? `<div class="p-2.5 rounded-2xl bg-gradient-to-r from-[#F3ECFC] via-[#FFF4DF] to-[#FCE4EC] border-2 border-[#C7A4E0] text-xs font-black text-[#4E2A70] space-y-1"><div>🌌 達成星穹裏塔榮耀里程碑：${newInnerMs.map(m => `${m.icon}${m.floor}層(+${m.stars}⭐・🥚+${m.eggStep})`).join("、")}！</div>${innerMsTitles.length ? `<div class="text-[#7A2044]">👑 解鎖限定稱號字卡：${innerMsTitles.join("、")}！</div>` : ""}</div>` : ""}
      ${newCenturyBadges.length ? `<div class="p-2.5 rounded-2xl bg-gradient-to-r from-[#ECF8FF] via-[#F4EEFD] to-[#FFF6DA] border-2 border-[#9ECAEB] text-xs font-black text-[#1A5478]">🌌 解鎖動態百層榮譽勳章：${newCenturyBadges.map(cf => `「${cf}F 星穹征服者」`).join("、")}！</div>` : ""}
      ${battle.towerBlessings.length ? `<div class="space-y-1"><div class="text-[11px] font-black text-purple-800">🃏 本輪祝福</div><div class="flex flex-wrap items-center justify-center gap-1.5">${battle.towerBlessings.map(b => `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F3ECFC] border border-[#D8C6F2] text-[11px] font-bold text-[#553482]">${b}</span>`).join("")}</div></div>` : ""}
      <div class="grid grid-cols-2 gap-2 pt-1">
        <button id="btn-tw-again" class="sanrio-btn py-2.5 rounded-2xl bg-[#E6E3FA] hover:bg-[#D8D3F7] border-2 border-[#ABA3DF] text-[#3B3078] font-black text-sm">🗼 再挑戰一次</button>
        <button id="btn-tw-map" class="sanrio-btn py-2.5 rounded-2xl bg-[#F5F2EE] hover:bg-[#EAE5DF] border-2 border-[#DCD5CC] text-stone-700 font-black text-sm">🗺️ 返回地圖</button>
      </div>
    </div>
  `), false, { lockClose: true, hideFontBtn: true });
  document.getElementById("btn-tw-again").addEventListener("click", () => { SFX.click(); closeModal(true); startTowerMode(); });
  document.getElementById("btn-tw-map").addEventListener("click", () => { SFX.click(); closeModal(true); backToMap(); });
}


// ====== v6.22.0: 🏆 個人三層「星光展示櫃」（拍立得回憶牆 + 6 冊圖書館徽章 + 冒險榮譽獎盃） ======
function getShowcaseHeroImg(heroId, skinKey) {
  const sk = skinKey || "default";
  if (typeof getHeroSkinImg === "function") {
    const src = getHeroSkinImg(heroId, sk);
    if (src) return src;
  }
  if (sk !== "default") {
    const k = `skin_${sk}_${heroId}`;
    if (ASSETS[k]) return ASSETS[k];
  }
  return heroId === "pochacco" ? ASSETS.pochacco : (heroId === "cinnamon" ? ASSETS.cinnamon : ASSETS.purin);
}

function getShowcaseBgObj(bgId) {
  if (typeof SECRET_BASE_DEFS !== "undefined" && Array.isArray(SECRET_BASE_DEFS)) {
    const sbDef = SECRET_BASE_DEFS.find(b => b.id === bgId);
    if (sbDef) return { id: sbDef.id, name: sbDef.defaultName, img: sbDef.img };
  }
  const list = (typeof COTTAGE_THEMES !== "undefined" && Array.isArray(COTTAGE_THEMES))
    ? COTTAGE_THEMES
    : ((typeof COTTAGE_BG_THEMES !== "undefined" && Array.isArray(COTTAGE_BG_THEMES)) ? COTTAGE_BG_THEMES : []);
  return list.find(b => b.id === bgId) || list[0] || { id: "bg_default", name: "布丁休息區", img: ASSETS.cottageBg || "./assets/cottage_bg.webp" };
}

function drawPolaroidWeatherParticles(ctx, activeW, PAD, imgW, imgH) {
  if (!activeW || activeW === "none") return;
  const pts = [
    [0.08, 0.12, 1.0], [0.18, 0.25, 0.8], [0.28, 0.10, 0.9], [0.42, 0.14, 0.75],
    [0.56, 0.11, 0.95], [0.70, 0.16, 0.85], [0.84, 0.12, 1.05], [0.92, 0.24, 0.8],
    [0.10, 0.42, 0.85], [0.90, 0.40, 0.9], [0.07, 0.68, 0.75], [0.93, 0.65, 0.85],
    [0.22, 0.34, 0.65], [0.78, 0.31, 0.75], [0.35, 0.24, 0.7], [0.64, 0.26, 0.7],
    [0.14, 0.82, 0.7], [0.86, 0.84, 0.75]
  ];
  pts.forEach(([rx, ry, sc], idx) => {
    const px = PAD + rx * imgW;
    const py = PAD + ry * imgH;
    ctx.save();
    ctx.translate(px, py);
    if (activeW === "sakura") {
      ctx.rotate((idx * 47) * Math.PI / 180);
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = idx % 2 === 0 ? "#fbcfe8" : "#fda4af";
      ctx.beginPath();
      ctx.ellipse(0, 0, 12 * sc, 7 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (activeW === "firefly") {
      const r = 16 * sc;
      const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, r);
      grad.addColorStop(0, "rgba(254,249,195,0.95)");
      grad.addColorStop(0.45, "rgba(253,224,71,0.45)");
      grad.addColorStop(1, "rgba(253,224,71,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (activeW === "snow") {
      const r = (idx % 2 === 0 ? 8 : 5) * sc;
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (activeW === "bubble") {
      const r = 13 * sc;
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = "rgba(255,255,255,0.88)";
      ctx.fillStyle = idx % 2 === 0 ? "rgba(186,230,253,0.32)" : "rgba(245,208,254,0.32)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  });
}

function renderPolaroidFromRecipe(recipe) {
  return new Promise((resolve) => {
    const loadImg = (url) => new Promise((res) => {
      if (!url) { res(null); return; }
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = url;
    });
    const bgObj = getShowcaseBgObj(recipe.bgId);
    const savedLayers = Array.isArray(recipe.layers) && recipe.layers.length ? recipe.layers : null;
    const heroes = Array.isArray(recipe.heroes) ? recipe.heroes : [];
    const petIds = Array.isArray(recipe.pets) ? recipe.pets : [];
    const petDefs = (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) ? MINI_PETS : [];
    Promise.all([
      loadImg(bgObj.img),
      savedLayers ? Promise.all(savedLayers.map(ly => loadImg(ly[0]))) : Promise.resolve([]),
      savedLayers ? Promise.resolve([]) : Promise.all(heroes.map(h => loadImg(getShowcaseHeroImg(h.id, h.skin || recipe.skin)))),
      savedLayers ? Promise.resolve([]) : Promise.all(petIds.map(pid => {
        const pd = petDefs.find(p => p.id === pid);
        return loadImg(pd && pd.img ? pd.img : "");
      }))
    ]).then(async ([bgImg, layerImgs, heroImgs, petImgs]) => {
      const W = 1080, PAD = 32, CAP_H = 84;
      const is11 = recipe.aspect === "1:1";
      const is43 = !is11 && (recipe.aspect === "4:3" || String(recipe.bgId || "").startsWith("base_"));
      const imgW = W - PAD * 2, imgH = is11 ? imgW : (is43 ? Math.round(imgW * 3 / 4) : Math.round(imgW * 2 / 3));
      const H = PAD + imgH + CAP_H;
      const cvs = document.createElement("canvas");
      cvs.width = W; cvs.height = H;
      const ctx = cvs.getContext("2d");

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#fbcfe8";
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, W - 6, H - 6);

      const r = 24, sx = PAD, sy = PAD;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sx + r, sy);
      ctx.lineTo(sx + imgW - r, sy);
      ctx.quadraticCurveTo(sx + imgW, sy, sx + imgW, sy + r);
      ctx.lineTo(sx + imgW, sy + imgH - r);
      ctx.quadraticCurveTo(sx + imgW, sy + imgH, sx + imgW - r, sy + imgH);
      ctx.lineTo(sx + r, sy + imgH);
      ctx.quadraticCurveTo(sx, sy + imgH, sx, sy + imgH - r);
      ctx.lineTo(sx, sy + r);
      ctx.quadraticCurveTo(sx, sy, sx + r, sy);
      ctx.closePath();
      ctx.clip();

      if (bgImg && bgImg.naturalWidth > 0) {
        const bw = bgImg.naturalWidth, bh = bgImg.naturalHeight;
        const sc = Math.max(imgW / bw, imgH / bh);
        const dw = bw * sc, dh = bh * sc;
        const posX = (bgObj.id === "bg_camping") ? 0.22 : 0.5;
        ctx.drawImage(bgImg, sx - (dw - imgW) * posX, sy - (dh - imgH), dw, dh);
      } else {
        ctx.fillStyle = "#fffbeb";
        ctx.fillRect(sx, sy, imgW, imgH);
      }

      if (savedLayers && layerImgs.length) {
        savedLayers.forEach((ly, i) => {
          const im = layerImgs[i];
          if (!im || !im.naturalWidth) return;
          const dx = sx + ly[1] * imgW;
          const dy = sy + ly[2] * imgH;
          const dw = ly[3] * imgW;
          const dh = ly[4] * imgH;
          const flipped = !!ly[5];
          const isWallFrame = !!ly[6];
          ctx.save();
          if (isWallFrame) {
            drawCottageWallArtOnCanvas(ctx, im, dx, dy, dw, dh);
          } else if (flipped) {
            ctx.translate(dx + dw / 2, dy + dh / 2);
            ctx.scale(-1, 1);
            ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh);
          } else {
            ctx.drawImage(im, dx, dy, dw, dh);
          }
          ctx.restore();
        });
      } else {
        // Fallback for older recipes without captured layers
        const heroEntries = heroes.map((h, i) => ({ h, im: heroImgs[i] })).filter(x => x.im);
        heroEntries.sort((a, b) => (b.h.bottom || 12) - (a.h.bottom || 12));
        heroEntries.forEach(({ h, im }) => {
          const wPct = (typeof getCottageHeroWidthPct === "function") ? getCottageHeroWidthPct(h.id) : 21;
          const boxW = imgW * (wPct / 100);
          const boxH = boxW;
          const ratio = Math.min(boxW / im.naturalWidth, boxH / im.naturalHeight);
          const dw = im.naturalWidth * ratio, dh = im.naturalHeight * ratio;
          const cx = sx + imgW * ((h.left || 35) / 100) + boxW / 2;
          const by = sy + imgH * (1 - (h.bottom || 12) / 100);
          ctx.save();
          if (h.face === -1) {
            ctx.translate(cx, by - dh / 2);
            ctx.scale(-1, 1);
            ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh);
          } else {
            ctx.drawImage(im, cx - dw / 2, by - dh, dw, dh);
          }
          ctx.restore();
        });

        const petSpots = [[18, 8], [76, 8], [48, 6]];
        petImgs.forEach((im, idx) => {
          if (!im) return;
          const [lp, bp] = petSpots[idx % petSpots.length];
          const box = imgW * 0.125;
          const ratio = Math.min(box / im.naturalWidth, box / im.naturalHeight);
          const dw = im.naturalWidth * ratio, dh = im.naturalHeight * ratio;
          const cx = sx + imgW * (lp / 100);
          const by = sy + imgH * (1 - bp / 100);
          ctx.drawImage(im, cx - dw / 2, by - dh, dw, dh);
        });
      }

      drawPolaroidWeatherParticles(ctx, recipe.weather, PAD, imgW, imgH);
      ctx.restore();

      await drawPolaroidCaptionLeftAsync(ctx, recipe.capLeft || (bgObj.name || "冒險小屋"), PAD + 8, PAD + imgH + CAP_H / 2 + 2, W - PAD * 2 - 210, 26);
      ctx.font = "900 26px 'Noto Sans TC', 'PingFang TC', sans-serif";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ec4899";
      ctx.textAlign = "right";
      ctx.fillText(recipe.capRight || "", W - PAD - 8, PAD + imgH + CAP_H / 2 + 2);

      resolve(cvs.toDataURL("image/png"));
    });
  });
}

function openShowcasePhotoLightbox(idx) {
  const photos = Array.isArray(state.showcasePhotos) ? state.showcasePhotos : [];
  const recipe = photos[idx];
  if (!recipe) { openShowcaseCabinetModal(); return; }

  showModal(`📷 回憶拍立得 #${idx + 1}`, `
    <div class="space-y-3 text-center">
      <div id="sc-photo-stage" class="w-full ${recipe.aspect === "1:1" ? "aspect-square" : "aspect-[3/2.25]"} rounded-2xl border-2 border-pink-200 bg-pink-50/60 flex items-center justify-center text-xs font-black text-pink-700">✨ 正在沖洗高畫質拍立得…</div>
      <div class="grid grid-cols-2 gap-2">
        <a id="btn-sc-photo-dl" href="#" download="sanrio_showcase_${idx + 1}.png" class="sanrio-btn py-2 px-3 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#FAD4DC] text-[#7A1F42] text-xs font-black shadow text-center opacity-50 pointer-events-none border border-[#E49BB2]">💾 下載照片</a>
        <button id="btn-sc-photo-del" type="button" class="sanrio-btn py-2 px-3 rounded-2xl bg-stone-100 hover:bg-rose-50 border border-stone-200 text-stone-600 text-xs font-black">🗑️ 移出展示櫃</button>
      </div>
      <div class="text-[11px] font-bold text-stone-500">💡 iPhone 也可以直接長按上方照片存到相簿喔！</div>
    </div>
  `, false, { closeLabel: "← 回展示櫃", onClose: () => openShowcaseCabinetModal() });

  renderPolaroidFromRecipe(recipe).then((dataUrl) => {
    const stg = document.getElementById("sc-photo-stage");
    if (stg) {
      stg.className = "w-full";
      stg.innerHTML = `<img src="${dataUrl}" alt="${escapeHtmlSafe(recipe.capLeft || "拍立得")}" class="w-full rounded-2xl border-2 border-pink-200 shadow-md" />`;
    }
    const dl = document.getElementById("btn-sc-photo-dl");
    if (dl) {
      dl.href = dataUrl;
      dl.classList.remove("opacity-50", "pointer-events-none");
    }
  });

  const delBtn = document.getElementById("btn-sc-photo-del");
  if (delBtn) {
    let armed = false;
    delBtn.onclick = () => {
      SFX.click();
      if (!armed) {
        armed = true;
        delBtn.textContent = "再點一次確認移除";
        delBtn.className = "sanrio-btn py-2 px-3 rounded-2xl bg-[#FDE2E6] text-[#8E2D3D] text-xs font-black shadow border border-[#EA9AA8]";
        return;
      }
      state.showcasePhotos.splice(idx, 1);
      saveState();
      openShowcaseCabinetModal();
    };
  }
}

function openShowcaseCabinetModal() {
  if (!Array.isArray(state.showcasePhotos)) state.showcasePhotos = [];
  const photos = state.showcasePhotos;

  // Accurate 6-volume library passport counts (synced with Starlight Library bookshelf)
  const fPass = (typeof ensureTwFoodPassport === "function") ? ensureTwFoodPassport() : (state.twFoodPassport || {});
  const cPass = (typeof ensureCostumePassport === "function") ? ensureCostumePassport() : (state.costumePassport || {});
  const pPass = (typeof ensurePlantPassport === "function") ? ensurePlantPassport() : (state.plantPassport || {});
  const aPass = (typeof ensureAnimalPassport === "function") ? ensureAnimalPassport() : (state.animalPassport || {});
  const sPass = (typeof ensureSkyPassport === "function") ? ensureSkyPassport() : (state.skyPassport || {});
  const lPass = (typeof ensureLandmarksPassport === "function") ? ensureLandmarksPassport() : (state.landmarksPassport || {});
  const len = (arr) => Array.isArray(arr) ? arr.length : 0;

  const volBadges = [
    { vol: 1, miniImg: "./assets/images/shelf_mini_v1.webp?v=6.27.2", name: "台灣在地美食", seen: len(fPass.eaten), total: 42 },
    { vol: 2, miniImg: "./assets/images/shelf_mini_v2.webp?v=6.27.2", name: "傳統文化服飾", seen: len(cPass.worn), total: 30 },
    { vol: 3, miniImg: "./assets/images/shelf_mini_v3.webp?v=6.27.2", name: "四季花草植物", seen: len(pPass.seen), total: 30 },
    { vol: 4, miniImg: "./assets/images/shelf_mini_v4.webp?v=6.27.2", name: "台灣野生動物", seen: len(aPass.seen), total: 30 },
    { vol: 5, miniImg: "./assets/images/shelf_mini_v5.webp?v=6.27.2", name: "星空宇宙氣象", seen: len(sPass.seen), total: 30 },
    { vol: 6, miniImg: "./assets/images/shelf_mini_v6.webp?v=6.27.2", name: "台灣地標交通", seen: len(lPass.seen), total: 30 }
  ];
  const litBadgeCnt = volBadges.filter(b => b.seen > 0).length;

  // Tier 3 collectibles
  const petLevels = (state.ownedMiniPets && typeof state.ownedMiniPets === "object") ? state.ownedMiniPets : {};
  const petDefs = (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) ? MINI_PETS : [];
  const maxPets = petDefs.filter(p => Number(petLevels[p.id] || 0) >= 5);
  const maxPetCnt = maxPets.length;
  const teaCnt = Array.isArray(state.afternoonTeaCollected) ? state.afternoonTeaCollected.length : 0;
  const teaTierLbl = teaCnt >= 12 ? "✨ 星光茶會" : (teaCnt >= 6 ? "🎀 午茶雅座" : (teaCnt >= 1 ? "🍮 初芽茶席" : "未收藏"));
  const towerBest = Number(state.bestTowerFloor || state.towerBestFloor || (state.towerStats && state.towerStats.bestFloor) || 0);
  const totalMainStars = (typeof getTotalEffectiveStars === "function")
    ? getTotalEffectiveStars()
    : Object.values(state.stageBestStars || {}).reduce((a, b) => a + (Number(b) || 0), 0);

  const tilts = ["-2.2deg", "1.6deg", "-1.4deg", "2.0deg", "-1.7deg", "2.1deg"];
  const photoW = photos.length <= 3 ? "w-[29%]" : "w-[26%]";

  const topBayPhotosHtml = photos.length > 0
    ? photos.map((p, i) => {
        const tilt = tilts[i % tilts.length];
        const bgObj = getShowcaseBgObj(p.bgId);
        const leadH = (p.heroes && p.heroes[0]) || { id: "purin", skin: p.skin || "default" };
        const leadImg = getShowcaseHeroImg(leadH.id, leadH.skin || p.skin || "default");
        return `
          <button type="button" data-sc-photo-idx="${i}" class="btn-sc-photo-slot shrink-0 ${photoW} rounded-md bg-[#FFFDF9] border border-[#DFC19A] shadow-md p-1 pb-1.5 flex flex-col items-center hover:scale-105 transition-transform" style="transform:rotate(${tilt});">
            <div class="relative w-full aspect-[4/3] rounded-xs overflow-hidden bg-amber-50">
              <img src="${escapeHtmlSafe(bgObj.img)}" alt="" class="absolute inset-0 w-full h-full object-cover object-bottom" />
              <img src="${escapeHtmlSafe(leadImg)}" alt="" class="absolute bottom-0 left-1/2 -translate-x-1/2 h-[74%] object-contain drop-shadow" />
            </div>
            <div class="text-[8.5px] sm:text-[9.5px] font-black text-pink-800 truncate w-full text-center leading-tight mt-0.5">${escapeHtmlSafe(p.roomName || "小屋")}</div>
          </button>`;
      }).join("") + (photos.length < 6 ? `
        <div class="shrink-0 w-[24%] aspect-[4/4.3] rounded-md border border-dashed flex flex-col items-center justify-center text-center p-1" style="transform:rotate(1.4deg); border-color:rgba(211,179,140,0.75); background:rgba(255,253,247,0.5);">
          <span class="opacity-60">${(typeof renderStickerIconHtml === "function") ? renderStickerIconHtml("📷", "w-4 h-4 inline-block object-contain") : "📷"}</span>
          <span class="text-[8px] font-bold text-amber-900/55 leading-tight mt-0.5">新增回憶</span>
        </div>` : "")
    : `<div class="w-full flex items-center justify-center">
         <div class="px-3.5 py-1.5 rounded-full border border-[#DFC19A] text-[11px] font-bold text-amber-900/85 shadow-2xs" style="background:rgba(255,253,247,0.88);">
           📷 在小屋拍下拍立得，就能掛上星光層板喔
         </div>
       </div>`;

  const midBayMinisHtml = volBadges.map((b, bIdx) => {
    const ratio = b.total > 0 ? b.seen / b.total : 0;
    const isLit = b.seen > 0;
    const isMaster = ratio >= 1;
    return `
      <button type="button" data-sc-inspect="vol_${bIdx}" class="btn-sc-inspect relative flex flex-col items-center justify-end h-full px-0 active:scale-95 transition-transform" title="${escapeHtmlSafe(b.name)} ${b.seen}/${b.total}">
        <div class="relative inline-flex items-end justify-center w-[112%] h-[92%]">
          ${isMaster ? `<img src="./assets/images/icons/icon_mono_crown.webp" alt="100% 滿冊" class="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-4 h-4 sm:w-5 sm:h-5 object-contain drop-shadow-sm pointer-events-none" />` : ""}
          <img src="${escapeHtmlSafe(b.miniImg)}" alt="${escapeHtmlSafe(b.name)}" class="w-full h-full object-contain object-bottom transition-all ${isLit ? "drop-shadow-[0_2px_3px_rgba(92,58,28,0.32)]" : "opacity-40 grayscale-[0.75]"}" />
        </div>
      </button>`;
  }).join("");

  const collectibleCount = (maxPetCnt > 0 ? 1 : 0) + (teaCnt > 0 ? 1 : 0) + ((towerBest > 0 || totalMainStars > 0) ? 1 : 0);

  const inspectMap = {};
  volBadges.forEach((b, bIdx) => {
    const pct = b.total > 0 ? Math.min(100, Math.round((b.seen / b.total) * 100)) : 0;
    const rankTxt = pct >= 100 ? "👑 滿冊星光收藏" : (pct >= 70 ? "🥇 黃金收藏" : (pct >= 30 ? "🥈 白銀收藏" : (b.seen > 0 ? "🥉 初芽點亮" : "尚未翻開此冊")));
    inspectMap[`vol_${bIdx}`] = {
      iconImg: b.miniImg,
      title: `第 ${b.vol} 冊・${b.name}`,
      sub: `${rankTxt}（已收集 ${b.seen} / ${b.total}）`,
      pct,
      barCls: pct >= 100 ? "from-amber-400 to-pink-400" : "from-amber-300 to-[#FCE0A8]"
    };
  });
  const activeShowcasePet = maxPets.find(p => p.id === state.showcasePetId) || maxPets[0] || null;
  const topPetName = activeShowcasePet
    ? ((typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(activeShowcasePet) : activeShowcasePet.name)
    : "";
  inspectMap.pet = {
    title: "👑 滿等萌寵小夥伴",
    sub: maxPetCnt > 0 ? `展示中：${topPetName}（共 ${maxPetCnt} 隻達 5 級滿等${maxPetCnt > 1 ? "・點下方按鈕可輪流更換展示！" : ""}）` : "目前 0 隻（把萌寵照顧到 5 級就會登上展示櫃喔！）",
    pct: Math.min(100, Math.round((maxPetCnt / 6) * 100)),
    barCls: "from-pink-400 to-rose-400",
    canCyclePet: maxPetCnt > 1
  };
  inspectMap.tea = {
    title: `🫖 下午茶收藏・${teaTierLbl}`,
    sub: `已收集 ${teaCnt} / 18 款三麗鷗精緻茶點`,
    pct: Math.round((teaCnt / 18) * 100),
    barCls: "from-amber-300 to-orange-400"
  };
  inspectMap.trophy = {
    title: "🏆 星光榮譽獎盃",
    sub: `星光高塔最高紀錄第 ${towerBest} 層 · 冒險累積 ${totalMainStars} ⭐`,
    pct: Math.min(100, towerBest > 0 ? Math.max(20, Math.min(100, towerBest * 10)) : (totalMainStars > 0 ? 30 : 0)),
    barCls: "from-yellow-400 to-[#FCE0A8]"
  };

  // v6.50.11: Tab 2 Special Challenge Glory Cabinet data
  const monoClears = Number(state.monopolyClears || 0);
  const mathBest = Number(state.bestMathScore || 0);
  const tfBest = Number(state.bestTfScore || 0);
  const coopCnt = Number(state.coopPlays || 0);
  const matchCnt = Number(state.matchClears || 0);
  const spellCnt = Number(state.spellClears || 0);
  const towerAura = towerBest >= 200 ? "drop-shadow-[0_0_10px_rgba(56,189,248,0.85)]"
    : (towerBest >= 150 ? "drop-shadow-[0_0_10px_rgba(244,63,94,0.75)]"
    : (towerBest >= 100 ? "drop-shadow-[0_0_10px_rgba(168,85,247,0.75)]"
    : (towerBest >= 50 ? "drop-shadow-[0_0_8px_rgba(245,158,11,0.75)]" : "")));
  const spItems = [
    { key: "sp_mono",  name: "環台大富翁", short: "大富翁", img: "./assets/images/icons/icon_mode_monopoly.webp",  val: monoClears, unit: "次", target: 5,  desc: monoClears > 0 ? `已完成環台大富翁 ${monoClears} 次！` : "還沒完成過環台大富翁，快去擲骰子吧！" },
    { key: "sp_math",  name: "心算大鍵盤", short: "心算",   img: "./assets/images/icons/icon_mode_math.webp",      val: mathBest,   unit: "分", target: 30, desc: mathBest > 0 ? `60 秒心算最高紀錄 ${mathBest} 分！` : "還沒挑戰過心算大鍵盤喔！" },
    { key: "sp_tf",    name: "是非快打",   short: "是非",   img: "./assets/images/icons/icon_mode_blitz.webp",     val: tfBest,     unit: "分", target: 30, desc: tfBest > 0 ? `60 秒是非快打最高紀錄 ${tfBest} 分！` : "還沒挑戰過是非快打喔！" },
    { key: "sp_coop",  name: "雙人＆連線", short: "連線",   img: "./assets/images/icons/icon_mode_online.webp",    val: coopCnt,    unit: "場", target: 10, desc: coopCnt > 0 ? `同機雙人與連線對戰累計 ${coopCnt} 場！` : "快找家人或朋友一起玩雙人／連線對戰吧！" },
    { key: "sp_match", name: "配對連連看", short: "連連看", img: "./assets/images/icons/icon_mode_memory.webp",    val: matchCnt,   unit: "次", target: 10, desc: matchCnt > 0 ? `配對連連看累計通關 ${matchCnt} 次！` : "還沒玩過配對連連看喔！" },
    { key: "sp_spell", name: "聽音拼字",   short: "拼字",   img: "./assets/images/icons/icon_mode_listening.webp", val: spellCnt,   unit: "次", target: 10, desc: spellCnt > 0 ? `聽音拼字累計通關 ${spellCnt} 次！` : "還沒挑戰過聽音拼字喔！" }
  ];
  inspectMap.sp_tower = {
    title: "🗼 星光無限塔・動態榮耀獎盃",
    sub: towerBest >= 51 ? `已踏入星穹裏塔！最高紀錄第 ${towerBest} 層` : (towerBest > 0 ? `最高紀錄第 ${towerBest} / 50 層（通關 50 層解鎖星穹裏塔！）` : "還沒挑戰過星光無限塔喔！"),
    pct: towerBest >= 50 ? Math.min(100, Math.round((towerBest / (Math.ceil(towerBest / 50) * 50)) * 100)) : Math.min(100, Math.round((towerBest / 50) * 100)),
    barCls: towerBest >= 100 ? "from-purple-400 to-sky-400" : "from-amber-400 to-pink-400"
  };
  spItems.forEach(it => {
    const pct = Math.min(100, Math.round((it.val / it.target) * 100));
    inspectMap[it.key] = {
      iconImg: it.img,
      title: `🏅 ${it.name}`,
      sub: it.desc,
      pct,
      barCls: pct >= 100 ? "from-emerald-400 to-teal-400" : "from-amber-300 to-pink-300"
    };
  });
  const renderSpMedal = (it) => {
    const lit = it.val > 0;
    const gold = it.val >= it.target;
    const rimStyle = gold
      ? "background:radial-gradient(circle at 32% 28%, #FFFDF7 0%, #FDF2D0 72%, #EED089 100%); border-color:#C99335; box-shadow:0 3px 6px rgba(92,58,28,0.28), inset 0 0 0 2px rgba(255,250,235,0.85);"
      : (lit
        ? "background:radial-gradient(circle at 32% 28%, #FFFDF9 0%, #FAF0DC 78%, #EAD5B0 100%); border-color:#C9A26B; box-shadow:0 3px 5px rgba(92,58,28,0.22), inset 0 0 0 2px rgba(255,253,249,0.8);"
        : "background:radial-gradient(circle at 35% 30%, #F7F3EC 0%, #E7DFD2 100%); border-color:#C4B6A2; opacity:0.62; filter:grayscale(0.7);");
    return `
      <button type="button" data-sc-inspect="${it.key}" class="btn-sc-inspect relative flex flex-col items-center justify-end h-full pb-0.5 active:scale-95 transition-transform">
        <div class="relative flex flex-col items-center">
          ${gold ? `<img src="./assets/images/icons/icon_mono_crown.webp" alt="" class="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-4 h-4 sm:w-5 sm:h-5 object-contain drop-shadow-xs pointer-events-none" />` : ""}
          <div class="relative z-10 w-[56px] h-[56px] sm:w-[66px] sm:h-[66px] rounded-full border-[2.5px] flex flex-col items-center justify-center p-1" style="${rimStyle}">
            <img src="${it.img}" alt="${it.name}" class="w-7 h-7 sm:w-8 sm:h-8 object-contain drop-shadow-[0_1px_1px_rgba(92,58,28,0.18)]" />
            <span class="text-[8.5px] sm:text-[9.5px] font-black text-[#5C3A1C] leading-none mt-0.5 tracking-tight">${it.short}</span>
          </div>
          <!-- Wooden stand feet + warm elliptical shadow -->
          <div class="relative -mt-1.5 w-10 h-2 flex items-center justify-between px-1 pointer-events-none">
            <span class="w-2.5 h-2 rounded-b-md bg-[#B9854E] border border-[#7A5026] -rotate-12"></span>
            <span class="w-2.5 h-2 rounded-b-md bg-[#B9854E] border border-[#7A5026] rotate-12"></span>
          </div>
          <div class="w-11 h-1.5 -mt-0.5 rounded-full pointer-events-none" style="background:rgba(92,58,28,0.22); filter:blur(1.5px);"></div>
        </div>
        <!-- Plan A: Caramel-wood nameplate with brass studs (value/status only) -->
        <div class="mt-0.5 inline-flex items-center gap-1 px-2 py-[1px] rounded-md border border-[#9E6B38] text-[9px] sm:text-[10px] font-black text-[#FFF7E6] whitespace-nowrap leading-tight shadow-2xs" style="background:linear-gradient(180deg, #C79256 0%, #A97238 100%); text-shadow:0 1px 1px rgba(66,38,12,0.45);">
          <span class="w-1 h-1 rounded-full bg-[#FFE2A0] opacity-85"></span>
          <span>${lit ? `${it.val}${it.unit}` : "未解鎖"}</span>
          <span class="w-1 h-1 rounded-full bg-[#FFE2A0] opacity-85"></span>
        </div>
      </button>`;
  };

  showModal("🏆 星光展示櫃", `
    <div class="space-y-2">
      <div class="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F5EBDC] border border-[#E2CCA8]">
        <button id="btn-sc-tab-main" type="button" class="sanrio-btn py-1.5 rounded-xl text-xs font-black bg-white text-amber-950 shadow-2xs inline-flex items-center justify-center gap-1">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("🏠 冒險收藏櫃", "w-4 h-4 inline-block object-contain") : "🏠 冒險收藏櫃"}</button>
        <button id="btn-sc-tab-glory" type="button" class="sanrio-btn py-1.5 rounded-xl text-xs font-black bg-transparent text-amber-900/70 inline-flex items-center justify-center gap-1">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("🏆 特別挑戰榮耀櫃", "w-4 h-4 inline-block object-contain") : "🏆 特別挑戰榮耀櫃"}</button>
      </div>
      <!-- Cabinet 2: Special Challenge Glory Cabinet (hidden by default) -->
      <div id="sc-cabinet-glory" class="hidden relative w-full mx-auto rounded-2xl overflow-hidden shadow-md bg-[#F9F2E4] select-none" style="aspect-ratio:720/946; max-height:64dvh;">
        <img src="./assets/images/showcase_cabinet_bg.webp?v=6.27.2" alt="特別挑戰榮耀櫃" class="absolute inset-0 w-full h-full object-fill" />
        <!-- Top Shelf: Starlight Infinite Tower Dynamic Trophy Plaque -->
        <div class="absolute z-10 flex items-center justify-center px-3" style="left:11%; right:11%; top:21%; height:21.5%;">
          <button type="button" data-sc-inspect="sp_tower" class="btn-sc-inspect flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border-2 border-[#CFA35C] shadow-sm active:scale-95 transition-transform" style="background:linear-gradient(180deg, #FFFDF7 0%, #FAF0D7 100%); box-shadow:0 3px 8px rgba(92,58,28,0.22), inset 0 0 0 2px rgba(255,253,247,0.85);">
            <img src="./assets/images/showcase_trophy.webp" alt="無限塔獎盃" class="w-12 h-12 sm:w-14 sm:h-14 object-contain ${towerBest > 0 ? towerAura : "opacity-35 grayscale"}" />
            <div class="text-left">
              <div class="text-xs font-black text-purple-900 inline-flex items-center gap-0.5">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("🗼 星光無限塔", "w-3.5 h-3.5 inline-block object-contain") : "🗼 星光無限塔"}</div>
              <div class="text-lg font-black text-[#8B5212] leading-tight">${towerBest > 0 ? `第 ${towerBest} 層` : "尚未挑戰"}</div>
              <div class="text-[10px] font-bold text-stone-600 inline-flex items-center gap-0.5">${towerBest >= 51 ? ((typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("🌌 星穹裏塔挑戰者", "w-3.5 h-3.5 inline-block object-contain") : "🌌 星穹裏塔挑戰者") : "通關 50 層解鎖裏塔"}</div>
            </div>
          </button>
        </div>
        <!-- Middle Shelf: 3 Commemorative Medallions -->
        <div class="absolute z-10 grid grid-cols-3 items-end gap-1 px-2" style="left:10.5%; right:10.5%; top:44.5%; height:22.5%;">
          ${spItems.slice(0, 3).map(renderSpMedal).join("")}
        </div>
        <!-- Bottom Shelf: 3 Commemorative Medallions Centered on Lace Doilies -->
        <div class="absolute z-10 grid grid-cols-3 items-end gap-1 px-2" style="left:10.5%; right:10.5%; top:70.5%; height:23%;">
          ${spItems.slice(3, 6).map(renderSpMedal).join("")}
        </div>
      </div>
      <!-- Cabinet 1: Original 3-Tier Warm Wooden Showcase Cabinet -->
      <div id="sc-cabinet-main" class="relative w-full mx-auto rounded-2xl overflow-hidden shadow-md bg-[#F9F2E4] select-none" style="aspect-ratio:720/946; max-height:64dvh;">
        <img src="./assets/images/showcase_cabinet_bg.webp?v=6.27.2" alt="手繪三層暖木展示櫃" class="absolute inset-0 w-full h-full object-fill" />

        <!-- Top Shelf: Hanging Polaroid Gallery -->
        <div class="absolute z-10 flex items-center gap-2 overflow-x-auto px-2" style="left:11%; right:11%; top:21%; height:21.5%; scrollbar-width:none;">
          ${topBayPhotosHtml}
        </div>

        <!-- Middle Shelf: 6 Watercolor Storybook Miniatures -->
        <div class="absolute z-10 grid grid-cols-6 items-end gap-0.5 px-1" style="left:10.5%; right:10.5%; top:46.5%; height:20%;">
          ${midBayMinisHtml}
        </div>

        <!-- Bottom Shelf: 3 Grounded Treasures on Lace Doilies -->
        <div class="absolute z-10 grid grid-cols-3 gap-1 items-end px-2" style="left:10.5%; right:10.5%; top:71.5%; height:21.5%;">
          <button type="button" data-sc-inspect="pet" class="btn-sc-inspect flex flex-col items-center justify-end h-full pb-1 active:scale-95 transition-transform">
            ${activeShowcasePet
              ? `<div class="relative w-14 h-14 sm:w-16 sm:h-16"><img src="${escapeHtmlSafe(activeShowcasePet.img)}" alt="${escapeHtmlSafe(topPetName || "滿等萌寵")}" class="w-full h-full object-contain drop-shadow" /></div>`
              : `<div class="w-11 h-5 rounded-full border border-dashed flex items-center justify-center text-[10px] text-amber-900/55 font-bold mb-1" style="border-color:rgba(185,146,104,0.7); background:rgba(255,253,247,0.65);">5 級</div>`}
          </button>
          <button type="button" data-sc-inspect="tea" class="btn-sc-inspect flex flex-col items-center justify-end h-full pb-1 active:scale-95 transition-transform">
            <img src="./assets/images/showcase_teaset.webp" alt="下午茶具" class="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-xs ${teaCnt > 0 ? "" : "opacity-35 grayscale"}" />
          </button>
          <button type="button" data-sc-inspect="trophy" class="btn-sc-inspect flex flex-col items-center justify-end h-full pb-1 active:scale-95 transition-transform">
            <img src="./assets/images/showcase_trophy.webp" alt="星光獎盃" class="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-xs ${(towerBest > 0 || totalMainStars > 0) ? "" : "opacity-35 grayscale"}" />
          </button>
        </div>
      </div>

      <!-- Compact Single-Bar Overview + Tap-to-Inspect Strip -->
      <div class="px-3 py-2 rounded-2xl bg-[#FFFDF7] border border-[#EAD4B4] space-y-1.5">
        <div class="flex items-center justify-around text-xs font-black text-amber-950">
          <span class="inline-flex items-center gap-1">${(typeof renderStickerIconHtml === "function") ? renderStickerIconHtml("📷", "w-4 h-4 inline-block object-contain") : "📷"}拍立得 <strong class="text-pink-600">${photos.length}/6</strong></span>
          <span class="text-amber-300">·</span>
          <span class="inline-flex items-center gap-1">${(typeof renderStickerIconHtml === "function") ? renderStickerIconHtml("🧸", "w-4 h-4 inline-block object-contain") : "🧸"}模型 <strong class="text-amber-700">${litBadgeCnt}/6</strong></span>
          <span class="text-amber-300">·</span>
          <span class="inline-flex items-center gap-1">${(typeof renderStickerIconHtml === "function") ? renderStickerIconHtml("✨", "w-4 h-4 inline-block object-contain") : "✨"}珍藏 <strong class="text-emerald-700">${collectibleCount}/3</strong></span>
        </div>
        <div id="sc-inspect-strip" class="pt-1.5 border-t border-amber-100/90 text-center">
          <div class="text-[11px] sm:text-xs font-bold text-stone-500">✨ 點點看櫃子裡的拍立得、微縮模型或珍藏擺設！</div>
        </div>
      </div>
    </div>
  `, false, {
    closeLabel: "🏠 回小屋",
    onClose: () => { openShopAndCottageModal(); }
  });

  document.querySelectorAll(".btn-sc-photo-slot").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const idx = Number(btn.getAttribute("data-sc-photo-idx"));
      openShowcasePhotoLightbox(idx);
    });
  });

  const stripEl = document.getElementById("sc-inspect-strip");
  const _scTabMain = document.getElementById("btn-sc-tab-main");
  const _scTabGlory = document.getElementById("btn-sc-tab-glory");
  const _scBoxMain = document.getElementById("sc-cabinet-main");
  const _scBoxGlory = document.getElementById("sc-cabinet-glory");
  if (_scTabMain && _scTabGlory && _scBoxMain && _scBoxGlory) {
    _scTabMain.onclick = () => {
      SFX.click();
      _scBoxMain.classList.remove("hidden"); _scBoxGlory.classList.add("hidden");
      _scTabMain.className = "sanrio-btn py-1.5 rounded-xl text-xs font-black bg-white text-amber-950 shadow-2xs";
      _scTabGlory.className = "sanrio-btn py-1.5 rounded-xl text-xs font-black bg-transparent text-amber-900/70";
    };
    _scTabGlory.onclick = () => {
      SFX.click();
      _scBoxGlory.classList.remove("hidden"); _scBoxMain.classList.add("hidden");
      _scTabGlory.className = "sanrio-btn py-1.5 rounded-xl text-xs font-black bg-white text-purple-900 shadow-2xs";
      _scTabMain.className = "sanrio-btn py-1.5 rounded-xl text-xs font-black bg-transparent text-amber-900/70";
      const spBtn = _scBoxGlory.querySelector('[data-sc-inspect="sp_tower"]');
      if (spBtn) spBtn.click();
    };
  }
  document.querySelectorAll(".btn-sc-inspect").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const key = btn.getAttribute("data-sc-inspect");
      const info = inspectMap[key];
      if (!info || !stripEl) return;
      document.querySelectorAll(".btn-sc-inspect").forEach(el => el.classList.remove("scale-110"));
      btn.classList.add("scale-110");
      const iconTag = info.iconImg
        ? `<img src="${escapeHtmlSafe(info.iconImg)}" alt="" class="w-5 h-5 object-contain shrink-0" />`
        : "";
      const _wcSc = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") : escapeHtmlSafe(s);
      const isVolMini = key && key.startsWith("vol_") && info.iconImg;
      const actionBtnHtml = info.canCyclePet
        ? `<button id="btn-sc-cycle-pet" type="button" class="sanrio-btn mt-1 px-2.5 py-1 rounded-xl bg-pink-100 hover:bg-pink-200 border border-pink-300 text-[11px] font-black text-pink-900">🔄 換下一隻滿等萌寵展示</button>`
        : (isVolMini
          ? `<button id="btn-sc-zoom-mini" type="button" class="sanrio-btn mt-1 px-2.5 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-[11px] font-black text-amber-900">🔍 放大賞玩模型</button>`
          : "");
      stripEl.innerHTML = `
        <div class="text-left space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1 text-xs sm:text-sm font-black text-amber-950 truncate">${iconTag}<span class="truncate">${_wcSc(info.title)}</span></span>
            <span class="text-[11px] font-black text-amber-700 shrink-0">${info.pct}%</span>
          </div>
          <div class="w-full h-2 rounded-full bg-amber-100/90 overflow-hidden">
            <div class="h-full rounded-full bg-gradient-to-r ${info.barCls} transition-all duration-300" style="width:${info.pct}%"></div>
          </div>
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="text-[11px] font-bold text-stone-600">${_wcSc(info.sub)}</div>
            ${actionBtnHtml}
          </div>
        </div>`;
      const cycBtn = document.getElementById("btn-sc-cycle-pet");
      if (cycBtn && maxPets.length > 1) {
        cycBtn.onclick = () => {
          SFX.click();
          const curIdx = Math.max(0, maxPets.findIndex(p => p.id === (activeShowcasePet && activeShowcasePet.id)));
          const nextPet = maxPets[(curIdx + 1) % maxPets.length];
          state.showcasePetId = nextPet.id;
          saveState();
          openShowcaseCabinetModal();
        };
      }
      const zoomBtn = document.getElementById("btn-sc-zoom-mini");
      if (zoomBtn && isVolMini) {
        zoomBtn.onclick = () => {
          SFX.click();
          showModal(info.title, `
            <div class="text-center space-y-3 py-1">
              <div class="p-4 rounded-2xl bg-[#FFFDF7] border-2 border-[#EAD4B4] flex items-center justify-center">
                <img src="${escapeHtmlSafe(info.iconImg)}" alt="${escapeHtmlSafe(info.title)}" class="w-44 h-44 sm:w-52 sm:h-52 object-contain drop-shadow-md" />
              </div>
              <div class="text-xs font-bold text-stone-600">${_wcSc(info.sub)}</div>
              <button id="btn-sc-zoom-back" type="button" class="sanrio-btn w-full py-2 rounded-2xl bg-[#F5EBDC] border-2 border-[#DFC19A] text-amber-950 font-black text-xs">返回星光展示櫃</button>
            </div>
          `, false, { onClose: () => openShowcaseCabinetModal() });
          const zb = document.getElementById("btn-sc-zoom-back");
          if (zb) zb.onclick = () => { SFX.click(); openShowcaseCabinetModal(); };
        };
      }
    });
  });
}


// =========================================================================
// v6.50.58: 👑 個人專屬 VIP 全屏展間 ＋ 🏡 家庭共用 VIP 客廳（全面升級）
// 1. 修正 overlay z-index (95 -> 42)，徹底解決所有彈窗(z-50)被蓋住沒反應的問題
// 2. 全角色＋寵物加入自然呼吸待機、大耳狗懸浮、走路碎步搖擺與地面陰影
// 3. 個人展間改採暖奶油方案 A 版面（拿掉上下黑屏、單行 3 顆頂部膠囊、畫框留白更舒展）
// 4. 家庭客廳家具互動升級三段演出（走路→姿態切換→家具特效音符/Zzz/蒸汽/轉盤滾動）
// =========================================================================
const VIP_BG_DEFS = [
  {
    id: "vip_gallery",
    name: "暖木繪本美術館",
    img: "./assets/vip_bg_gallery.webp",
    wallZone: { left: 14.5, right: 87.5, top: 21, bottom: 58 },
    floorZone: { minBottom: 4, maxBottom: 23 }
  },
  {
    id: "vip_conservatory",
    name: "粉彩玻璃花房",
    img: "./assets/vip_bg_conservatory.webp",
    wallZone: { left: 21, right: 78, top: 34, bottom: 63 },
    floorZone: { minBottom: 4, maxBottom: 22 }
  },
  {
    id: "vip_loft",
    name: "星空挑高閣樓",
    img: "./assets/vip_bg_loft.webp",
    wallZone: { left: 17, right: 83, top: 35, bottom: 69 },
    floorZone: { minBottom: 4, maxBottom: 23 }
  }
];

const VIP_FRAME_DEFS = [
  { id: "css_wood",  name: "奶油木框",     type: "css" },
  { id: "css_gold",  name: "典雅雙線金框", type: "css" },
  { id: "css_tape",  name: "和紙拍立得",   type: "css" },
  { id: "ai_gold",   name: "雕花暖金水彩", type: "img", img: "./assets/vip_frame_gold.webp", ar: 1.25,  inL: 15.83, inT: 19.62, inW: 68.33, inH: 60.76 },
  { id: "ai_rose",   name: "粉彩花藤木框", type: "img", img: "./assets/vip_frame_rose.webp", ar: 1.204, inL: 17.64, inT: 21.24, inW: 64.72, inH: 57.53 }
];

const VIP_LIGHT_DEFS = [
  { id: "morning", name: "晨光",       icon: "☀️", overlay: "rgba(255,248,225,0.08)" },
  { id: "gallery", name: "暖黃展廳燈", icon: "💡", overlay: "rgba(255,214,140,0.12)" },
  { id: "blush",   name: "柔粉暮光",   icon: "🌸", overlay: "rgba(250,185,205,0.13)" },
  { id: "starry",  name: "星夜小燈串", icon: "🌙", overlay: "rgba(92,74,140,0.22)" }
];

const VIP_PARTICLE_DEFS = [
  { id: "none",   name: "無",   icon: "✨" },
  { id: "petal",  name: "花瓣", icon: "🌸" },
  { id: "star",   name: "星塵", icon: "⭐" },
  { id: "snow",   name: "雪花", icon: "❄️" }
];

const VIP_SHORT_QUOTES = [
  "這幅畫好美喔！", "快拍我快拍我！", "大家都在耶～", "今天心情超好！",
  "這裡像美術館！", "一起看鏡頭笑一個！", "好喜歡這個展間！", "我站這裡帥不帥？"
];

let _vipDrawerTab = "";      // "" | "gallery" | "cast" | "furn" | "mood"
let _vipPureMode = false;
let _vipHideActors = false;
let _vipSelArtIdx = -1;
let _vipSelFurnId = "";
let _vipWalkTimer = null;

function ensureVipGalleryStyles_() {
  if (typeof document === "undefined") return;
  const oldSt = document.getElementById("vip-gallery-styles");
  if (oldSt) oldSt.remove();
  const st = document.createElement("style");
  st.id = "vip-gallery-styles";
  st.textContent = `
    #vip-gallery-overlay { position:fixed; inset:0; z-index:42; background:#FFFDF9; display:flex; flex-direction:column; overflow:hidden; }
    #vip-stage-outer { width:100%; background:#2B201A; display:flex; justify-content:center; flex-shrink:0; }
    #vip-stage-wrap { position:relative; width:100%; max-width:900px; aspect-ratio:4/3; max-height:60vh; overflow:hidden; background:#FFFDF9; }
    #vip-gallery-overlay.vip-pure-on #vip-stage-outer { flex:1; align-items:center; }
    #vip-gallery-overlay.vip-pure-on #vip-stage-wrap { max-height:90vh; }
    #vip-gallery-panel { flex:1; overflow-y:auto; background:#FFFDF9; border-top:2px solid #EAD7BE; padding:8px 10px max(12px, env(safe-area-inset-bottom)); }
    .vip-top-bar { position:absolute; top:0; left:0; right:0; z-index:35; padding:7px 8px; display:flex; align-items:center; justify-content:space-between; gap:5px; background:linear-gradient(to bottom, rgba(48,30,22,0.50), rgba(48,30,22,0)); pointer-events:none; }
    .vip-top-bar > * { pointer-events:auto; white-space:nowrap; flex-shrink:0; }
    .vip-frame-css-wood { border:5px solid #e9c996; outline:2px solid #8a603b; background:#fffdf9; padding:5px; border-radius:8px; box-shadow:0 5px 14px rgba(60,35,20,0.26); }
    .vip-frame-css-gold { border:5px solid #dfb456; outline:2px solid #8c651c; box-shadow:inset 0 0 0 2px #fff7db, 0 5px 14px rgba(60,35,20,0.28); background:#fffdf9; padding:5px; border-radius:6px; }
    .vip-frame-css-tape { background:#fffdf9; padding:6px 6px 14px 6px; border:1px solid #e5d8c8; border-radius:4px; box-shadow:0 6px 14px rgba(60,35,20,0.22); }
    .vip-frame-css-tape::before { content:""; position:absolute; top:-7px; left:50%; transform:translateX(-50%) rotate(-2deg); width:36%; height:12px; background:rgba(250,217,230,0.88); border-radius:2px; box-shadow:0 1px 2px rgba(0,0,0,0.08); }
    .vip-actor { position:absolute; transition:left 2.8s ease-in-out, bottom 2.8s ease-in-out; user-select:none; touch-action:none; }
    .vip-actor.vip-dragging { transition:none !important; z-index:48 !important; transform:scale(1.07); }
    .vip-art-node { position:absolute; user-select:none; touch-action:none; }
    .vip-furn-node { position:absolute; user-select:none; touch-action:none; }
    .vip-shadow { position:absolute; left:18%; right:18%; bottom:-3%; height:12%; border-radius:9999px; background:radial-gradient(ellipse at center, rgba(72,46,28,0.28) 0%, rgba(72,46,28,0) 72%); pointer-events:none; }
    .vip-shadow-fly { position:absolute; left:24%; right:24%; bottom:-14%; height:10%; border-radius:9999px; background:radial-gradient(ellipse at center, rgba(72,46,28,0.20) 0%, rgba(72,46,28,0) 72%); pointer-events:none; }
    @keyframes vipBreathe { 0%,100%{transform:scale(1,1) translateY(0)} 50%{transform:scale(0.985,1.032) translateY(-1.8px)} }
    @keyframes vipCinnHover { 0%,100%{transform:translateY(0) rotate(-1deg)} 50%{transform:translateY(-6px) rotate(1.5deg)} }
    @keyframes vipWaddle { 0%,100%{transform:translateY(0) rotate(0deg)} 25%{transform:translateY(-3.5px) rotate(-2.8deg)} 50%{transform:translateY(0) rotate(0deg)} 75%{transform:translateY(-3.5px) rotate(2.8deg)} }
    .vip-anim-breathe { animation:vipBreathe 3.0s ease-in-out infinite; transform-origin:bottom center; }
    .vip-anim-hover { animation:vipCinnHover 2.8s ease-in-out infinite; transform-origin:center center; }
    .vip-walking .vip-anim-breathe { animation:vipWaddle 0.68s ease-in-out infinite !important; }
    @keyframes vipPopBounce { 0%{transform:scale(1)} 40%{transform:scale(1.16) translateY(-6px)} 70%{transform:scale(0.96)} 100%{transform:scale(1)} }
    .vip-pop-bounce { animation:vipPopBounce 0.42s ease; }
    @keyframes vipFloatFade { 0%{opacity:0;transform:translate(-50%,0) scale(0.8)} 20%{opacity:1} 100%{opacity:0;transform:translate(-50%,-28px) scale(1.08)} }
    .vip-float-sticker { position:absolute; left:50%; top:-16px; pointer-events:none; animation:vipFloatFade 1.15s ease-out forwards; font-size:16px; z-index:45; }
    @keyframes vipParticleFall { 0%{transform:translateY(-8%) translateX(0);opacity:0} 15%{opacity:0.85} 85%{opacity:0.75} 100%{transform:translateY(108%) translateX(18px);opacity:0} }
    .vip-particle { position:absolute; top:0; pointer-events:none; animation:vipParticleFall linear infinite; }
    #vip-actor-bubble { position:absolute; top:46px; left:50%; transform:translateX(-50%); z-index:38; padding:5px 12px; border-radius:9999px; background:rgba(255,253,249,0.96); border:2px solid #e5a7be; color:#6b2d47; font-size:12px; font-weight:900; box-shadow:0 4px 12px rgba(60,35,20,0.16); pointer-events:none; white-space:nowrap; }
  `;
  document.head.appendChild(st);
}

function getVipBgObj_(bgId) {
  return VIP_BG_DEFS.find(b => b.id === bgId) || VIP_BG_DEFS[0];
}

function getVipFrameObj_(fid) {
  return VIP_FRAME_DEFS.find(f => f.id === fid) || VIP_FRAME_DEFS[0];
}

function getDefaultVipGalleryState_() {
  const ownedArts = (typeof getAllOwnedWallArts === "function") ? getAllOwnedWallArts() : [];
  const initArts = ownedArts.slice(0, 2).map((a, idx) => ({
    key: a.id,
    frame: idx === 0 ? "ai_gold" : "ai_rose",
    left: idx === 0 ? 22 : 56,
    top: 26,
    width: 21
  }));
  const hasCinn = !!(state && state.cinnamonUnlocked);
  const ownedPetIds = Object.keys((state && state.ownedMiniPets) || {}).filter(k => (state.ownedMiniPets[k] || 0) > 0).slice(0, 8);
  return {
    title: "星光個人展間",
    bgId: "vip_gallery",
    lightId: "gallery",
    particleId: "none",
    motionMode: "walk", // default to lively walk so breathing/waddling is alive right away
    furnLocked: true,
    arts: initArts,
    heroes: hasCinn ? ["purin", "pochacco", "cinnamon"] : ["purin", "pochacco"],
    pets: ownedPetIds,
    actorPos: {},
    placedFurn: [],
    furnCoords: {},
    presets: [null, null, null]
  };
}

function ensureVipGalleryState_() {
  if (!state) return getDefaultVipGalleryState_();
  if (!state.vipGallery || typeof state.vipGallery !== "object") {
    state.vipGallery = getDefaultVipGalleryState_();
  }
  const vg = state.vipGallery;
  if (!vg.title) vg.title = "星光個人展間";
  if (!VIP_BG_DEFS.some(b => b.id === vg.bgId)) vg.bgId = "vip_gallery";
  if (!VIP_LIGHT_DEFS.some(l => l.id === vg.lightId)) vg.lightId = "gallery";
  if (!VIP_PARTICLE_DEFS.some(p => p.id === vg.particleId)) vg.particleId = "none";
  if (vg.motionMode !== "walk" && vg.motionMode !== "pose") vg.motionMode = "walk";
  if (typeof vg.furnLocked !== "boolean") vg.furnLocked = true;
  if (!Array.isArray(vg.arts)) vg.arts = [];
  if (!Array.isArray(vg.heroes)) vg.heroes = state.cinnamonUnlocked ? ["purin", "pochacco", "cinnamon"] : ["purin", "pochacco"];
  if (!Array.isArray(vg.pets)) vg.pets = [];
  if (!vg.actorPos || typeof vg.actorPos !== "object") vg.actorPos = {};
  if (!Array.isArray(vg.placedFurn)) vg.placedFurn = [];
  if (!vg.furnCoords || typeof vg.furnCoords !== "object") vg.furnCoords = {};
  if (!Array.isArray(vg.presets) || vg.presets.length < 3) vg.presets = [null, null, null];
  return vg;
}

function getAllVipArtChoices_() {
  const out = [];
  const wallList = (typeof getAllOwnedWallArts === "function") ? getAllOwnedWallArts() : [];
  wallList.forEach(a => out.push({ key: a.id, title: a.title || "典藏畫作", img: a.img, story: a.story || "", kind: "art" }));
  if (state && Array.isArray(state.showcasePhotos)) {
    state.showcasePhotos.forEach((p, idx) => {
      if (p && p.img) {
        out.push({ key: `sc_${idx}`, title: p.title || `回憶拍立得 #${idx + 1}`, img: p.img, story: p.date || "展櫃珍藏拍立得", kind: "photo" });
      }
    });
  }
  return out;
}

function resolveVipArtObj_(key) {
  const list = getAllVipArtChoices_();
  return list.find(x => x.key === key) || null;
}

function clampVipArtToWall_(art, bgObj) {
  const wz = (bgObj && bgObj.wallZone) || { left: 14.5, right: 87.5, top: 21, bottom: 58 };
  const w = Math.max(12, Math.min(32, Number(art.width) || 19));
  const maxL = Math.max(wz.left, wz.right - w);
  const left = Math.max(wz.left, Math.min(maxL, Number(art.left) || wz.left));
  const approxH = w * 0.78;
  const maxT = Math.max(wz.top, wz.bottom - approxH * 0.55);
  const top = Math.max(wz.top, Math.min(maxT, Number(art.top) || wz.top));
  art.width = w;
  art.left = Number(left.toFixed(1));
  art.top = Number(top.toFixed(1));
  return art;
}

function autoAlignVipArtsEvenly_() {
  const vg = ensureVipGalleryState_();
  const bg = getVipBgObj_(vg.bgId);
  const wz = bg.wallZone;
  const n = vg.arts.length;
  if (!n) return;
  const gap = n >= 4 ? 3.2 : 4.2;
  const availW = wz.right - wz.left;
  const itemW = Math.min(24, Math.max(13.5, (availW - (n - 1) * gap) / Math.max(1, n)));
  const totalUsed = n * itemW + (n - 1) * gap;
  const startL = wz.left + Math.max(0, (availW - totalUsed) / 2);
  const wallH = wz.bottom - wz.top;
  const targetTop = wz.top + Math.max(1.5, (wallH - itemW * 0.78) * 0.44);
  vg.arts.forEach((a, i) => {
    a.width = Number(itemW.toFixed(1));
    a.left = Number((startL + i * (itemW + gap)).toFixed(1));
    a.top = Number(targetTop.toFixed(1));
  });
}

function computeVipGatherPositions_(heroes, pets) {
  const out = {};
  const hCount = heroes.length;
  const pCount = pets.length;
  heroes.forEach((hid, i) => {
    const span = Math.min(54, Math.max(18, (hCount - 1) * 22));
    const startX = 50 - span / 2 - 8;
    const x = hCount === 1 ? 42 : startX + (span * i) / (hCount - 1);
    const arc = Math.abs(i - (hCount - 1) / 2) * 1.5;
    out[`h_${hid}`] = { left: Number(x.toFixed(1)), bottom: Number((14 - arc).toFixed(1)), face: 1 };
  });
  pets.forEach((pid, i) => {
    const span = Math.min(78, Math.max(14, (pCount - 1) * 11.2));
    const startX = 50 - span / 2 - 4.5;
    const x = pCount === 1 ? 45.5 : startX + (span * i) / (pCount - 1);
    const arc = Math.abs(i - (pCount - 1) / 2) * 1.1;
    out[`p_${pid}`] = { left: Number(Math.max(4, Math.min(88, x)).toFixed(1)), bottom: Number((4.5 + (i % 2 === 0 ? 0.5 : 3.2) - arc * 0.25).toFixed(1)), face: i < pCount / 2 ? 1 : -1 };
  });
  return out;
}

let _vipWalkTimers = new Map();

function stopVipGalleryWalk_() {
  if (_vipWalkTimer) { clearInterval(_vipWalkTimer); _vipWalkTimer = null; }
  _vipWalkTimers.forEach(t => clearTimeout(t));
  _vipWalkTimers.clear();
  document.querySelectorAll("#vip-gallery-overlay .vip-actor").forEach(el => {
    if (el._walkEndT) { clearTimeout(el._walkEndT); el._walkEndT = null; }
  });
}

function triggerVipActorStep_(el, curVg, bg) {
  if (!el || el.classList.contains("vip-dragging")) return 0;
  const fz = bg.floorZone;
  const aKey = el.getAttribute("data-actor-key");
  const isHero = el.getAttribute("data-actor-kind") === "hero";
  const inner = el.querySelector(".vip-actor-inner");

  // 30% chance: in-place micro-action (turn head / admire art) instead of walking
  if (Math.random() < 0.30) {
    const curPos = (aKey && curVg.actorPos[aKey]) ? curVg.actorPos[aKey] : { left: parseFloat(el.style.left) || 40, bottom: parseFloat(el.style.bottom) || 10, face: 1 };
    const nextFace = (curPos.face || 1) * -1;
    if (inner) inner.style.transform = `scaleX(${nextFace})`;
    if (aKey) curVg.actorPos[aKey] = { ...curPos, face: nextFace };
    return 0;
  }

  const maxL = isHero ? 78 : 87;
  const prevL = parseFloat(el.style.left) || 40;
  const prevB = parseFloat(el.style.bottom) || 10;
  const stepMin = isHero ? 10 : 6;
  const stepSpan = isHero ? 12 : 8;
  const deltaX = (Math.random() < 0.5 ? -1 : 1) * (stepMin + Math.random() * stepSpan);
  const nx = Number(Math.max(5, Math.min(maxL, prevL + deltaX)).toFixed(1));
  const deltaB = (Math.random() - 0.5) * 8;
  const ny = Number(Math.max(fz.minBottom, Math.min(fz.maxBottom, prevB + deltaB)).toFixed(1));
  const dist = Math.hypot(nx - prevL, (ny - prevB) * 1.2);
  const durSec = Math.max(2.0, Math.min(4.8, dist / 4.6));
  const durMs = Math.round(durSec * 1000);
  const face = nx >= prevL ? 1 : -1;

  el.style.transition = `left ${durSec.toFixed(2)}s ease-in-out, bottom ${durSec.toFixed(2)}s ease-in-out`;
  el.classList.add("vip-walking");
  el.style.left = `${nx}%`;
  el.style.bottom = `${ny}%`;
  el.style.zIndex = String(Math.max(18, Math.round(45 - ny)));
  if (inner) inner.style.transform = `scaleX(${face})`;
  if (aKey) curVg.actorPos[aKey] = { left: nx, bottom: ny, face };
  clearTimeout(el._walkEndT);
  el._walkEndT = setTimeout(() => { if (el) el.classList.remove("vip-walking"); }, durMs + 40);
  return durMs;
}

function startVipGalleryWalk_() {
  stopVipGalleryWalk_();
  const vg = ensureVipGalleryState_();
  const ov = document.getElementById("vip-gallery-overlay");
  if (vg.motionMode !== "walk" || !ov) return;
  const actors = Array.from(ov.querySelectorAll(".vip-actor"));
  if (!actors.length) return;
  // Scale rest interval by actor count so ~1-2 actors stroll asynchronously at any moment
  const baseRestMin = actors.length >= 6 ? 5500 : 3800;
  const baseRestSpan = actors.length >= 6 ? 6500 : 4800;

  actors.forEach(el => {
    const aKey = el.getAttribute("data-actor-key") || String(Math.random());
    const scheduleNext = (delayMs) => {
      const tid = setTimeout(() => {
        const curOv = document.getElementById("vip-gallery-overlay");
        if (!curOv || !el.isConnected) { _vipWalkTimers.delete(aKey); return; }
        const curVg = ensureVipGalleryState_();
        if (curVg.motionMode !== "walk") { _vipWalkTimers.delete(aKey); return; }
        if (_vipDrawerTab === "gallery" || _vipDrawerTab === "furn") {
          scheduleNext(2600 + Math.random() * 1500);
          return;
        }
        const walkMs = triggerVipActorStep_(el, curVg, getVipBgObj_(curVg.bgId));
        const restMs = baseRestMin + Math.random() * baseRestSpan;
        scheduleNext(walkMs + restMs);
      }, delayMs);
      _vipWalkTimers.set(aKey, tid);
    };
    scheduleNext(700 + Math.random() * (baseRestMin + 2500));
  });
}

function showVipActorBubble_(text) {
  const b = document.getElementById("vip-actor-bubble");
  if (!b) return;
  b.textContent = text;
  b.classList.remove("hidden");
  clearTimeout(b._t);
  b._t = setTimeout(() => { if (b) b.classList.add("hidden"); }, 2200);
}

function closeVipGalleryModal() {
  stopVipGalleryWalk_();
  const ov = document.getElementById("vip-gallery-overlay");
  if (ov) ov.remove();
  if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  _vipDrawerTab = "";
  _vipPureMode = false;
  saveState();
  if (typeof openShopAndCottageModal === "function") openShopAndCottageModal();
}

function openVipGalleryModal() {
  if (typeof isOnlineVipAllowed === "function" && !isOnlineVipAllowed()) return;
  stopVipGalleryWalk_();
  ensureVipGalleryStyles_();
  ensureVipGalleryState_();
  if (typeof stopCottageWalk === "function") stopCottageWalk();
  if (typeof closeModal === "function") closeModal(true);
  renderVipGalleryOverlay_();
}

function buildVipParticlesHtml_(particleId) {
  if (!particleId || particleId === "none") return "";
  const iconMap = { petal: "🌸", star: "✨", snow: "❄️" };
  const sym = iconMap[particleId] || "✨";
  let html = "";
  for (let i = 0; i < 10; i++) {
    const left = (6 + (i * 9.1)) % 92;
    const dur = (5.5 + (i % 4) * 1.4).toFixed(1);
    const delay = (-(i * 0.9)).toFixed(1);
    const sz = 11 + (i % 3) * 3;
    html += `<span class="vip-particle" style="left:${left.toFixed(1)}%;font-size:${sz}px;animation-duration:${dur}s;animation-delay:${delay}s;">${sym}</span>`;
  }
  return html;
}

function buildVipArtFrameHtml_(art, artIdx, isEditing) {
  const artObj = resolveVipArtObj_(art.key);
  if (!artObj) return "";
  const fr = getVipFrameObj_(art.frame);
  const sel = isEditing && _vipSelArtIdx === artIdx;
  const ringCls = sel ? "ring-2 ring-pink-400" : "";
  const curCls = isEditing ? "cursor-grab active:cursor-grabbing" : "cursor-pointer";
  if (fr.type === "img") {
    return `
      <div data-vip-art-idx="${artIdx}" class="vip-art-node ${curCls} ${ringCls}" style="left:${art.left}%; top:${art.top}%; width:${art.width}%; aspect-ratio:${fr.ar}; z-index:${10 + artIdx};">
        <img referrerpolicy="no-referrer" src="${artObj.img}" alt="${escapeHtmlSafe(artObj.title)}" style="position:absolute; left:${fr.inL}%; top:${fr.inT}%; width:${fr.inW}%; height:${fr.inH}%; object-fit:cover; z-index:1; border-radius:2px; pointer-events:none;" />
        <img referrerpolicy="no-referrer" src="${fr.img}" alt="${fr.name}" style="position:relative; width:100%; height:100%; object-fit:fill; z-index:2; pointer-events:none; filter:drop-shadow(0 4px 10px rgba(60,35,20,0.22));" />
      </div>`;
  }
  const fCls = fr.id === "css_gold" ? "vip-frame-css-gold" : (fr.id === "css_tape" ? "vip-frame-css-tape" : "vip-frame-css-wood");
  return `
    <div data-vip-art-idx="${artIdx}" class="vip-art-node ${fCls} ${curCls} ${ringCls}" style="left:${art.left}%; top:${art.top}%; width:${art.width}%; aspect-ratio:4/3; z-index:${10 + artIdx};">
      <img referrerpolicy="no-referrer" src="${artObj.img}" alt="${escapeHtmlSafe(artObj.title)}" class="w-full h-full object-cover rounded-[2px] pointer-events-none" />
    </div>`;
}

function buildVipDrawerContentHtml_(vg) {
  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || ""));
  if (_vipDrawerTab === "gallery") {
    const allChoices = getAllVipArtChoices_();
    const curArt = (vg.arts[_vipSelArtIdx]) ? vg.arts[_vipSelArtIdx] : null;
    return `
      <div class="space-y-2.5 text-left p-2.5 rounded-2xl bg-white border-2 border-[#EAD7BE]">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs font-black text-[#5C3A1E]">🖼️ 展間畫廊（${vg.arts.length} / 4 幅）</div>
          <div class="flex items-center gap-1">
            <button id="vip-art-align" type="button" class="sanrio-btn px-2 py-0.5 rounded-full bg-[#FFF0C8] border border-[#E5B05A] text-[#7A4A0A] text-[10.5px] font-black">⬌ 等距排齊</button>
            <button id="vip-drawer-close" type="button" class="px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 text-xs font-black">✕</button>
          </div>
        </div>
        ${curArt ? `
          <div class="p-2 rounded-xl bg-[#FFF6F9] border border-[#E8B8CA] space-y-1.5">
            <div class="flex items-center justify-between gap-2 text-[11px] font-black text-[#7A2044]">
              <span>正在調整第 ${_vipSelArtIdx + 1} 幅（可直接拖曳移動）</span>
              <button id="vip-art-remove" type="button" class="px-2 py-0.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D] border border-[#EA9AA8] text-[10px] font-black">🗑️ 撤下</button>
            </div>
            <div class="flex flex-wrap gap-1">
              ${VIP_FRAME_DEFS.map(fr => `<button type="button" data-vip-frame="${fr.id}" class="vip-frame-btn sanrio-btn px-2 py-0.5 rounded-full border text-[10.5px] font-black ${curArt.frame === fr.id ? "bg-[#FDECC8] border-[#E5B05A] text-[#7A4A0A]" : "bg-white border-stone-200 text-stone-600"}">${fr.name}</button>`).join("")}
            </div>
            <div class="flex items-center gap-2 text-[10.5px] font-black text-stone-600">
              <span>縮放</span>
              <button id="vip-art-sm" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-lg bg-white border border-stone-300">－</button>
              <span class="tabular-nums">${Math.round(curArt.width)}%</span>
              <button id="vip-art-lg" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-lg bg-white border border-stone-300">＋</button>
            </div>
          </div>` : `<div class="text-[11px] font-bold text-stone-500">點牆上任一幅畫框即可拖曳、換水彩框或調整大小！</div>`}
        <div class="grid grid-cols-3 sm:grid-cols-4 gap-1.5 max-h-40 overflow-y-auto pr-0.5">
          ${allChoices.length ? allChoices.map(ch => {
            const onWall = vg.arts.some(a => a.key === ch.key);
            return `
              <button type="button" data-vip-add-art="${esc(ch.key)}" class="vip-add-art-btn sanrio-btn p-1 rounded-xl border-2 text-left ${onWall ? "bg-emerald-50 border-emerald-400" : "bg-white border-stone-200 hover:bg-amber-50"}">
                <div class="w-full aspect-[4/3] rounded-lg overflow-hidden bg-stone-100">
                  <img src="${ch.img}" alt="" class="w-full h-full object-cover" />
                </div>
                <div class="text-[10px] font-black text-stone-700 truncate mt-0.5">${onWall ? "✅ " : ""}${esc(ch.title)}</div>
              </button>`;
          }).join("") : `<div class="col-span-full text-center text-xs text-stone-400 py-3">尚未收藏畫作或拍立得喔！</div>`}
        </div>
      </div>`;
  }
  if (_vipDrawerTab === "cast") {
    const heroChoices = [
      { id: "purin", name: "布丁狗", img: (typeof ASSETS !== "undefined" && ASSETS.avatarPurin) || "./assets/avatar_purin.webp" },
      { id: "pochacco", name: "帕恰狗", img: (typeof ASSETS !== "undefined" && ASSETS.avatarPochacco) || "./assets/avatar_pochacco.webp" }
    ];
    if (state && state.cinnamonUnlocked) {
      heroChoices.push({ id: "cinnamon", name: "大耳狗", img: (typeof ASSETS !== "undefined" && ASSETS.avatarCinnamon) || "./assets/avatar_cinnamon.webp" });
    }
    const ownedPets = (typeof MINI_PETS !== "undefined" ? MINI_PETS : []).filter(p => state && state.ownedMiniPets && (state.ownedMiniPets[p.id] || 0) > 0);
    return `
      <div class="space-y-2.5 text-left p-2.5 rounded-2xl bg-white border-2 border-[#EAD7BE]">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs font-black text-[#5C3A1E]">🐾 全員登場（${vg.heroes.length + vg.pets.length} 位）</div>
          <button id="vip-drawer-close" type="button" class="px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 text-xs font-black">✕</button>
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <button id="vip-motion-toggle" type="button" class="sanrio-btn py-1.5 rounded-xl border-2 text-xs font-black ${vg.motionMode === "walk" ? "bg-[#D9F3E6] border-[#8CCFB0] text-[#1A593F]" : "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78]"}">
            ${vg.motionMode === "walk" ? "🚶 悠閒漫步中" : "📸 擺拍定點中"}
          </button>
          <button id="vip-gather-btn" type="button" class="sanrio-btn py-1.5 rounded-xl bg-gradient-to-r from-[#FFF0C8] to-[#FAD9E6] border-2 border-[#E5B05A] text-[#6E3B09] text-xs font-black">📣 集合擺拍！</button>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${heroChoices.map(h => {
            const on = vg.heroes.includes(h.id);
            return `<button type="button" data-vip-toggle-hero="${h.id}" class="vip-toggle-hero sanrio-btn px-2 py-1 rounded-full border-2 flex items-center gap-1 text-[11px] font-black ${on ? "bg-[#FFF0C8] border-[#E5B05A] text-[#7A4A0A]" : "bg-white border-stone-200 text-stone-400"}"><img src="${h.img}" class="w-5 h-5 rounded-full object-contain" alt="" />${h.name}</button>`;
          }).join("")}
        </div>
        <div class="grid grid-cols-4 gap-1.5 max-h-32 overflow-y-auto">
          ${ownedPets.map(p => {
            const on = vg.pets.includes(p.id);
            const nm = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(p) : p.name;
            return `<button type="button" data-vip-toggle-pet="${p.id}" class="vip-toggle-pet sanrio-btn p-1 rounded-xl border-2 text-center ${on ? "bg-[#E6F4FE] border-[#7DBBE0] text-[#1A5478]" : "bg-white border-stone-200 text-stone-400 opacity-70"}"><img src="${p.img}" class="w-8 h-8 mx-auto object-contain" alt="" /><div class="text-[9.5px] font-black truncate">${esc(nm)}</div></button>`;
          }).join("")}
        </div>
      </div>`;
  }
  if (_vipDrawerTab === "furn") {
    const ownedFurn = (typeof SHOP_ITEMS !== "undefined" ? SHOP_ITEMS : []).filter(it => it.type === "furniture" && (state.ownedItems || []).includes(it.id));
    const selObj = _vipSelFurnId ? ownedFurn.find(x => x.id === _vipSelFurnId) : null;
    return `
      <div class="space-y-2 text-left p-2.5 rounded-2xl bg-white border-2 border-[#EAD7BE]">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs font-black text-[#5C3A1E]">🛋️ 展間佈置（僅列已擁有家具）</div>
          <div class="flex items-center gap-1">
            <button id="vip-hide-actors" type="button" class="sanrio-btn px-2 py-0.5 rounded-full border text-[10.5px] font-black ${_vipHideActors ? "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78]" : "bg-white border-stone-300 text-stone-600"}">${_vipHideActors ? "👁️ 顯示夥伴" : "🙈 暫隱夥伴"}</button>
            <button id="vip-drawer-close" type="button" class="px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 text-xs font-black">✕</button>
          </div>
        </div>
        ${selObj ? `
          <div class="p-1.5 rounded-xl bg-[#F4FAFE] border border-[#9ECAEB] flex items-center justify-between gap-1 flex-wrap text-[10.5px] font-black">
            <span class="text-[#1A5478] truncate">${esc(selObj.name)}</span>
            <div class="flex items-center gap-1">
              <button id="vip-f-sm" type="button" class="sanrio-btn px-2 py-0.5 rounded bg-white border border-sky-200">縮小</button>
              <button id="vip-f-lg" type="button" class="sanrio-btn px-2 py-0.5 rounded bg-white border border-sky-200">放大</button>
              <button id="vip-f-flip" type="button" class="sanrio-btn px-2 py-0.5 rounded bg-white border border-sky-200">翻轉</button>
              <button id="vip-f-rm" type="button" class="sanrio-btn px-2 py-0.5 rounded bg-[#FDE2E6] border border-[#EA9AA8] text-[#8E2D3D]">收起</button>
            </div>
          </div>` : ""}
        <div class="flex items-center gap-1 text-[10px] font-black flex-wrap">
          <span class="text-stone-500">佈局記憶：</span>
          ${[0, 1, 2].map(i => `<button type="button" data-vip-preset-load="${i}" class="vip-preset-load sanrio-btn px-2 py-0.5 rounded-full border ${vg.presets[i] ? "bg-[#D9F3E6] border-[#8CCFB0] text-[#1A593F]" : "bg-stone-100 border-stone-200 text-stone-400"}">套用${i + 1}</button>`).join("")}
          ${[0, 1, 2].map(i => `<button type="button" data-vip-preset-save="${i}" class="vip-preset-save sanrio-btn px-2 py-0.5 rounded-full bg-white border border-amber-300 text-amber-800">存${i + 1}</button>`).join("")}
        </div>
        <div class="grid grid-cols-4 gap-1.5 max-h-32 overflow-y-auto">
          ${ownedFurn.length ? ownedFurn.map(f => {
            const placed = vg.placedFurn.includes(f.id);
            return `<button type="button" data-vip-toggle-furn="${f.id}" class="vip-toggle-furn sanrio-btn p-1 rounded-xl border-2 text-center ${placed ? "bg-amber-50 border-amber-400" : "bg-white border-stone-200"}"><img src="${f.img}" class="w-9 h-9 mx-auto object-contain" alt="" /><div class="text-[9.5px] font-black truncate">${placed ? "✅ " : ""}${esc(f.name)}</div></button>`;
          }).join("") : `<div class="col-span-full text-center text-xs text-stone-400 py-3">先去一般小屋商店購買家具就能帶來展間擺設喔！</div>`}
        </div>
      </div>`;
  }
  if (_vipDrawerTab === "mood") {
    return `
      <div class="space-y-2.5 text-left p-2.5 rounded-2xl bg-white border-2 border-[#EAD7BE]">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs font-black text-[#5C3A1E]">✨ 展間氛圍（底圖・燈光・粒子）</div>
          <button id="vip-drawer-close" type="button" class="px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 text-xs font-black">✕</button>
        </div>
        <div class="grid grid-cols-3 gap-1.5">
          ${VIP_BG_DEFS.map(bg => `<button type="button" data-vip-bg="${bg.id}" class="vip-bg-btn sanrio-btn rounded-xl overflow-hidden border-2 ${vg.bgId === bg.id ? "border-[#E5B05A] ring-2 ring-[#F5C572]" : "border-stone-200"}"><img src="${bg.img}" class="w-full aspect-[4/3] object-cover" alt="" /><div class="text-[10px] font-black py-0.5 bg-white text-stone-700 truncate px-1">${bg.name}</div></button>`).join("")}
        </div>
        <div class="flex flex-wrap gap-1">
          ${VIP_LIGHT_DEFS.map(l => `<button type="button" data-vip-light="${l.id}" class="vip-light-btn sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black ${vg.lightId === l.id ? "bg-[#FFF0C8] border-[#E5B05A] text-[#7A4A0A]" : "bg-white border-stone-200 text-stone-600"}">${l.icon} ${l.name}</button>`).join("")}
        </div>
        <div class="flex flex-wrap gap-1">
          ${VIP_PARTICLE_DEFS.map(p => `<button type="button" data-vip-pt="${p.id}" class="vip-pt-btn sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black ${vg.particleId === p.id ? "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78]" : "bg-white border-stone-200 text-stone-600"}">${p.icon} ${p.name}</button>`).join("")}
        </div>
      </div>`;
  }
  // Idle summary card when no drawer tab is active (fills warm cream panel nicely, zero black bars!)
  return `
    <div class="p-3 rounded-2xl bg-[#FAF4EB] border border-[#E8D7C0] space-y-2 text-left">
      <div class="flex items-center justify-between gap-2">
        <div class="text-xs font-black text-[#5C3A1E]">👑 ${esc(vg.title)}・${getVipBgObj_(vg.bgId).name}</div>
        <span class="text-[11px] font-bold text-[#8A6A4A]">🖼️ ${vg.arts.length}/4 幅・🐾 ${vg.heroes.length + vg.pets.length} 位</span>
      </div>
      <div class="grid grid-cols-2 gap-1.5">
        <button id="vip-idle-motion" type="button" class="sanrio-btn py-1.5 rounded-xl border-2 text-xs font-black ${vg.motionMode === "walk" ? "bg-[#D9F3E6] border-[#8CCFB0] text-[#1A593F]" : "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78]"}">
          ${vg.motionMode === "walk" ? "🚶 悠閒漫步中（點我切擺拍）" : "📸 擺拍定點中（點我切漫步）"}
        </button>
        <button id="vip-idle-gather" type="button" class="sanrio-btn py-1.5 rounded-xl bg-gradient-to-r from-[#FFF0C8] to-[#FAD9E6] border-2 border-[#E5B05A] text-[#6E3B09] text-xs font-black">📣 一鍵集合擺拍！</button>
      </div>
      <div class="text-[11px] font-bold text-[#7A6048] text-center">點小夥伴打招呼、點牆上畫作可放大鑑賞，或點上方 5 顆鍵自由策展！</div>
    </div>`;
}

function renderVipGalleryOverlay_() {
  const vg = ensureVipGalleryState_();
  const bgObj = getVipBgObj_(vg.bgId);
  const lightObj = VIP_LIGHT_DEFS.find(l => l.id === vg.lightId) || VIP_LIGHT_DEFS[0];
  const isEditingArt = _vipDrawerTab === "gallery";
  const isEditingFurn = _vipDrawerTab === "furn";
  const actorsPassThrough = isEditingArt || isEditingFurn;

  const gatherDefaults = computeVipGatherPositions_(vg.heroes, vg.pets);
  vg.heroes.forEach(hid => { if (!vg.actorPos[`h_${hid}`]) vg.actorPos[`h_${hid}`] = gatherDefaults[`h_${hid}`] || { left: 42, bottom: 14, face: 1 }; });
  vg.pets.forEach(pid => { if (!vg.actorPos[`p_${pid}`]) vg.actorPos[`p_${pid}`] = gatherDefaults[`p_${pid}`] || { left: 45, bottom: 6, face: 1 }; });

  const artsHtml = vg.arts.map((a, idx) => buildVipArtFrameHtml_(clampVipArtToWall_(a, bgObj), idx, isEditingArt)).join("");
  const furnHtml = vg.placedFurn.map(fid => {
    const it = (typeof SHOP_ITEMS !== "undefined" ? SHOP_ITEMS : []).find(x => x.id === fid);
    if (!it) return "";
    const fc = vg.furnCoords[fid] || { left: 42, bottom: 8, width: 18, scale: 1, flipX: false };
    const z = it.isRug ? 8 : Math.max(12, Math.round(40 - (fc.bottom || 8)));
    const selCls = isEditingFurn && _vipSelFurnId === fid ? "ring-2 ring-sky-400 rounded-lg" : "";
    return `<div data-vip-furn-id="${fid}" class="vip-furn-node ${isEditingFurn ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"} ${selCls}" style="left:${fc.left}%; bottom:${fc.bottom}%; width:${((fc.width || 18) * (fc.scale || 1)).toFixed(1)}%; z-index:${z};"><img src="${it.img}" style="transform:${fc.flipX ? "scaleX(-1)" : "none"};" class="w-full h-auto object-contain pointer-events-none" alt="" /></div>`;
  }).join("");

  const actorsHtml = _vipHideActors ? "" : (
    vg.heroes.map((hid, idx) => {
      const p = vg.actorPos[`h_${hid}`] || { left: 42, bottom: 14, face: 1 };
      const body = (typeof renderHeroLayersHtml === "function") ? renderHeroLayersHtml(hid, null, { mode: "partner" }) : "";
      const z = Math.max(20, Math.round(46 - (p.bottom || 14)));
      const isCinn = hid === "cinnamon";
      const animCls = isCinn ? "vip-anim-hover" : "vip-anim-breathe";
      const delay = (idx * 0.42).toFixed(2);
      return `
        <div data-actor-key="h_${hid}" data-actor-kind="hero" class="vip-actor ${actorsPassThrough ? "pointer-events-none opacity-80" : "cursor-grab active:cursor-grabbing"}" style="left:${p.left}%; bottom:${p.bottom}%; width:15.5%; aspect-ratio:1/1; z-index:${z};">
          <div class="${isCinn ? "vip-shadow-fly" : "vip-shadow"}"></div>
          <div class="vip-actor-inner relative w-full h-full" style="transform:scaleX(${p.face || 1});">
            <div class="${animCls} relative w-full h-full" style="animation-delay:${delay}s;">${body}</div>
          </div>
        </div>`;
    }).join("") +
    vg.pets.map((pid, idx) => {
      const petObj = (typeof MINI_PETS !== "undefined" ? MINI_PETS : []).find(x => x.id === pid);
      if (!petObj) return "";
      const p = vg.actorPos[`p_${pid}`] || { left: 45, bottom: 6, face: 1 };
      const z = Math.max(22, Math.round(48 - (p.bottom || 6)));
      const delay = ((idx + 1) * 0.33).toFixed(2);
      return `
        <div data-actor-key="p_${pid}" data-actor-kind="pet" class="vip-actor ${actorsPassThrough ? "pointer-events-none opacity-80" : "cursor-grab active:cursor-grabbing"}" style="left:${p.left}%; bottom:${p.bottom}%; width:9.8%; z-index:${z};">
          <div class="vip-shadow"></div>
          <div class="vip-actor-inner relative w-full" style="transform:scaleX(${p.face || 1});">
            <div class="vip-anim-breathe relative w-full" style="animation-delay:${delay}s;"><img src="${petObj.img}" class="w-full h-auto object-contain pointer-events-none" alt="" /></div>
          </div>
        </div>`;
    }).join("")
  );

  let ov = document.getElementById("vip-gallery-overlay");
  if (!ov) {
    ov = document.createElement("div");
    ov.id = "vip-gallery-overlay";
    document.body.appendChild(ov);
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  }
  const tabBtn = (id, label) => {
    const act = _vipDrawerTab === id;
    return `<button type="button" data-vip-tab="${id}" class="vip-tab-btn sanrio-btn py-1.5 px-2 rounded-full text-xs font-black whitespace-nowrap border-2 ${act ? "bg-[#FFF0C8] border-[#E5B05A] text-[#6E3B09]" : "bg-white border-[#EAD7BE] text-[#5C3A1E]"}">${label}</button>`;
  };

  ov.className = _vipPureMode ? "vip-pure-on" : "";
  ov.innerHTML = `
    <div id="vip-stage-outer">
      <div id="vip-stage-wrap">
        <img id="vip-bg-img" src="${bgObj.img}" class="w-full h-full object-cover pointer-events-none select-none" alt="${bgObj.name}" />
        <div class="absolute inset-0 pointer-events-none" style="background:${lightObj.overlay}; z-index:4;"></div>
        <div id="vip-actor-bubble" class="hidden"></div>
        ${artsHtml}
        ${furnHtml}
        ${actorsHtml}
        <div class="absolute inset-0 overflow-hidden pointer-events-none" style="z-index:32;">${buildVipParticlesHtml_(vg.particleId)}</div>
        <div class="vip-top-bar">
          <button id="vip-btn-back" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white/95 border border-amber-200 text-[#5C3A1E] text-xs font-black shadow-sm">← 返回</button>
          <button id="vip-switch-living" type="button" class="sanrio-btn px-2.5 py-1 rounded-full hover:bg-[#FFE6A3] border border-[#E5B05A] text-[#6E3B09] text-[11px] font-black shadow-sm" style="background:rgba(255,240,200,0.95);">🏛️ 個人展間 ⇄ 🏡 家庭客廳</button>
          <button id="vip-btn-pure" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white/95 border border-amber-200 text-[#5C3A1E] text-xs font-black shadow-sm">${_vipPureMode ? "👁️ 顯示面板" : "👁️ 純淨欣賞"}</button>
        </div>
      </div>
    </div>
    ${!_vipPureMode ? `
      <div id="vip-gallery-panel" class="space-y-2.5 max-w-2xl mx-auto w-full">
        <div class="grid grid-cols-5 gap-1.5">
          ${tabBtn("gallery", "🖼️ 畫廊")}
          ${tabBtn("cast", "🐾 全員")}
          ${tabBtn("furn", "🛋️ 佈置")}
          ${tabBtn("mood", "✨ 氛圍")}
          <button id="vip-btn-polaroid" type="button" class="sanrio-btn py-1.5 px-2 rounded-full bg-gradient-to-r from-[#FAD9E6] to-[#FFF0C8] border-2 border-[#E5A7BE] text-[#6E1F3F] text-xs font-black whitespace-nowrap">📸 拍立得</button>
        </div>
        ${buildVipDrawerContentHtml_(vg)}
      </div>` : ""}
  `;

  bindVipGalleryEvents_(ov, vg, bgObj, lightObj);
  startVipGalleryWalk_();
}

function bindVipGalleryEvents_(ov, vg, bgObj, lightObj) {
  const backBtn = document.getElementById("vip-btn-back");
  if (backBtn) backBtn.addEventListener("click", () => { SFX.click(); closeVipGalleryModal(); });

  const swLivBtn = document.getElementById("vip-switch-living");
  if (swLivBtn) swLivBtn.addEventListener("click", () => {
    SFX.click();
    stopVipGalleryWalk_();
    const ovEl = document.getElementById("vip-gallery-overlay");
    if (ovEl) ovEl.remove();
    if (typeof openVipLivingRoomModal === "function") openVipLivingRoomModal();
  });

  const pureBtn = document.getElementById("vip-btn-pure");
  if (pureBtn) pureBtn.addEventListener("click", () => {
    SFX.click();
    _vipPureMode = !_vipPureMode;
    if (_vipPureMode) _vipDrawerTab = "";
    renderVipGalleryOverlay_();
  });

  ov.querySelectorAll(".vip-tab-btn").forEach(b => {
    b.addEventListener("click", () => {
      SFX.click();
      const t = b.getAttribute("data-vip-tab");
      _vipDrawerTab = (_vipDrawerTab === t) ? "" : t;
      renderVipGalleryOverlay_();
    });
  });

  const drClose = document.getElementById("vip-drawer-close");
  if (drClose) drClose.addEventListener("click", () => { SFX.click(); _vipDrawerTab = ""; renderVipGalleryOverlay_(); });

  const polBtn = document.getElementById("vip-btn-polaroid");
  if (polBtn) polBtn.addEventListener("click", () => captureVipGalleryPolaroid_(vg, bgObj, lightObj));

  // Idle quick controls
  const idleMot = document.getElementById("vip-idle-motion");
  if (idleMot) idleMot.addEventListener("click", () => { SFX.click(); vg.motionMode = vg.motionMode === "walk" ? "pose" : "walk"; saveState(); renderVipGalleryOverlay_(); });
  const idleGat = document.getElementById("vip-idle-gather");
  if (idleGat) idleGat.addEventListener("click", () => {
    SFX.win();
    vg.motionMode = "pose";
    Object.assign(vg.actorPos, computeVipGatherPositions_(vg.heroes, vg.pets));
    saveState(); renderVipGalleryOverlay_();
    showVipActorBubble_("📣 大家看鏡頭！微笑集合好囉！");
  });

  // Wall art drag / lightbox click
  ov.querySelectorAll(".vip-art-node").forEach(el => {
    const idx = Number(el.getAttribute("data-vip-art-idx"));
    el.addEventListener("pointerdown", (e) => {
      const art = vg.arts[idx];
      if (!art) return;
      if (_vipDrawerTab !== "gallery") {
        e.stopPropagation();
        const ao = resolveVipArtObj_(art.key);
        if (ao && ao.kind === "art" && typeof openArtGalleryModal === "function") {
          SFX.click();
          openArtGalleryModal(ao.key, false);
        }
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      _vipSelArtIdx = idx;
      const stage = document.getElementById("vip-stage-wrap");
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const sx = e.clientX, sy = e.clientY, origL = art.left, origT = art.top;
      const onMove = (ev) => {
        art.left = origL + ((ev.clientX - sx) / rect.width) * 100;
        art.top = origT + ((ev.clientY - sy) / rect.height) * 100;
        clampVipArtToWall_(art, bgObj);
        el.style.left = `${art.left}%`;
        el.style.top = `${art.top}%`;
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        saveState();
        renderVipGalleryOverlay_();
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  });

  // Furniture drag
  if (_vipDrawerTab === "furn") {
    ov.querySelectorAll(".vip-furn-node").forEach(el => {
      const fid = el.getAttribute("data-vip-furn-id");
      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        _vipSelFurnId = fid;
        if (!vg.furnCoords[fid]) vg.furnCoords[fid] = { left: 42, bottom: 8, width: 18, scale: 1, flipX: false };
        const fc = vg.furnCoords[fid];
        const stage = document.getElementById("vip-stage-wrap");
        if (!stage) return;
        const rect = stage.getBoundingClientRect();
        const sx = e.clientX, sy = e.clientY, origL = fc.left, origB = fc.bottom;
        const onMove = (ev) => {
          fc.left = Math.max(0, Math.min(86, Number((origL + ((ev.clientX - sx) / rect.width) * 100).toFixed(1))));
          fc.bottom = Math.max(0, Math.min(40, Number((origB - ((ev.clientY - sy) / rect.height) * 100).toFixed(1))));
          el.style.left = `${fc.left}%`;
          el.style.bottom = `${fc.bottom}%`;
        };
        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          saveState();
          renderVipGalleryOverlay_();
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    });
  }

  // Actor click (short bubble + sticker bounce) & drag (in pose mode)
  if (!_vipHideActors && _vipDrawerTab !== "gallery" && _vipDrawerTab !== "furn") {
    ov.querySelectorAll(".vip-actor").forEach(el => {
      el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        const aKey = el.getAttribute("data-actor-key");
        const stage = document.getElementById("vip-stage-wrap");
        if (!stage || !aKey) return;
        const rect = stage.getBoundingClientRect();
        const sx = e.clientX, sy = e.clientY;
        const posObj = vg.actorPos[aKey] || { left: 42, bottom: 10, face: 1 };
        const origL = posObj.left, origB = posObj.bottom;
        let moved = false;
        const onMove = (ev) => {
          const dx = ev.clientX - sx, dy = ev.clientY - sy;
          if (Math.hypot(dx, dy) > 6) moved = true;
          if (!moved || vg.motionMode !== "pose") return;
          el.classList.add("vip-dragging");
          const isFly = aKey === "h_cinnamon";
          posObj.left = Math.max(2, Math.min(88, Number((origL + (dx / rect.width) * 100).toFixed(1))));
          posObj.bottom = Math.max(2, Math.min(isFly ? 56 : 28, Number((origB - (dy / rect.height) * 100).toFixed(1))));
          el.style.left = `${posObj.left}%`;
          el.style.bottom = `${posObj.bottom}%`;
        };
        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          el.classList.remove("vip-dragging");
          vg.actorPos[aKey] = posObj;
          if (!moved) {
            SFX.petBoop();
            el.classList.remove("vip-pop-bounce");
            void el.offsetWidth;
            el.classList.add("vip-pop-bounce");
            const stk = document.createElement("span");
            stk.className = "vip-float-sticker";
            stk.textContent = ["💖", "✨", "🌟", "🎵"][Math.floor(Math.random() * 4)];
            el.appendChild(stk);
            setTimeout(() => stk.remove(), 1150);
            showVipActorBubble_(VIP_SHORT_QUOTES[Math.floor(Math.random() * VIP_SHORT_QUOTES.length)]);
          } else {
            saveState();
          }
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    });
  }

  // Gallery drawer controls
  const alignBtn = document.getElementById("vip-art-align");
  if (alignBtn) alignBtn.addEventListener("click", () => { SFX.click(); autoAlignVipArtsEvenly_(); saveState(); renderVipGalleryOverlay_(); });
  const rmArtBtn = document.getElementById("vip-art-remove");
  if (rmArtBtn) rmArtBtn.addEventListener("click", () => { SFX.click(); if (_vipSelArtIdx >= 0) vg.arts.splice(_vipSelArtIdx, 1); _vipSelArtIdx = -1; saveState(); renderVipGalleryOverlay_(); });
  const smArt = document.getElementById("vip-art-sm");
  if (smArt) smArt.addEventListener("click", () => { const a = vg.arts[_vipSelArtIdx]; if (a) { a.width = Math.max(12, a.width - 2); clampVipArtToWall_(a, bgObj); saveState(); renderVipGalleryOverlay_(); } });
  const lgArt = document.getElementById("vip-art-lg");
  if (lgArt) lgArt.addEventListener("click", () => { const a = vg.arts[_vipSelArtIdx]; if (a) { a.width = Math.min(32, a.width + 2); clampVipArtToWall_(a, bgObj); saveState(); renderVipGalleryOverlay_(); } });
  ov.querySelectorAll(".vip-frame-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const a = vg.arts[_vipSelArtIdx];
    if (a) { a.frame = b.getAttribute("data-vip-frame"); saveState(); renderVipGalleryOverlay_(); }
  }));
  ov.querySelectorAll(".vip-add-art-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const k = b.getAttribute("data-vip-add-art");
    const existIdx = vg.arts.findIndex(a => a.key === k);
    if (existIdx >= 0) { _vipSelArtIdx = existIdx; renderVipGalleryOverlay_(); return; }
    if (vg.arts.length >= 4) { showVipActorBubble_("牆上最多掛 4 幅畫，先撤下 1 幅吧！"); return; }
    vg.arts.push({ key: k, frame: vg.arts.length % 2 === 0 ? "ai_gold" : "ai_rose", left: bgObj.wallZone.left + 4, top: bgObj.wallZone.top + 4, width: 19 });
    autoAlignVipArtsEvenly_();
    _vipSelArtIdx = vg.arts.length - 1;
    saveState();
    renderVipGalleryOverlay_();
  }));

  // Cast drawer controls
  const motBtn = document.getElementById("vip-motion-toggle");
  if (motBtn) motBtn.addEventListener("click", () => { SFX.click(); vg.motionMode = vg.motionMode === "walk" ? "pose" : "walk"; saveState(); renderVipGalleryOverlay_(); });
  const gatBtn = document.getElementById("vip-gather-btn");
  if (gatBtn) gatBtn.addEventListener("click", () => {
    SFX.win();
    vg.motionMode = "pose";
    Object.assign(vg.actorPos, computeVipGatherPositions_(vg.heroes, vg.pets));
    saveState(); renderVipGalleryOverlay_();
    showVipActorBubble_("📣 大家看鏡頭！微笑集合好囉！");
  });
  ov.querySelectorAll(".vip-toggle-hero").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const hid = b.getAttribute("data-vip-toggle-hero");
    const i = vg.heroes.indexOf(hid);
    if (i >= 0) vg.heroes.splice(i, 1); else vg.heroes.push(hid);
    saveState(); renderVipGalleryOverlay_();
  }));
  ov.querySelectorAll(".vip-toggle-pet").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const pid = b.getAttribute("data-vip-toggle-pet");
    const i = vg.pets.indexOf(pid);
    if (i >= 0) vg.pets.splice(i, 1); else if (vg.pets.length < 8) vg.pets.push(pid);
    saveState(); renderVipGalleryOverlay_();
  }));

  // Furniture drawer controls
  const hideActBtn = document.getElementById("vip-hide-actors");
  if (hideActBtn) hideActBtn.addEventListener("click", () => { SFX.click(); _vipHideActors = !_vipHideActors; renderVipGalleryOverlay_(); });
  const fSm = document.getElementById("vip-f-sm");
  if (fSm) fSm.addEventListener("click", () => { const fc = vg.furnCoords[_vipSelFurnId]; if (fc) { fc.scale = Math.max(0.6, Number(((fc.scale || 1) - 0.1).toFixed(2))); saveState(); renderVipGalleryOverlay_(); } });
  const fLg = document.getElementById("vip-f-lg");
  if (fLg) fLg.addEventListener("click", () => { const fc = vg.furnCoords[_vipSelFurnId]; if (fc) { fc.scale = Math.min(1.6, Number(((fc.scale || 1) + 0.1).toFixed(2))); saveState(); renderVipGalleryOverlay_(); } });
  const fFlip = document.getElementById("vip-f-flip");
  if (fFlip) fFlip.addEventListener("click", () => { const fc = vg.furnCoords[_vipSelFurnId]; if (fc) { fc.flipX = !fc.flipX; saveState(); renderVipGalleryOverlay_(); } });
  const fRm = document.getElementById("vip-f-rm");
  if (fRm) fRm.addEventListener("click", () => { vg.placedFurn = vg.placedFurn.filter(x => x !== _vipSelFurnId); _vipSelFurnId = ""; saveState(); renderVipGalleryOverlay_(); });
  ov.querySelectorAll(".vip-toggle-furn").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const fid = b.getAttribute("data-vip-toggle-furn");
    if (vg.placedFurn.includes(fid)) { _vipSelFurnId = fid; }
    else {
      vg.placedFurn.push(fid);
      if (!vg.furnCoords[fid]) vg.furnCoords[fid] = { left: 40, bottom: 7, width: 18, scale: 1, flipX: false };
      _vipSelFurnId = fid;
    }
    saveState(); renderVipGalleryOverlay_();
  }));
  ov.querySelectorAll(".vip-preset-save").forEach(b => b.addEventListener("click", () => {
    SFX.win();
    const i = Number(b.getAttribute("data-vip-preset-save"));
    vg.presets[i] = JSON.parse(JSON.stringify({ bgId: vg.bgId, lightId: vg.lightId, arts: vg.arts, placedFurn: vg.placedFurn, furnCoords: vg.furnCoords }));
    saveState(); renderVipGalleryOverlay_(); showVipActorBubble_(`已儲存到佈局 ${i + 1}！`);
  }));
  ov.querySelectorAll(".vip-preset-load").forEach(b => b.addEventListener("click", () => {
    const i = Number(b.getAttribute("data-vip-preset-load"));
    const p = vg.presets[i];
    if (!p) return;
    SFX.win();
    vg.bgId = p.bgId || vg.bgId;
    vg.lightId = p.lightId || vg.lightId;
    vg.arts = JSON.parse(JSON.stringify(p.arts || []));
    vg.placedFurn = JSON.parse(JSON.stringify(p.placedFurn || []));
    vg.furnCoords = JSON.parse(JSON.stringify(p.furnCoords || {}));
    saveState(); renderVipGalleryOverlay_(); showVipActorBubble_(`已套用佈局 ${i + 1}！`);
  }));

  // Mood drawer controls
  ov.querySelectorAll(".vip-bg-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    vg.bgId = b.getAttribute("data-vip-bg");
    const nextBg = getVipBgObj_(vg.bgId);
    vg.arts.forEach(a => clampVipArtToWall_(a, nextBg));
    saveState(); renderVipGalleryOverlay_();
  }));
  ov.querySelectorAll(".vip-light-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click(); vg.lightId = b.getAttribute("data-vip-light"); saveState(); renderVipGalleryOverlay_();
  }));
  ov.querySelectorAll(".vip-pt-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click(); vg.particleId = b.getAttribute("data-vip-pt"); saveState(); renderVipGalleryOverlay_();
  }));
}

async function captureVipGalleryPolaroid_(vg, bgObj, lightObj) {
  const stage = document.getElementById("vip-stage-wrap");
  if (!stage) return;
  SFX.win();
  const loadIm = (src) => new Promise(res => {
    if (!src) return res(null);
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = src;
  });
  const W = 1080, PAD = 28, CAP_H = 76;
  const imgW = W - PAD * 2, imgH = Math.round(imgW * 3 / 4);
  const H = PAD + imgH + CAP_H;
  const cvs = document.createElement("canvas");
  cvs.width = W; cvs.height = H;
  const ctx = cvs.getContext("2d");
  ctx.fillStyle = "#fffdf9";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#e8d4bc";
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, W - 6, H - 6);

  const sx = PAD, sy = PAD;
  ctx.save();
  ctx.beginPath();
  ctx.rect(sx, sy, imgW, imgH);
  ctx.clip();

  const bgIm = await loadIm(bgObj.img);
  if (bgIm) ctx.drawImage(bgIm, sx, sy, imgW, imgH);
  ctx.fillStyle = lightObj.overlay || "rgba(0,0,0,0)";
  ctx.fillRect(sx, sy, imgW, imgH);

  for (const a of vg.arts) {
    const ao = resolveVipArtObj_(a.key);
    if (!ao) continue;
    const fr = getVipFrameObj_(a.frame);
    const artIm = await loadIm(ao.img);
    if (!artIm) continue;
    const aw = imgW * (a.width / 100);
    const ax = sx + imgW * (a.left / 100);
    const ay = sy + imgH * (a.top / 100);
    if (fr.type === "img") {
      const ah = aw / fr.ar;
      ctx.drawImage(artIm, ax + aw * (fr.inL / 100), ay + ah * (fr.inT / 100), aw * (fr.inW / 100), ah * (fr.inH / 100));
      const fIm = await loadIm(fr.img);
      if (fIm) ctx.drawImage(fIm, ax, ay, aw, ah);
    } else {
      const ah = aw * 0.75;
      ctx.fillStyle = fr.id === "css_gold" ? "#dfb456" : (fr.id === "css_tape" ? "#fffdf9" : "#e9c996");
      ctx.fillRect(ax, ay, aw, ah);
      ctx.drawImage(artIm, ax + 6, ay + 6, aw - 12, ah - 12);
    }
  }

  const sRect = stage.getBoundingClientRect();
  const scX = imgW / Math.max(1, sRect.width);
  const scY = imgH / Math.max(1, sRect.height);
  const nodes = [];
  stage.querySelectorAll(".vip-furn-node, .vip-actor").forEach(nd => {
    const z = parseInt(getComputedStyle(nd).zIndex, 10) || 10;
    const flipEl = nd.querySelector(".vip-actor-inner") || nd.querySelector("img");
    const flipped = flipEl && getComputedStyle(flipEl).transform.includes("-1");
    nd.querySelectorAll("img").forEach(im => {
      if (!im.complete || !im.naturalWidth) return;
      const r = im.getBoundingClientRect();
      nodes.push({ z, im, r, flipped });
    });
  });
  nodes.sort((a, b) => a.z - b.z);
  nodes.forEach(({ im, r, flipped }) => {
    const dx = sx + (r.left - sRect.left) * scX;
    const dy = sy + (r.top - sRect.top) * scY;
    const dw = r.width * scX, dh = r.height * scY;
    ctx.save();
    if (flipped) { ctx.translate(dx + dw, dy); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, dw, dh); }
    else ctx.drawImage(im, dx, dy, dw, dh);
    ctx.restore();
  });
  ctx.restore();

  ctx.fillStyle = "#5c3a1e";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(`👑 ${vg.title}・${bgObj.name}`, PAD + 6, PAD + imgH + 48);
  const dataUrl = cvs.toDataURL("image/png");
  showModal("📸 VIP 展間典藏拍立得", `
    <div class="text-center space-y-2.5">
      <img src="${dataUrl}" class="w-full rounded-xl border-2 border-amber-200 shadow" alt="VIP 展間拍立得" />
      <div class="grid grid-cols-2 gap-2">
        <a href="${dataUrl}" download="vip-gallery-${Date.now()}.png" class="sanrio-btn py-2 rounded-xl bg-[#D9F3E6] border-2 border-[#8CCFB0] text-[#1A593F] text-xs font-black text-center">⬇️ 下載紀念照</a>
        <button id="vip-pol-close" type="button" class="sanrio-btn py-2 rounded-xl bg-[#FFF0C8] border-2 border-[#E5B05A] text-[#7A4A0A] text-xs font-black">返回展間</button>
      </div>
    </div>
  `, false, { hideFontBtn: true });
  const cBtn = document.getElementById("vip-pol-close");
  if (cBtn) cBtn.addEventListener("click", () => { SFX.click(); closeModal(true); });
}

// =========================================================================
// 🏡 家庭共用 VIP 客廳（v6.50.58：修復 z-index、自然呼吸漫步、生動家具三段演出）
// =========================================================================
const VIP_LIVING_BG = "./assets/vip_bg_living.webp";
const VIP_LIVING_COLORS = [
  { bg: "#FFF4CC", bd: "#E5B94C", tx: "#6E4706", ring: "rgba(245,190,70,0.65)" },
  { bg: "#E0F2FE", bd: "#7CC0E8", tx: "#144B6E", ring: "rgba(96,178,235,0.65)" },
  { bg: "#FCE1EC", bd: "#E5A0BA", tx: "#7A2044", ring: "rgba(236,138,176,0.65)" },
  { bg: "#D9F3E6", bd: "#79C7A6", tx: "#16543E", ring: "rgba(104,200,158,0.65)" }
];
const VIP_LIVING_MOODS = ["✨ 開心中", "🍰 想吃點心", "🎮 揪玩一局", "📚 寫作業中", "😴 準備睡覺"];
const VIP_LIVING_SNACKS = [
  { id: "pudding", icon: "🍮", name: "焦糖布丁" },
  { id: "cake",    icon: "🍰", name: "草莓蛋糕" },
  { id: "boba",    icon: "🧋", name: "珍珠奶茶" },
  { id: "cookie",  icon: "🍪", name: "奶油餅乾" }
];
const VIP_LIVING_FORTUNES = [
  "🌟 大吉！今天會有意想不到的好心情，記得給家人一個大擁抱！",
  "🍮 甜蜜吉！吃點喜歡的小點心，效率直接加倍！",
  "🎵 音樂吉！哼一首喜歡的歌，大家都會跟著開心起來！",
  "🐾 萌寵吉！今天適合跟小夥伴一起去無限塔或派對房玩一局！",
  "💌 暖心任務：今天主動幫家人倒一杯水或說一句謝謝吧！",
  "🌈 幸運吉！你今天是家裡的小太陽，笑一下好運就來囉！"
];
const VIP_LIVING_WHEEL_MODES = {
  chore:  { name: "🎡 誰來出任務", items: [] },
  dinner: { name: "🍕 今晚吃什麼", items: ["披薩 🍕", "咖哩飯 🍛", "拉麵 🍜", "火鍋 🍲", "漢堡 🍔", "壽司 🍣"] },
  dare:   { name: "🎭 客廳小挑戰", items: ["去彈一段鋼琴 🎹", "誇獎家人一句 💖", "學布丁狗搖屁股 🍮", "請大家吃點心 🍰", "給大家一個擊掌 🙌", "去窗邊看風景 🌤️"] },
  custom: { name: "✏️ 自訂轉盤",   items: ["選項 A", "選項 B", "選項 C", "選項 D"] }
};
const VIP_LIVING_JAR_MAX = 15;

const VIP_LIVING_HOTSPOTS = [
  { id: "piano",      label: "🎹 鋼琴",     l: 0,  t: 61, w: 13, h: 27, standX: 11, standB: 9  },
  { id: "win_left",   label: "🌤️ 左窗臥榻", l: 8,  t: 55, w: 13, h: 16, standX: 12, standB: 25 },
  { id: "pet_bed",    label: "🐾 寵物小窩", l: 12, t: 71, w: 9,  h: 10, standX: 13, standB: 17 },
  { id: "toys",       label: "🚂 積木火車", l: 2,  t: 88, w: 28, h: 12, standX: 18, standB: 3  },
  { id: "wall_art",   label: "🖼️ 共用畫框", l: 28, t: 37, w: 14, h: 16, standX: 30, standB: 20 },
  { id: "chalkboard", label: "📋 小黑板",   l: 43, t: 35, w: 17, h: 17, standX: 46, standB: 20 },
  { id: "sofa",       label: "🛋️ 沙發",     l: 25, t: 56, w: 24, h: 20, standX: 31, standB: 21 },
  { id: "table_snack",label: "🍰 點心盤",   l: 42, t: 66, w: 14, h: 12, standX: 44, standB: 8  },
  { id: "wheel",      label: "🎡 小轉盤",   l: 55, t: 58, w: 9,  h: 13, standX: 57, standB: 10 },
  { id: "star_tree",  label: "🌟 星光樹",   l: 61, t: 33, w: 10, h: 17, standX: 64, standB: 20 },
  { id: "star_jar",   label: "✨ 星光罐",   l: 69, t: 49, w: 8,  h: 20, standX: 70, standB: 18 },
  { id: "cushion",    label: "🩷 懶骨頭",   l: 61, t: 79, w: 13, h: 13, standX: 63, standB: 7  },
  { id: "win_right",  label: "🌤️ 右窗臥榻", l: 80, t: 53, w: 14, h: 20, standX: 81, standB: 22 },
  { id: "gacha",      label: "🎰 運勢扭蛋", l: 92, t: 54, w: 8,  h: 23, standX: 83, standB: 13 },
  { id: "basket",     label: "🧺 藤編籃",   l: 84, t: 79, w: 10, h: 11, standX: 80, standB: 7  }
];

let _vipLivingData = null;
let _vipLivingPollTimer = null;
let _vipLivingIdleTimer = null;
let _vipLivingPureMode = false;
let _vipLivingPourArmedAt = 0;

function ensureVipLivingStyles_() {
  if (typeof document === "undefined") return;
  const oldSt = document.getElementById("vip-living-styles");
  if (oldSt) oldSt.remove();
  const st = document.createElement("style");
  st.id = "vip-living-styles";
  st.textContent = `
    #vip-living-overlay { position:fixed; inset:0; z-index:42; background:#FFFDF9; display:flex; flex-direction:column; overflow:hidden; }
    #vip-living-stage-outer { width:100%; background:#2B201A; display:flex; justify-content:center; flex-shrink:0; }
    #vip-living-stage { position:relative; width:100%; max-width:860px; aspect-ratio:4/3; max-height:56vh; overflow:hidden; background:#FFFDF9; cursor:pointer; }
    #vip-living-overlay.vip-pure-on #vip-living-stage-outer { flex:1; align-items:center; }
    #vip-living-overlay.vip-pure-on #vip-living-stage { max-height:90vh; }
    #vip-living-panel { flex:1; overflow-y:auto; background:#FFFDF9; border-top:2px solid #EAD7BE; padding:8px 10px max(12px, env(safe-area-inset-bottom)); }
    .vl-hotspot { position:absolute; z-index:12; background:transparent; border:0; cursor:pointer; }
    .vl-hotspot:active { background:rgba(255,240,200,0.28); border-radius:12px; }
    .vl-actor { position:absolute; transition:left 2.4s ease-in-out, bottom 2.4s ease-in-out; pointer-events:auto; cursor:pointer; user-select:none; }
    .vl-pet { position:absolute; transition:left 2.6s ease-in-out, bottom 2.6s ease-in-out; pointer-events:auto; cursor:pointer; user-select:none; }
    .vl-tag { position:absolute; left:50%; top:-18px; transform:translateX(-50%); white-space:nowrap; font-size:10px; font-weight:900; padding:1px 6px; border-radius:9999px; border:1.5px solid; box-shadow:0 2px 6px rgba(60,35,20,0.16); pointer-events:none; }
    .vl-bubble { position:absolute; left:50%; top:-42px; transform:translateX(-50%); white-space:nowrap; font-size:11px; font-weight:900; padding:3px 9px; border-radius:12px; background:rgba(255,253,249,0.97); border:2px solid #E5A7BE; color:#6B2D47; box-shadow:0 3px 10px rgba(60,35,20,0.18); pointer-events:none; z-index:34; }
    @keyframes vlBreathe { 0%,100%{transform:scale(1,1) translateY(0)} 50%{transform:scale(0.985,1.032) translateY(-1.8px)} }
    @keyframes vlWaddle { 0%,100%{transform:translateY(0) rotate(0deg)} 25%{transform:translateY(-3.5px) rotate(-3deg)} 50%{transform:translateY(0) rotate(0deg)} 75%{transform:translateY(-3.5px) rotate(3deg)} }
    @keyframes vlPianoSway { 0%,100%{transform:rotate(-5deg) translateY(0)} 50%{transform:rotate(5deg) translateY(-3px)} }
    @keyframes vlLounge { 0%,100%{transform:rotate(-7deg) scale(1,0.96)} 50%{transform:rotate(-5deg) scale(1.02,0.99)} }
    @keyframes vlSleepCurl { 0%,100%{transform:scale(0.92,0.88) rotate(-4deg)} 50%{transform:scale(0.96,0.92) rotate(-2deg)} }
    @keyframes vlPlayBounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px) scale(1.04)} }
    .vl-pose-stand  { animation:vlBreathe 2.7s ease-in-out infinite; transform-origin:bottom center; }
    .vl-pose-piano  { animation:vlPianoSway 0.65s ease-in-out infinite; transform-origin:bottom center; }
    .vl-pose-lounge { animation:vlLounge 3.4s ease-in-out infinite; transform-origin:bottom center; }
    .vl-pose-sit    { animation:vlLounge 3.1s ease-in-out infinite; transform-origin:bottom center; }
    .vl-pose-play   { animation:vlPlayBounce 0.75s ease-in-out infinite; transform-origin:bottom center; }
    .vl-pose-sleep  { animation:vlSleepCurl 3.2s ease-in-out infinite; transform-origin:bottom center; }
    .vl-walking .vl-pose-stand, .vl-walking .vl-pose-piano, .vl-walking .vl-pose-lounge, .vl-walking .vl-pose-sit, .vl-walking .vl-pose-play, .vl-walking .vl-pose-sleep { animation:vlWaddle 0.68s ease-in-out infinite !important; }
    @keyframes vlPartyHop { 0%,100%{transform:translateY(0) scale(1)} 40%{transform:translateY(-12px) scale(1.1)} 70%{transform:translateY(-4px) rotate(-4deg)} }
    .vl-party-hop { animation:vlPartyHop 0.65s ease-in-out 3; }
    @keyframes vlJarPulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.15)} }
    .vl-jar-ready { animation:vlJarPulse 1.6s ease-in-out infinite; }
    @keyframes vlFxFloat { 0%{opacity:0;transform:translate(-50%,0) scale(0.75)} 20%{opacity:1} 100%{opacity:0;transform:translate(-50%,-36px) scale(1.15)} }
    .vl-fx-float { position:absolute; pointer-events:none; animation:vlFxFloat 1.7s ease-out forwards; z-index:33; font-size:16px; }
    @keyframes vlPetalDrop { 0%{transform:translateY(-10%);opacity:0} 15%{opacity:0.95} 100%{transform:translateY(110%);opacity:0} }
    .vl-petal { position:absolute; top:0; pointer-events:none; animation:vlPetalDrop 2.8s linear forwards; z-index:34; }
  `;
  document.head.appendChild(st);
}

let _vipLivingVisitTarget = null; // null = home room, or { roomCode, inviteVer, label }

function hashVipString12_(raw) {
  let h1 = 2166136261, h2 = 33554467;
  const s = String(raw || "");
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ (c + i), 2654435761);
  }
  return (h1 >>> 0).toString(36).padStart(6, "0").slice(0, 6) + (h2 >>> 0).toString(36).padStart(6, "0").slice(0, 6);
}

function getVipLivingHomeRoomCode_() {
  if (typeof cloudSession === "object" && cloudSession && cloudSession.livingRoomHash) {
    return "vip_living_" + String(cloudSession.livingRoomHash).trim().slice(0, 16);
  }
  const rawFk = (typeof cloudSession === "object" && cloudSession && cloudSession.familyKey) ? String(cloudSession.familyKey).trim().toLowerCase() : "";
  const fk = rawFk || "local_demo";
  return "vip_living_" + hashVipString12_("sanrio_vip_cottage_v1::" + fk);
}

function getVipLivingRoomCode_() {
  if (_vipLivingVisitTarget && _vipLivingVisitTarget.roomCode) return _vipLivingVisitTarget.roomCode;
  return getVipLivingHomeRoomCode_();
}

function isVipLivingVisitor_() {
  return !!(_vipLivingVisitTarget && _vipLivingVisitTarget.roomCode && _vipLivingVisitTarget.roomCode !== getVipLivingHomeRoomCode_());
}

function getVipLivingActorPath_() {
  const myId = getVipLivingMyId_();
  return isVipLivingVisitor_() ? `visitors/${myId}` : `members/${myId}`;
}

function isVipLivingAnyHostOnline_() {
  const d = _vipLivingData || {};
  const now = Date.now();
  return Object.values(d.members || {}).some(m => m && (now - (m.lastSeen || 0)) < 45000);
}

function cleanupVipLivingVisitorPresence_() {
  if (!isVipLivingVisitor_()) return;
  const code = getVipLivingRoomCode_();
  const myId = getVipLivingMyId_();
  if (typeof fbReq === "function") {
    fbReq("DELETE", `rooms/${code}/visitors/${myId}`).catch(() => {});
  }
}

let _vipLivingDeviceIdMem = "";
function getVipLivingMyId_() {
  if (_vipLivingDeviceIdMem) return _vipLivingDeviceIdMem;
  const key = "sanrio_rpg_vip_device_id";
  const genId = () => "u_" + (Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).replace(/[^A-Za-z0-9]/g, "").slice(0, 8).padEnd(8, "0");
  try {
    let id = String(localStorage.getItem(key) || "").trim();
    if (!/^u_[A-Za-z0-9]{8}$/.test(id)) {
      id = genId();
      localStorage.setItem(key, id);
    }
    _vipLivingDeviceIdMem = id;
    return id;
  } catch (e) {
    _vipLivingDeviceIdMem = genId();
    return _vipLivingDeviceIdMem;
  }
}

function ensureVipLivingLocal_() {
  if (!state) return { myId: "u_guest", nick: "小冒險家", hero: "purin", petId: "", mood: "✨ 開心中", claimedHarvests: [], lastGachaDate: "" };
  if (!state.vipLivingLocal || typeof state.vipLivingLocal !== "object") {
    const ownedP = Object.keys(state.ownedMiniPets || {}).filter(k => (state.ownedMiniPets[k] || 0) > 0);
    const uname = (typeof cloudSession === "object" && cloudSession && cloudSession.username) ? String(cloudSession.username).trim().slice(0, 10) : "小冒險家";
    state.vipLivingLocal = {
      myId: "u_" + Math.random().toString(36).slice(2, 10),
      nick: uname || "小冒險家",
      hero: state.hero || "purin",
      petId: ownedP[0] || "",
      mood: "✨ 開心中",
      claimedHarvests: [],
      lastGachaDate: ""
    };
  }
  const loc = state.vipLivingLocal;
  if (!Array.isArray(loc.claimedHarvests)) loc.claimedHarvests = [];
  return loc;
}

function getDefaultVipLivingData_() {
  return {
    members: {},
    visitors: {},
    inviteCode: "",
    inviteVer: 1,
    chalkboard: [{ by: "🍮 布丁狗", text: "歡迎來到家庭共用 VIP 客廳！點地板就能散步喔～", ts: Date.now() }],
    snack: null,
    wallArts: [null, null],
    wheel: { mode: "dinner", customItems: VIP_LIVING_WHEEL_MODES.dinner.items.slice(), result: "", by: "", ts: 0, bets: {} },
    jar: { stars: 3, treesLit: 0, harvestId: 0, harvestBy: "", logs: [] },
    wishes: {},
    partyTs: 0,
    basketTs: 0
  };
}

async function syncVipLivingFromCloud_() {
  const code = getVipLivingRoomCode_();
  if (typeof fbReq !== "function") {
    if (!_vipLivingData) _vipLivingData = getDefaultVipLivingData_();
    return _vipLivingData;
  }
  try {
    const remote = await fbReq("GET", `rooms/${code}`);
    if (remote && typeof remote === "object") {
      const base = getDefaultVipLivingData_();
      _vipLivingData = {
        ...base,
        ...remote,
        members: (remote.members && typeof remote.members === "object") ? remote.members : {},
        visitors: (remote.visitors && typeof remote.visitors === "object") ? remote.visitors : {},
        chalkboard: Array.isArray(remote.chalkboard) ? remote.chalkboard : base.chalkboard,
        wallArts: Array.isArray(remote.wallArts) ? remote.wallArts : [null, null],
        wheel: { ...base.wheel, ...(remote.wheel || {}) },
        jar: { ...base.jar, ...(remote.jar || {}), logs: Array.isArray(remote.jar && remote.jar.logs) ? remote.jar.logs : [] },
        wishes: (remote.wishes && typeof remote.wishes === "object") ? remote.wishes : {}
      };
    } else if (!_vipLivingData) {
      _vipLivingData = getDefaultVipLivingData_();
      await fbReq("PUT", `rooms/${code}`, _vipLivingData).catch(() => {});
    }
  } catch (e) {
    if (!_vipLivingData) _vipLivingData = getDefaultVipLivingData_();
  }
  return _vipLivingData;
}

async function patchVipLivingPath_(subPath, val) {
  const code = getVipLivingRoomCode_();
  if (typeof fbReq !== "function") return;
  try {
    await fbReq("PUT", `rooms/${code}/${subPath}`, val);
  } catch (e) {}
}

function getVipLivingMyMemberObj_() {
  const loc = ensureVipLivingLocal_();
  const myId = getVipLivingMyId_();
  const d = _vipLivingData || getDefaultVipLivingData_();
  const srcBucket = isVipLivingVisitor_() ? (d.visitors || {}) : (d.members || {});
  const existing = srcBucket[myId] || null;
  const colorIdx = existing && typeof existing.colorIdx === "number"
    ? existing.colorIdx
    : (Object.keys(d.members || {}).length % VIP_LIVING_COLORS.length);
  // Safe default spawn spots away from center coffee table
  const safeSpawns = [{ x: 25, b: 8 }, { x: 66, b: 10 }, { x: 35, b: 6 }, { x: 74, b: 12 }];
  const sp = safeSpawns[colorIdx % safeSpawns.length];
  let initX = existing ? existing.x : sp.x;
  let initB = existing ? existing.b : sp.b;
  if (existing && Math.abs(initX - 46) < 2 && Math.abs(initB - 12) < 2) {
    initX = sp.x; initB = sp.b; // migrate old center-table default cleanly
  }
  return {
    id: myId,
    nick: loc.nick || "小冒險家",
    hero: loc.hero || "purin",
    petId: loc.petId || "",
    mood: loc.mood || "✨ 開心中",
    colorIdx,
    x: initX,
    b: initB,
    face: existing ? existing.face : 1,
    petX: existing ? existing.petX : Math.min(88, initX + 9),
    petB: existing ? existing.petB : Math.max(3, initB - 1),
    pose: existing ? (existing.pose || "stand") : "stand",
    petPose: existing ? (existing.petPose || "stand") : "stand",
    bubble: existing ? existing.bubble : "",
    bubbleTs: existing ? existing.bubbleTs : 0,
    crownUntil: existing ? (existing.crownUntil || 0) : 0,
    lastSeen: Date.now()
  };
}

function addVipLivingJarStar_(reasonTxt) {
  if (!_vipLivingData) return;
  const jar = _vipLivingData.jar;
  jar.stars = Math.min(VIP_LIVING_JAR_MAX, (Number(jar.stars) || 0) + 1);
  jar.logs = [{ text: reasonTxt, ts: Date.now() }, ...(jar.logs || [])].slice(0, 8);
  patchVipLivingPath_("jar", jar);
}

function pushVipLivingChalkboard_(by, text) {
  if (!_vipLivingData) return;
  const next = [{ by, text: String(text || "").slice(0, 48), ts: Date.now() }, ...(_vipLivingData.chalkboard || [])].slice(0, 5);
  _vipLivingData.chalkboard = next;
  patchVipLivingPath_("chalkboard", next);
}

function spawnVipLivingFxBurst_(leftPct, topPct, icons, count = 4) {
  const stg = document.getElementById("vip-living-stage");
  if (!stg) return;
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const sp = document.createElement("span");
      sp.className = "vl-fx-float";
      sp.textContent = icons[i % icons.length];
      sp.style.left = `${(leftPct + (Math.random() * 8 - 4)).toFixed(1)}%`;
      sp.style.top = `${(topPct + (Math.random() * 4 - 2)).toFixed(1)}%`;
      stg.appendChild(sp);
      setTimeout(() => sp.remove(), 1750);
    }, i * 240);
  }
}

function triggerVipLivingPetalRain_(count = 14) {
  const stg = document.getElementById("vip-living-stage");
  if (!stg) return;
  const syms = ["🌸", "✨", "⭐", "🎉", "💖"];
  for (let i = 0; i < count; i++) {
    const sp = document.createElement("span");
    sp.className = "vl-petal";
    sp.textContent = syms[i % syms.length];
    sp.style.left = `${(5 + Math.random() * 88).toFixed(1)}%`;
    sp.style.fontSize = `${13 + (i % 3) * 4}px`;
    sp.style.animationDelay = `${(i * 0.14).toFixed(2)}s`;
    stg.appendChild(sp);
    setTimeout(() => sp.remove(), 3200);
  }
}

function stopVipLivingTimers_() {
  if (_vipLivingPollTimer) { clearInterval(_vipLivingPollTimer); _vipLivingPollTimer = null; }
  if (_vipLivingIdleTimer) { clearInterval(_vipLivingIdleTimer); _vipLivingIdleTimer = null; }
  document.querySelectorAll("#vip-living-stage .vl-actor, #vip-living-stage .vl-pet").forEach(el => {
    if (el._wT) { clearTimeout(el._wT); el._wT = null; }
    if (el._wDelayT) { clearTimeout(el._wDelayT); el._wDelayT = null; }
  });
}

function closeVipLivingRoomModal() {
  cleanupVipLivingVisitorPresence_();
  _vipLivingVisitTarget = null;
  stopVipLivingTimers_();
  const ov = document.getElementById("vip-living-overlay");
  if (ov) ov.remove();
  if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  _vipLivingPureMode = false;
  saveState();
  if (typeof openShopAndCottageModal === "function") openShopAndCottageModal();
}

async function openVipLivingRoomModal() {
  if (typeof isOnlineVipAllowed === "function" && !isOnlineVipAllowed()) return;
  ensureVipGalleryStyles_();
  ensureVipLivingStyles_();
  ensureVipLivingLocal_();
  if (typeof stopCottageWalk === "function") stopCottageWalk();
  if (typeof closeModal === "function") closeModal(true);

  await syncVipLivingFromCloud_();
  const myId = getVipLivingMyId_();
  const me = getVipLivingMyMemberObj_();
  if (isVipLivingVisitor_()) {
    me.isVisitor = true;
    if (!_vipLivingData.visitors) _vipLivingData.visitors = {};
    _vipLivingData.visitors[myId] = me;
    patchVipLivingPath_(`visitors/${myId}`, me);
  } else {
    me.isVisitor = false;
    _vipLivingData.members[myId] = me;
    patchVipLivingPath_(`members/${myId}`, me);
  }

  renderVipLivingOverlay_();

  const loc = ensureVipLivingLocal_();
  const curH = Number((_vipLivingData.jar && _vipLivingData.jar.harvestId) || 0);
  if (curH > 0 && !loc.claimedHarvests.includes(curH)) {
    setTimeout(() => {
      triggerVipLivingPetalRain_(12);
      setVipLivingSelfBubble_(`✨ 第 ${curH} 棵星光樹開花了！快去樹下領果實！`);
    }, 350);
  }

  stopVipLivingTimers_();
  _vipLivingPollTimer = setInterval(async () => {
    if (!document.getElementById("vip-living-overlay")) { stopVipLivingTimers_(); return; }
    // Avoid disrupting input focus when user is typing in chat box
    const activeEl = document.activeElement;
    const isTyping = activeEl && activeEl.id === "vl-chat-input";
    const prevParty = (_vipLivingData && _vipLivingData.partyTs) || 0;
    await syncVipLivingFromCloud_();
    const bucket = isVipLivingVisitor_() ? (_vipLivingData.visitors || {}) : (_vipLivingData.members || {});
    const myNow = bucket[myId];
    if (myNow) {
      myNow.lastSeen = Date.now();
      patchVipLivingPath_(`${getVipLivingActorPath_()}/lastSeen`, myNow.lastSeen);
    }
    if (!isTyping) renderVipLivingOverlay_();
    if ((_vipLivingData.partyTs || 0) > prevParty) {
      triggerVipLivingPetalRain_(14);
      document.querySelectorAll("#vip-living-stage .vl-actor").forEach(el => {
        el.classList.remove("vl-party-hop");
        void el.offsetWidth;
        el.classList.add("vl-party-hop");
      });
    }
  }, 5000);

  _vipLivingIdleTimer = setInterval(() => {
    if (!document.getElementById("vip-living-overlay") || !_vipLivingData) return;
    const now = Date.now();
    const offlines = Object.values(_vipLivingData.members || {}).filter(m => m && m.id !== myId && (now - (m.lastSeen || 0)) >= 45000);
    if (!offlines.length || Math.random() < 0.30) return;
    const m = offlines[Math.floor(Math.random() * offlines.length)];
    const spots = [{ x: 12, b: 25, pose: "lounge" }, { x: 32, b: 21, pose: "sit" }, { x: 63, b: 7, pose: "sit" }, { x: 81, b: 22, pose: "lounge" }, { x: 26, b: 8, pose: "stand" }];
    const pick = spots[Math.floor(Math.random() * spots.length)];
    const prevX = Number(m.x || 25), prevB = Number(m.b || 8);
    const dist = Math.hypot(pick.x - prevX, (pick.b - prevB) * 1.2);
    const durSec = Math.max(2.2, Math.min(4.8, dist / 5.0));
    const durMs = Math.round(durSec * 1000);
    m.face = pick.x >= prevX ? 1 : -1;
    m.x = pick.x; m.b = pick.b; m.pose = pick.pose;
    const el = document.querySelector(`#vip-living-stage .vl-actor[data-vl-member="${CSS.escape(m.id)}"]`);
    if (el) {
      el.style.transition = `left ${durSec.toFixed(2)}s ease-in-out, bottom ${durSec.toFixed(2)}s ease-in-out`;
      el.classList.add("vl-walking");
      el.style.left = `${m.x}%`;
      el.style.bottom = `${m.b}%`;
      el.style.zIndex = String(Math.max(18, Math.round(46 - m.b)));
      const fb = el.querySelector(".vl-flip-box");
      if (fb) fb.style.transform = `scaleX(${m.face})`;
      clearTimeout(el._wT);
      el._wT = setTimeout(() => {
        if (!el) return;
        el.classList.remove("vl-walking");
        const pb = el.querySelector(".vl-pose-box");
        if (pb) pb.className = `vl-pose-box relative w-full h-full vl-pose-${m.pose}`;
      }, durMs + 40);
    }
  }, 7500);
}

function setVipLivingSelfBubble_(txt) {
  if (!_vipLivingData) return;
  const myId = getVipLivingMyId_();
  const isVis = isVipLivingVisitor_();
  const bucket = isVis ? (_vipLivingData.visitors = _vipLivingData.visitors || {}) : _vipLivingData.members;
  const me = bucket[myId] || getVipLivingMyMemberObj_();
  me.isVisitor = isVis;
  me.bubble = String(txt || "").slice(0, 26);
  me.bubbleTs = Date.now();
  me.lastSeen = Date.now();
  bucket[myId] = me;
  patchVipLivingPath_(getVipLivingActorPath_(), me);
  // Update bubble DOM smoothly without snapping walking CSS transitions!
  const actorEl = document.querySelector(`#vip-living-stage .vl-actor[data-vl-member="${CSS.escape(myId)}"]`);
  if (actorEl) {
    let bEl = actorEl.querySelector(".vl-bubble");
    if (!bEl) {
      bEl = document.createElement("div");
      bEl.className = "vl-bubble";
      actorEl.prepend(bEl);
    }
    bEl.textContent = me.bubble;
    clearTimeout(bEl._hideT);
    bEl._hideT = setTimeout(() => { if (bEl && bEl.parentNode) bEl.remove(); }, 6000);
  } else {
    renderVipLivingOverlay_();
  }
}

function moveVipLivingSelfTo_(xPct, bPct, pose = "stand", petOnly = false) {
  if (!_vipLivingData) return;
  const myId = getVipLivingMyId_();
  const isVisM = isVipLivingVisitor_();
  const myBucket = isVisM
    ? (_vipLivingData.visitors = _vipLivingData.visitors || {})
    : (_vipLivingData.members = _vipLivingData.members || {});
  const me = myBucket[myId] || getVipLivingMyMemberObj_();
  const cx = Math.max(4, Math.min(88, Number(xPct.toFixed(1))));
  const cb = Math.max(3, Math.min(28, Number(bPct.toFixed(1))));
  const actorEl = document.querySelector(`#vip-living-stage .vl-actor[data-vl-member="${CSS.escape(myId)}"]`);
  const petEl = document.querySelector(`#vip-living-stage .vl-pet[data-vl-pet-id="${CSS.escape(myId)}"]`);

  if (petOnly) {
    const prevPX = Number(me.petX || 34), prevPB = Number(me.petB || 7);
    const pDist = Math.hypot(cx - prevPX, (cb - prevPB) * 1.2);
    const pDurSec = Math.max(1.6, Math.min(4.2, pDist / 6.8));
    const pDurMs = Math.round(pDurSec * 1000);
    me.petX = cx;
    me.petB = cb;
    me.petPose = pose || "sleep";
    if (petEl) {
      clearTimeout(petEl._wDelayT);
      petEl._wDelayT = null;
      petEl.style.transition = `left ${pDurSec.toFixed(2)}s ease-in-out, bottom ${pDurSec.toFixed(2)}s ease-in-out`;
      petEl.classList.add("vl-walking");
      petEl.style.left = `${cx}%`;
      petEl.style.bottom = `${cb}%`;
      petEl.style.zIndex = String(Math.max(17, Math.round(45 - cb)));
      clearTimeout(petEl._wT);
      petEl._wT = setTimeout(() => {
        if (!petEl || !petEl.isConnected) return;
        petEl.classList.remove("vl-walking");
        const pAnim = petEl.querySelector(".vl-pet-anim");
        if (pAnim) pAnim.className = `vl-pet-anim relative w-full vl-pose-${me.petPose}`;
      }, pDurMs + 40);
    }
  } else {
    const prevX = Number(me.x || 25), prevB = Number(me.b || 8);
    const dist = Math.hypot(cx - prevX, (cb - prevB) * 1.2);
    const durSec = Math.max(1.5, Math.min(4.2, dist / 7.5));
    const durMs = Math.round(durSec * 1000);
    me.face = cx >= prevX ? 1 : -1;
    me.x = cx;
    me.b = cb;
    me.pose = pose || "stand";
    const px = Math.max(4, Math.min(90, Number((cx + (me.face > 0 ? -8 : 8)).toFixed(1))));
    const pb = Math.max(2, Number((cb - 1.5).toFixed(1)));
    const prevPX = Number(me.petX || 34), prevPB = Number(me.petB || 7);
    const pDist = Math.hypot(px - prevPX, (pb - prevPB) * 1.2);
    const pDurSec = Math.max(1.7, Math.min(4.4, pDist / 6.8));
    const pDurMs = Math.round(pDurSec * 1000);
    me.petX = px;
    me.petB = pb;
    me.petPose = "stand";
    if (actorEl) {
      actorEl.style.transition = `left ${durSec.toFixed(2)}s ease-in-out, bottom ${durSec.toFixed(2)}s ease-in-out`;
      actorEl.classList.add("vl-walking");
      actorEl.style.left = `${cx}%`;
      actorEl.style.bottom = `${cb}%`;
      actorEl.style.zIndex = String(Math.max(18, Math.round(46 - cb)));
      const flipBox = actorEl.querySelector(".vl-flip-box");
      if (flipBox) flipBox.style.transform = `scaleX(${me.face})`;
      clearTimeout(actorEl._wT);
      actorEl._wT = setTimeout(() => {
        if (!actorEl || !actorEl.isConnected) return;
        actorEl.classList.remove("vl-walking");
        const poseBox = actorEl.querySelector(".vl-pose-box");
        if (poseBox) poseBox.className = `vl-pose-box relative w-full h-full vl-pose-${me.pose}`;
      }, durMs + 40);
    }
    if (petEl) {
      clearTimeout(petEl._wDelayT);
      petEl._wDelayT = setTimeout(() => {
        if (!petEl || !petEl.isConnected) return;
        petEl._wDelayT = null;
        petEl.style.transition = `left ${pDurSec.toFixed(2)}s ease-in-out, bottom ${pDurSec.toFixed(2)}s ease-in-out`;
        petEl.classList.add("vl-walking");
        petEl.style.left = `${px}%`;
        petEl.style.bottom = `${pb}%`;
        petEl.style.zIndex = String(Math.max(17, Math.round(45 - pb)));
        clearTimeout(petEl._wT);
        petEl._wT = setTimeout(() => {
          if (!petEl || !petEl.isConnected) return;
          petEl.classList.remove("vl-walking");
          const pAnim = petEl.querySelector(".vl-pet-anim");
          if (pAnim) pAnim.className = "vl-pet-anim relative w-full vl-pose-stand";
        }, pDurMs + 40);
      }, 320);
    }
  }
  me.lastSeen = Date.now();
  me.isVisitor = isVisM;
  myBucket[myId] = me;
  patchVipLivingPath_(getVipLivingActorPath_(), me);
}

function renderVipLivingOverlay_() {
  const d = _vipLivingData || getDefaultVipLivingData_();
  const myId = getVipLivingMyId_();
  const loc = ensureVipLivingLocal_();
  const now = Date.now();
  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || ""));
  const isVisitor = isVipLivingVisitor_();
  const hostList = Object.values(d.members || {}).slice(0, 4);
  const onlineVisitors = Object.values(d.visitors || {}).filter(v => v && ((now - (v.lastSeen || 0)) < 45000 || v.id === myId)).slice(0, 2).map(v => ({ ...v, isVisitor: true }));
  const membersList = [...hostList, ...onlineVisitors];
  const jarStars = Number((d.jar && d.jar.stars) || 0);
  const jarFull = jarStars >= VIP_LIVING_JAR_MAX;
  const curHarvestId = Number((d.jar && d.jar.harvestId) || 0);
  const hasUnclaimedFruit = !isVisitor && curHarvestId > 0 && !loc.claimedHarvests.includes(curHarvestId);

  const actorsHtml = membersList.map((m, idx) => {
    const col = VIP_LIVING_COLORS[(m.colorIdx || 0) % VIP_LIVING_COLORS.length];
    const isOnline = (now - (m.lastSeen || 0)) < 45000 || m.id === myId;
    const isMe = m.id === myId;
    const showBubble = m.bubble && (now - (m.bubbleTs || 0)) < 6500;
    const hasCrown = (m.crownUntil || 0) > now;
    const body = (typeof renderHeroLayersHtml === "function") ? renderHeroLayersHtml(m.hero || "purin", null, { mode: "partner" }) : "";
    const z = Math.max(18, Math.round(46 - (m.b || 10)));
    const ringStyle = isMe ? `box-shadow:0 0 0 3px ${col.ring}; border-radius:9999px;` : "";
    const poseCls = `vl-pose-${m.pose || "stand"}`;
    const delay = (idx * 0.45).toFixed(2);
    let petHtml = "";
    if (m.petId && typeof MINI_PETS !== "undefined") {
      const pObj = MINI_PETS.find(p => p.id === m.petId);
      if (pObj) {
        const pNm = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(pObj) : pObj.name;
        const pz = Math.max(17, Math.round(45 - (m.petB || 8)));
        const pPoseCls = `vl-pose-${m.petPose || "stand"}`;
        petHtml = `
          <div data-vl-pet-id="${esc(m.id)}" data-vl-pet-owner="${esc(m.nick)}" data-vl-pet-name="${esc(pNm)}" class="vl-pet" style="left:${m.petX || 34}%; bottom:${m.petB || 7}%; width:8.6%; z-index:${pz};">
            <div class="vip-shadow"></div>
            <span class="vl-tag" style="background:${col.bg}; border-color:${col.bd}; color:${col.tx}; font-size:8.5px; top:-14px;">${esc(pNm)}</span>
            <div class="vl-pet-anim relative w-full ${pPoseCls}" style="animation-delay:${delay}s;">
              <img src="${pObj.img}" class="w-full h-auto object-contain pointer-events-none" alt="" />
            </div>
          </div>`;
      }
    }
    return `
      <div data-vl-member="${esc(m.id)}" class="vl-actor" style="left:${m.x || 25}%; bottom:${m.b || 8}%; width:13.5%; aspect-ratio:1/1; z-index:${z};">
        <div class="vip-shadow"></div>
        ${showBubble ? `<div class="vl-bubble">${esc(m.bubble)}</div>` : ""}
        <span class="vl-tag" style="background:${m.isVisitor ? "#F3E8FF" : col.bg}; border-color:${m.isVisitor ? "#B99BE2" : col.bd}; color:${m.isVisitor ? "#4C2A78" : col.tx};">${m.isVisitor ? "🎈訪客 " : (isMe ? "★" : "")}${isOnline ? "🟢" : "💤"}${hasCrown ? "🔮" : ""}${esc(m.nick)}</span>
        <div class="vl-flip-box relative w-full h-full" style="${ringStyle} transform:scaleX(${m.face || 1});">
          <div class="vl-pose-box relative w-full h-full ${poseCls}" style="animation-delay:${delay}s;">${body}</div>
        </div>
      </div>
      ${petHtml}`;
  }).join("");

  const hotspotsHtml = VIP_LIVING_HOTSPOTS.map(h => `<button type="button" data-vl-hs="${h.id}" title="${h.label}" class="vl-hotspot" style="left:${h.l}%; top:${h.t}%; width:${h.w}%; height:${h.h}%;"></button>`).join("");

  const jarBadgeHtml = `<div style="position:absolute; left:70.5%; top:44%; z-index:16; pointer-events:none; background:rgba(255,253,249,0.95);" class="px-1.5 py-0.5 rounded-full border border-[#E5B05A] text-[9.5px] font-black text-[#6E3B09] shadow-xs ${jarFull ? "vl-jar-ready" : ""}">✨${jarStars}/${VIP_LIVING_JAR_MAX}</div>`;
  const fruitPinHtml = hasUnclaimedFruit ? `<button id="vl-btn-claim-fruit" type="button" style="position:absolute; left:63%; top:48%; z-index:30;" class="sanrio-btn px-2 py-0.5 rounded-full bg-gradient-to-r from-[#FFF0C8] to-[#FAD9E6] border-2 border-[#E5B05A] text-[#6E3B09] text-[10px] font-black shadow animate-bounce">🍎 領果實</button>` : "";
  const snackPinHtml = (d.snack && d.snack.icon) ? `<div style="position:absolute; left:47.5%; top:65%; z-index:16; pointer-events:none;" class="text-lg drop-shadow">${esc(d.snack.icon)}</div>` : "";
  const latestNews = (d.chalkboard && d.chalkboard[0]) ? `${d.chalkboard[0].by}：${d.chalkboard[0].text}` : "點地板走動，或直接點客廳裡的鋼琴、轉盤、星光罐互動吧！";

  let ov = document.getElementById("vip-living-overlay");
  if (!ov) {
    ov = document.createElement("div");
    ov.id = "vip-living-overlay";
    document.body.appendChild(ov);
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  }
  ov.className = _vipLivingPureMode ? "vip-pure-on" : "";
  ov.innerHTML = `
    <div id="vip-living-stage-outer">
      <div id="vip-living-stage">
        <img src="${VIP_LIVING_BG}" class="w-full h-full object-cover pointer-events-none select-none" alt="家庭共用 VIP 客廳" />
        ${hotspotsHtml}
        ${jarBadgeHtml}
        ${snackPinHtml}
        ${fruitPinHtml}
        ${actorsHtml}
        <div class="vip-top-bar">
          <button id="vl-btn-back" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white/95 border border-amber-200 text-[#5C3A1E] text-xs font-black shadow-sm">← 返回</button>
          ${isVisitor
            ? `<button id="vl-btn-go-home" type="button" class="sanrio-btn px-2.5 py-1 rounded-full border border-[#B99BE2] text-[#4C2A78] text-[11px] font-black shadow-sm" style="background:rgba(243,232,255,0.95);">🎈 參觀中（點我回家）</button>`
            : `<button id="vl-switch-personal" type="button" class="sanrio-btn px-2.5 py-1 rounded-full border border-[#E5B05A] text-[#6E3B09] text-[11px] font-black shadow-sm" style="background:rgba(255,240,200,0.95);">🏡 專屬客廳 ⇄ 🏛️ 個人展間</button>`}
          <button id="vl-btn-pure" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white/95 border border-amber-200 text-[#5C3A1E] text-xs font-black shadow-sm">${_vipLivingPureMode ? "👁️ 顯示面板" : "👁️ 純淨欣賞"}</button>
        </div>
      </div>
    </div>
    ${!_vipLivingPureMode ? `
      <div id="vip-living-panel" class="space-y-2 max-w-2xl mx-auto w-full">
        <div class="flex items-center justify-between gap-1.5 overflow-x-auto pb-0.5">
          <div class="flex items-center gap-1.5 shrink-0">
            ${membersList.map(m => {
              const col = VIP_LIVING_COLORS[(m.colorIdx || 0) % VIP_LIVING_COLORS.length];
              const on = (now - (m.lastSeen || 0)) < 45000 || m.id === myId;
              return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-black whitespace-nowrap" style="background:${col.bg}; border-color:${col.bd}; color:${col.tx};">${on ? "🟢" : "💤"}${esc(m.nick)} <span class="opacity-75 font-bold">${esc(m.mood || "")}</span></span>`;
            }).join("")}
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button id="vl-btn-visit" type="button" class="sanrio-btn px-2 py-1 rounded-full bg-[#F3E8FF] border border-[#B99BE2] text-[#4C2A78] text-[11px] font-black">🚪 串門子</button>
            ${!isVisitor ? `<button id="vl-btn-invite" type="button" class="sanrio-btn px-2 py-1 rounded-full bg-[#FFF6DA] border border-[#E5B85B] text-[#6E450A] text-[11px] font-black">🔑 暗號</button>` : ""}
            <button id="vl-btn-me" type="button" class="sanrio-btn px-2 py-1 rounded-full bg-white border border-amber-300 text-amber-900 text-[11px] font-black">🐾 我的</button>
          </div>
        </div>

        <button id="vl-btn-chalk-bar" type="button" class="w-full text-left px-3 py-1.5 rounded-xl bg-[#FAF4EB] border border-[#E8D7C0] text-xs font-bold text-[#5C3A1E] truncate">
          📋 ${esc(latestNews)}
        </button>

        <div class="flex items-center gap-1.5 flex-wrap">
          ${["👋 嗨！", "💖 抱抱", "👏 拍拍手", "😂 笑翻"].map(st => `<button type="button" data-vl-stk="${st}" class="vl-stk-btn sanrio-btn px-2 py-1 rounded-full bg-white border border-pink-200 text-[#7A2044] text-[11px] font-black">${st}</button>`).join("")}
          <button id="vl-btn-party-hop" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-gradient-to-r from-[#FFF0C8] to-[#FAD9E6] border border-[#E5B05A] text-[#6E3B09] text-[11px] font-black">🎉 全員派對</button>
        </div>

        <div class="flex items-center gap-1.5">
          <input id="vl-chat-input" type="text" maxlength="24" placeholder="說句悄悄話冒在頭頂..." class="flex-1 px-3 py-1.5 rounded-full bg-white border-2 border-[#E8D7C0] text-xs font-bold text-stone-700 focus:outline-none focus:border-pink-300" />
          <button id="vl-chat-send" type="button" class="sanrio-btn px-3.5 py-1.5 rounded-full bg-[#FCE1EC] border border-[#E5A7BE] text-[#7A2044] text-xs font-black">送出</button>
        </div>

        <div class="grid grid-cols-4 gap-1.5 pt-0.5">
          <button id="vl-qk-wheel" type="button" class="sanrio-btn py-2 px-1 rounded-2xl bg-[#FFF6DA] border-2 border-[#E5B85B] text-[#6E450A] text-xs font-black text-center">🎡 轉盤</button>
          <button id="vl-qk-jar"   type="button" class="sanrio-btn py-2 px-1 rounded-2xl bg-[#F4EEFD] border-2 border-[#C7A4E0] text-[#4E2A70] text-xs font-black text-center">🌟 星光罐</button>
          <button id="vl-qk-snack" type="button" class="sanrio-btn py-2 px-1 rounded-2xl bg-[#FCEBF2] border-2 border-[#E5A7BE] text-[#7A2044] text-xs font-black text-center">🍰 點心盤</button>
          <button id="vl-qk-party" type="button" class="sanrio-btn py-2 px-1 rounded-2xl bg-[#D9F3E6] border-2 border-[#8CCFB0] text-[#16543E] text-xs font-black text-center">🎮 開派對</button>
        </div>

        <div class="grid grid-cols-4 gap-1.5">
          <button type="button" data-vl-act="piano"    class="vl-act-btn sanrio-btn py-1.5 px-1 rounded-xl bg-white border border-[#E8D7C0] text-[#5C3A1E] text-[11px] font-black">🎹 彈鋼琴</button>
          <button type="button" data-vl-act="sofa"     class="vl-act-btn sanrio-btn py-1.5 px-1 rounded-xl bg-white border border-[#E8D7C0] text-[#5C3A1E] text-[11px] font-black">🛋️ 坐沙發</button>
          <button type="button" data-vl-act="win_right" class="vl-act-btn sanrio-btn py-1.5 px-1 rounded-xl bg-white border border-[#E8D7C0] text-[#5C3A1E] text-[11px] font-black">🌤️ 躺窗邊</button>
          <button type="button" data-vl-act="pet_bed"  class="vl-act-btn sanrio-btn py-1.5 px-1 rounded-xl bg-white border border-[#E8D7C0] text-[#5C3A1E] text-[11px] font-black">🐾 寵睡窩</button>
        </div>
      </div>` : ""}
  `;

  bindVipLivingEvents_(ov);
}

function bindVipLivingEvents_(ov) {
  const backBtn = document.getElementById("vl-btn-back");
  if (backBtn) backBtn.addEventListener("click", () => { SFX.click(); closeVipLivingRoomModal(); });

  const goHomeBtn = document.getElementById("vl-btn-go-home");
  if (goHomeBtn) goHomeBtn.addEventListener("click", () => {
    SFX.click();
    cleanupVipLivingVisitorPresence_();
    _vipLivingVisitTarget = null;
    _vipLivingData = null;
    openVipLivingRoomModal();
  });

  const visitBtn = document.getElementById("vl-btn-visit");
  if (visitBtn) visitBtn.addEventListener("click", () => { SFX.click(); openVipLivingVisitModal_(); });

  const invBtn = document.getElementById("vl-btn-invite");
  if (invBtn) invBtn.addEventListener("click", () => { SFX.click(); openVipLivingInviteModal_(); });

  const swPer = document.getElementById("vl-switch-personal");
  if (swPer) swPer.addEventListener("click", () => {
    SFX.click();
    stopVipLivingTimers_();
    ov.remove();
    if (typeof openVipGalleryModal === "function") openVipGalleryModal();
  });

  const pureBtn = document.getElementById("vl-btn-pure");
  if (pureBtn) pureBtn.addEventListener("click", () => { SFX.click(); _vipLivingPureMode = !_vipLivingPureMode; renderVipLivingOverlay_(); });

  const stage = document.getElementById("vip-living-stage");
  if (stage) {
    stage.addEventListener("click", (e) => {
      if (e.target.closest("button, .vl-actor, .vl-pet, .vip-top-bar")) return;
      const r = stage.getBoundingClientRect();
      const xPct = ((e.clientX - r.left) / r.width) * 100 - 6.5;
      const bPct = ((r.bottom - e.clientY) / r.height) * 100 - 3;
      if (bPct > 30) return;
      SFX.click();
      moveVipLivingSelfTo_(xPct, bPct, "stand", false);
    });
  }

  ov.querySelectorAll(".vl-hotspot").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const hid = btn.getAttribute("data-vl-hs");
      const hs = VIP_LIVING_HOTSPOTS.find(x => x.id === hid);
      if (hs) handleVipLivingHotspot_(hs);
    });
  });

  ov.querySelectorAll(".vl-act-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const hid = btn.getAttribute("data-vl-act");
      const hs = VIP_LIVING_HOTSPOTS.find(x => x.id === hid);
      if (hs) handleVipLivingHotspot_(hs);
    });
  });

  ov.querySelectorAll(".vl-actor").forEach(el => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      const mid = el.getAttribute("data-vl-member");
      const m = _vipLivingData && _vipLivingData.members && _vipLivingData.members[mid];
      SFX.petBoop();
      el.classList.remove("vl-party-hop");
      void el.offsetWidth;
      el.classList.add("vl-party-hop");
      const r = el.style;
      spawnVipLivingFxBurst_(parseFloat(r.left) + 6, 85 - parseFloat(r.bottom), ["💖", "✨"], 2);
      if (m && mid !== getVipLivingMyId_()) setVipLivingSelfBubble_(`🙌 跟 ${m.nick} 擊掌！`);
      else setVipLivingSelfBubble_("✨ 今天也在客廳好開心！");
    });
  });

  ov.querySelectorAll(".vl-pet").forEach(el => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      SFX.petBoop();
      el.classList.remove("vl-party-hop");
      void el.offsetWidth;
      el.classList.add("vl-party-hop");
      const own = el.getAttribute("data-vl-pet-owner") || "";
      const pnm = el.getAttribute("data-vl-pet-name") || "小寵";
      setVipLivingSelfBubble_(`🐾 ${own}的${pnm}：汪！好喜歡這裡！`);
    });
  });

  const frBtn = document.getElementById("vl-btn-claim-fruit");
  if (frBtn) frBtn.addEventListener("click", (e) => { e.stopPropagation(); openVipLivingJarModal_(); });

  const meBtn = document.getElementById("vl-btn-me");
  if (meBtn) meBtn.addEventListener("click", () => { SFX.click(); openVipLivingProfileModal_(); });

  const chkBar = document.getElementById("vl-btn-chalk-bar");
  if (chkBar) chkBar.addEventListener("click", () => { SFX.click(); openVipLivingChalkboardModal_(); });

  ov.querySelectorAll(".vl-stk-btn").forEach(b => b.addEventListener("click", () => {
    SFX.petBoop();
    setVipLivingSelfBubble_(b.getAttribute("data-vl-stk"));
  }));

  const pHop = document.getElementById("vl-btn-party-hop");
  if (pHop) pHop.addEventListener("click", () => {
    SFX.win();
    _vipLivingData.partyTs = Date.now();
    patchVipLivingPath_("partyTs", _vipLivingData.partyTs);
    triggerVipLivingPetalRain_(14);
    setVipLivingSelfBubble_("🎉 全員派對時間！");
    document.querySelectorAll("#vip-living-stage .vl-actor").forEach(el => {
      el.classList.remove("vl-party-hop");
      void el.offsetWidth;
      el.classList.add("vl-party-hop");
    });
  });

  const cSend = document.getElementById("vl-chat-send");
  const cInp = document.getElementById("vl-chat-input");
  const doSend = () => {
    if (!cInp) return;
    const t = cInp.value.trim();
    if (!t) return;
    SFX.click();
    cInp.value = "";
    setVipLivingSelfBubble_(t);
  };
  if (cSend) cSend.addEventListener("click", doSend);
  if (cInp) cInp.addEventListener("keydown", (e) => { if (e.key === "Enter") doSend(); });

  const qW = document.getElementById("vl-qk-wheel");
  if (qW) qW.addEventListener("click", () => { SFX.click(); openVipLivingWheelModal_(); });
  const qJ = document.getElementById("vl-qk-jar");
  if (qJ) qJ.addEventListener("click", () => { SFX.click(); openVipLivingJarModal_(); });
  const qS = document.getElementById("vl-qk-snack");
  if (qS) qS.addEventListener("click", () => { SFX.click(); openVipLivingSnackModal_(); });
  const qP = document.getElementById("vl-qk-party");
  if (qP) qP.addEventListener("click", () => {
    SFX.click();
    stopVipLivingTimers_();
    ov.remove();
    if (typeof openOnlinePartyLobby === "function") openOnlinePartyLobby();
    else if (typeof openShopAndCottageModal === "function") openShopAndCottageModal();
  });
}

function handleVipLivingHotspot_(hs) {
  const loc = ensureVipLivingLocal_();
  if (hs.id === "piano") {
    SFX.win();
    moveVipLivingSelfTo_(hs.standX, hs.standB, "piano");
    setVipLivingSelfBubble_("🎹 叮咚♪ 大家一起跟著節奏搖擺！");
    spawnVipLivingFxBurst_(8, 56, ["🎵", "🎶", "🎼", "✨"], 6);
    // Whole room sways together to the piano!
    document.querySelectorAll("#vip-living-stage .vl-pose-box").forEach(b => {
      const prev = b.className;
      b.className = "vl-pose-box relative w-full h-full vl-pose-piano";
      setTimeout(() => { if (b) b.className = prev; }, 3200);
    });
  } else if (hs.id === "win_left" || hs.id === "win_right") {
    SFX.click();
    moveVipLivingSelfTo_(hs.standX, hs.standB, "lounge");
    setVipLivingSelfBubble_("🌤️ 窩在窗邊曬太陽發呆好舒服～");
    spawnVipLivingFxBurst_(hs.id === "win_left" ? 15 : 85, 52, ["☀️", "💤", "✨"], 4);
  } else if (hs.id === "sofa") {
    SFX.click();
    moveVipLivingSelfTo_(hs.standX + (Math.random() * 10 - 3), hs.standB, "sit");
    setVipLivingSelfBubble_("🛋️ 靠在沙發上軟綿綿休息中 💤");
    spawnVipLivingFxBurst_(36, 54, ["💤", "💛", "✨"], 4);
  } else if (hs.id === "cushion") {
    SFX.click();
    moveVipLivingSelfTo_(hs.standX, hs.standB, "sit");
    setVipLivingSelfBubble_("🩷 懶骨頭陷進去了不想起來～");
    spawnVipLivingFxBurst_(67, 74, ["💖", "💤", "✨"], 3);
  } else if (hs.id === "pet_bed") {
    SFX.petBoop();
    moveVipLivingSelfTo_(hs.standX, hs.standB, "sleep", true);
    setVipLivingSelfBubble_("🐾 小夥伴跑進小窩捲成一團睡覺囉 💤");
    spawnVipLivingFxBurst_(16, 68, ["💤", "🐾", "💛"], 4);
  } else if (hs.id === "toys") {
    SFX.win();
    moveVipLivingSelfTo_(hs.standX, hs.standB, "play");
    setVipLivingSelfBubble_("🚂 嘟嘟～積木小火車全速出發啦！");
    spawnVipLivingFxBurst_(16, 84, ["💨", "⭐", "🚂", "✨"], 5);
  } else if (hs.id === "basket") {
    SFX.petBoop();
    moveVipLivingSelfTo_(hs.standX, hs.standB, "stand");
    const finds = ["暖呼呼小抱枕", "閃亮星光貼紙", "焦糖小餅乾", "幸運四葉草"];
    const f = finds[Math.floor(Math.random() * finds.length)];
    setVipLivingSelfBubble_(`🧺 在藤編籃翻出「${f}」✨`);
    spawnVipLivingFxBurst_(87, 74, ["🎁", "✨", "🌟"], 4);
  } else if (hs.id === "chalkboard") {
    SFX.click();
    openVipLivingChalkboardModal_();
  } else if (hs.id === "wall_art") {
    SFX.click();
    spawnVipLivingFxBurst_(34, 38, ["✨", "🖼️"], 3);
    setVipLivingSelfBubble_("🖼️ 這是我們家共用的溫馨回憶畫框！");
  } else if (hs.id === "table_snack") {
    SFX.click();
    moveVipLivingSelfTo_(hs.standX, hs.standB, "stand");
    spawnVipLivingFxBurst_(49, 62, ["🍰", "✨"], 3);
    openVipLivingSnackModal_();
  } else if (hs.id === "wheel") {
    SFX.click();
    moveVipLivingSelfTo_(hs.standX, hs.standB, "stand");
    spawnVipLivingFxBurst_(59, 55, ["🎡", "✨"], 3);
    openVipLivingWheelModal_();
  } else if (hs.id === "star_jar" || hs.id === "star_tree") {
    SFX.click();
    moveVipLivingSelfTo_(hs.standX, hs.standB, "stand");
    spawnVipLivingFxBurst_(72, 46, ["⭐", "✨", "🌟"], 5);
    openVipLivingJarModal_();
  } else if (hs.id === "gacha") {
    SFX.win();
    moveVipLivingSelfTo_(hs.standX, hs.standB, "stand");
    spawnVipLivingFxBurst_(93, 52, ["🔮", "✨", "🎉"], 4);
    const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
    const fTxt = VIP_LIVING_FORTUNES[Math.floor(Math.random() * VIP_LIVING_FORTUNES.length)];
    if (loc.lastGachaDate !== today) {
      loc.lastGachaDate = today;
      saveState();
      addVipLivingJarStar_(`${loc.nick} 抽了今日家庭運勢 (+1✨)`);
    }
    showModal("🎰 今日家庭運勢扭蛋", `<div class="text-center space-y-3 py-2"><div class="text-4xl">🔮</div><div class="p-3 rounded-2xl bg-[#FFF6DA] border-2 border-[#E5B85B] text-sm font-black text-[#6E450A] leading-relaxed">${fTxt}</div><button id="vl-m-ok" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-[#FCE1EC] border border-[#E5A7BE] text-[#7A2044] text-xs font-black">開心收下</button></div>`, false, { hideFontBtn: true });
    const ok = document.getElementById("vl-m-ok");
    if (ok) ok.addEventListener("click", () => { SFX.click(); closeModal(true); });
  }
}

function openVipLivingChalkboardModal_() {
  const d = _vipLivingData || getDefaultVipLivingData_();
  const loc = ensureVipLivingLocal_();
  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || ""));
  showModal("📋 家庭小黑板（最新 5 則）", `
    <div class="space-y-2.5 text-left">
      <div class="space-y-1.5 max-h-48 overflow-y-auto">
        ${(d.chalkboard || []).map(n => `<div class="p-2 rounded-xl bg-[#FAF4EB] border border-[#E8D7C0] text-xs font-bold text-[#5C3A1E]"><span class="font-black text-[#7A2044]">${esc(n.by)}：</span>${esc(n.text)}</div>`).join("")}
      </div>
      <div class="flex gap-1.5">
        <input id="vl-cb-inp" type="text" maxlength="44" placeholder="寫張暖心便條留給家人..." class="flex-1 px-3 py-1.5 rounded-xl bg-white border-2 border-[#E8D7C0] text-xs font-bold" />
        <button id="vl-cb-add" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-[#D9F3E6] border border-[#8CCFB0] text-[#16543E] text-xs font-black">張貼</button>
      </div>
    </div>
  `, false, { hideFontBtn: true });
  const addBtn = document.getElementById("vl-cb-add");
  if (addBtn) addBtn.addEventListener("click", () => {
    const inp = document.getElementById("vl-cb-inp");
    const txt = inp ? inp.value.trim() : "";
    if (!txt) return;
    SFX.win();
    pushVipLivingChalkboard_(loc.nick, txt);
    addVipLivingJarStar_(`${loc.nick} 在小黑板留言 (+1✨)`);
    closeModal(true);
    renderVipLivingOverlay_();
  });
}

function openVipLivingSnackModal_() {
  const d = _vipLivingData || getDefaultVipLivingData_();
  const loc = ensureVipLivingLocal_();
  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || ""));
  const cur = d.snack;
  showModal("🍰 圓桌共享點心盤", `
    <div class="space-y-3 text-center">
      ${cur ? `
        <div class="p-3 rounded-2xl bg-[#FFF6DA] border-2 border-[#E5B85B] space-y-2">
          <div class="text-4xl">${esc(cur.icon)}</div>
          <div class="text-sm font-black text-[#6E450A]">${esc(cur.by)} 招待大家吃「${esc(cur.name)}」！</div>
          ${(isVipLivingVisitor_() && !isVipLivingAnyHostOnline_())
            ? `<div class="py-1.5 px-2 rounded-xl bg-stone-100 border border-stone-200 text-[11px] font-bold text-stone-500">🔒 主人不在家，等主人回來再一起吃喔～（你可以放點心當伴手禮！）</div>`
            : `<button id="vl-snack-eat" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-[#D9F3E6] border-2 border-[#8CCFB0] text-[#16543E] text-xs font-black">😋 開動並回傳小感謝！</button>`}
        </div>` : `<div class="text-xs font-bold text-stone-500">桌上目前空空的，放一份點心招待下一個進門的家人吧！</div>`}
      <div class="grid grid-cols-2 gap-1.5">
        ${VIP_LIVING_SNACKS.map(s => `<button type="button" data-vl-serve="${s.id}" class="vl-serve-btn sanrio-btn py-2 px-2 rounded-xl bg-white border-2 border-[#E8D7C0] hover:bg-amber-50 text-xs font-black text-[#5C3A1E]">${s.icon} 放${s.name}</button>`).join("")}
      </div>
    </div>
  `, false, { hideFontBtn: true });
  const eatBtn = document.getElementById("vl-snack-eat");
  if (eatBtn && cur) eatBtn.addEventListener("click", () => {
    SFX.win();
    const msg = `${loc.nick} 吃掉了 ${cur.by} 的 ${cur.icon}${cur.name}：「好好吃謝謝你！」`;
    d.snack = null;
    patchVipLivingPath_("snack", null);
    pushVipLivingChalkboard_("🍰 點心盤", msg);
    addVipLivingJarStar_(`${loc.nick} 享用共享點心 (+1✨)`);
    closeModal(true);
    spawnVipLivingFxBurst_(49, 60, ["😋", "💖", "✨"], 5);
    setVipLivingSelfBubble_(`😋 謝謝 ${cur.by} 的${cur.name}！`);
  });
  document.querySelectorAll(".vl-serve-btn").forEach(b => b.addEventListener("click", () => {
    const sid = b.getAttribute("data-vl-serve");
    const sn = VIP_LIVING_SNACKS.find(x => x.id === sid);
    if (!sn) return;
    SFX.win();
    d.snack = { id: sn.id, icon: sn.icon, name: sn.name, by: loc.nick, ts: Date.now() };
    patchVipLivingPath_("snack", d.snack);
    addVipLivingJarStar_(`${loc.nick} 放了${sn.name}招待家人 (+1✨)`);
    closeModal(true);
    renderVipLivingOverlay_();
    spawnVipLivingFxBurst_(49, 60, [sn.icon, "✨"], 4);
    setVipLivingSelfBubble_(`🍰 我放了${sn.name}在桌上喔！`);
  }));
}

function openVipLivingWheelModal_() {
  const d = _vipLivingData || getDefaultVipLivingData_();
  const loc = ensureVipLivingLocal_();
  const myId = getVipLivingMyId_();
  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || ""));
  const w = d.wheel || { mode: "dinner", customItems: VIP_LIVING_WHEEL_MODES.dinner.items.slice(), result: "", bets: {} };
  const getItemsForMode = (m) => {
    if (m === "chore") {
      const nms = Object.values(d.members || {}).map(x => x.nick).filter(Boolean);
      return nms.length >= 2 ? nms : ["布丁狗", "帕恰狗", "大耳狗"];
    }
    if (m === "custom") return (Array.isArray(w.customItems) && w.customItems.length >= 2) ? w.customItems : VIP_LIVING_WHEEL_MODES.custom.items;
    return (VIP_LIVING_WHEEL_MODES[m] || VIP_LIVING_WHEEL_MODES.dinner).items;
  };
  let curMode = w.mode || "dinner";
  let myBet = (w.bets && w.bets[myId]) || "";

  const renderWheelBody = () => {
    const items = getItemsForMode(curMode);
    showModal("🎡 家庭同步小轉盤（含預言押寶）", `
      <div class="space-y-2.5 text-center">
        <div class="grid grid-cols-2 gap-1">
          ${Object.entries(VIP_LIVING_WHEEL_MODES).map(([k, v]) => `<button type="button" data-wm="${k}" class="vl-wm-btn sanrio-btn py-1 px-2 rounded-xl border text-[11px] font-black ${curMode === k ? "bg-[#FFF0C8] border-[#E5B05A] text-[#6E3B09]" : "bg-white border-stone-200 text-stone-600"}">${v.name}</button>`).join("")}
        </div>
        <div id="vl-wheel-stage" class="p-3 rounded-2xl bg-[#FFF8EB] border-2 border-[#E5B85B] text-base font-black text-[#6E3B09] min-h-[52px] flex items-center justify-center">
          ${w.result ? `🎯 上次結果：${esc(w.result)}` : "🎡 準備轉動！先選下方一格押寶吧"}
        </div>
        <div class="text-[11px] font-black text-[#5B3B8C]">🔮 先點一格押寶（猜中戴 10 分鐘預言家皇冠！）：</div>
        <div class="flex flex-wrap justify-center gap-1.5">
          ${items.map(it => `<button type="button" data-wbet="${esc(it)}" class="vl-wbet-btn sanrio-btn px-2.5 py-1 rounded-full border text-xs font-black ${myBet === it ? "bg-[#EAE0FA] border-[#9B82DA] text-[#4C2A78]" : "bg-white border-stone-200 text-stone-700"}">${myBet === it ? "🔮 " : ""}${esc(it)}</button>`).join("")}
        </div>
        ${curMode === "custom" ? `<div class="flex gap-1"><input id="vl-w-cust" type="text" placeholder="用逗號分隔選項，例如：看電影,桌遊,散步" value="${esc(items.join(","))}" class="flex-1 px-2.5 py-1 rounded-xl border border-stone-300 text-xs font-bold" /><button id="vl-w-savec" type="button" class="sanrio-btn px-2.5 py-1 rounded-xl bg-white border border-amber-300 text-xs font-black">套用</button></div>` : ""}
        <button id="vl-w-spin" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FFF0C8] via-[#FAD9E6] to-[#EAE0FA] border-2 border-[#E5B05A] text-[#5C3A1E] text-sm font-black">🎡 開始轉動！（全家圍觀）</button>
      </div>
    `, false, { hideFontBtn: true });

    document.querySelectorAll(".vl-wm-btn").forEach(b => b.addEventListener("click", () => { SFX.click(); curMode = b.getAttribute("data-wm"); myBet = ""; renderWheelBody(); }));
    document.querySelectorAll(".vl-wbet-btn").forEach(b => b.addEventListener("click", () => { SFX.click(); myBet = b.getAttribute("data-wbet"); renderWheelBody(); }));
    const sc = document.getElementById("vl-w-savec");
    if (sc) sc.addEventListener("click", () => {
      const inp = document.getElementById("vl-w-cust");
      const arr = String(inp ? inp.value : "").split(/[,，、]/).map(s => s.trim()).filter(Boolean).slice(0, 8);
      if (arr.length >= 2) { w.customItems = arr; patchVipLivingPath_("wheel/customItems", arr); renderWheelBody(); }
    });
    const sp = document.getElementById("vl-w-spin");
    if (sp) sp.addEventListener("click", () => {
      if (sp.disabled) return;
      sp.disabled = true;
      sp.textContent = "🎡 轉盤加速旋轉中...";
      const pool = getItemsForMode(curMode);
      const picked = pool[Math.floor(Math.random() * pool.length)];
      const stgEl = document.getElementById("vl-wheel-stage");
      let ticks = 0;
      const totalTicks = 14;
      const stepSpin = () => {
        ticks++;
        SFX.click();
        const showTxt = ticks >= totalTicks ? picked : pool[ticks % pool.length];
        if (stgEl) stgEl.textContent = ticks >= totalTicks ? `🎉 結果出爐：${showTxt}！` : `🎡 ${showTxt}`;
        if (ticks < totalTicks) {
          setTimeout(stepSpin, 65 + ticks * 14);
        } else {
          SFX.win();
          const wonBet = myBet && myBet === picked;
          if (wonBet) {
            const isVisW = isVipLivingVisitor_();
            const bucketW = isVisW ? (_vipLivingData.visitors = _vipLivingData.visitors || {}) : (_vipLivingData.members = _vipLivingData.members || {});
            const me = bucketW[myId] || getVipLivingMyMemberObj_();
            me.isVisitor = isVisW;
            me.crownUntil = Date.now() + 10 * 60 * 1000;
            bucketW[myId] = me;
            patchVipLivingPath_(getVipLivingActorPath_(), me);
          }
          w.mode = curMode; w.result = picked; w.by = loc.nick; w.ts = Date.now();
          _vipLivingData.wheel = w;
          patchVipLivingPath_("wheel", w);
          pushVipLivingChalkboard_("🎡 轉盤", `${loc.nick} 轉出「${picked}」${wonBet ? "（🔮押寶命中！）" : ""}`);
          setTimeout(() => {
            closeModal(true);
            triggerVipLivingPetalRain_(12);
            setVipLivingSelfBubble_(wonBet ? `🔮 預言命中！轉出「${picked}」啦！` : `🎡 轉盤決定：${picked}！`);
          }, 750);
        }
      };
      stepSpin();
    });
  };
  renderWheelBody();
}

function openVipLivingJarModal_() {
  const d = _vipLivingData || getDefaultVipLivingData_();
  const loc = ensureVipLivingLocal_();
  const myId = getVipLivingMyId_();
  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || ""));
  const jar = d.jar || { stars: 0, treesLit: 0, harvestId: 0, logs: [] };
  const stars = Number(jar.stars || 0);
  const full = stars >= VIP_LIVING_JAR_MAX;
  const pct = Math.min(100, Math.round((stars / VIP_LIVING_JAR_MAX) * 100));
  const curH = Number(jar.harvestId || 0);
  const canClaimFruit = curH > 0 && !loc.claimedHarvests.includes(curH);
  const wishes = Object.entries(d.wishes || {});

  showModal("🌟 星光玻璃罐 × 星光許願樹", `
    <div class="space-y-3 text-left">
      <div class="p-3 rounded-2xl bg-[#F4EEFD] border-2 border-[#C7A4E0] space-y-2 text-center">
        <div class="text-xs font-black text-[#4E2A70]">✨ 玻璃罐進度：${stars} / ${VIP_LIVING_JAR_MAX} 顆（全家已點亮 ${jar.treesLit || 0} 棵星光樹）</div>
        <div class="w-full h-3 rounded-full bg-white border border-[#D4BEEF] overflow-hidden"><div class="h-full bg-gradient-to-r from-[#F5C572] to-[#E598B8]" style="width:${pct}%"></div></div>
        ${isVipLivingVisitor_()
          ? `<div class="text-[11px] font-bold text-[#6A4A8C]">🎈 訪客參觀中：可以幫主人的願望按 ✨ 加油（不能倒星光罐或領果實喔！）</div>`
          : `${full ? `<button id="vl-jar-pour" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-gradient-to-r from-[#FFF0C8] to-[#FAD9E6] border-2 border-[#E5B05A] text-[#6E3B09] text-xs font-black">🌟 傾倒澆灌星光樹！（滿罐可收成）</button>` : `<div class="text-[11px] font-bold text-[#6A4A8C]">打招呼、放點心、寫黑板、抽扭蛋都會幫玻璃罐 +1 顆星喔！</div>`}
             ${canClaimFruit ? `<button id="vl-fruit-claim-btn" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-[#D9F3E6] border-2 border-[#79C7A6] text-[#16543E] text-xs font-black">🍎 領取我的第 ${curH} 棵星光樹果實（每人獨立 1 份）</button>` : ""}`}
      </div>

      <div class="space-y-1.5">
        <div class="text-xs font-black text-[#5C3A1E]">🌳 樹枝許願星（點 ✨ 幫家人加油）</div>
        <div class="space-y-1 max-h-28 overflow-y-auto">
          ${wishes.length ? wishes.map(([wid, wo]) => `
            <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#FAF4EB] border border-[#E8D7C0] text-xs">
              <div class="truncate"><span class="font-black text-[#7A2044]">${esc(wo.by)}：</span><span class="font-bold text-stone-700">${esc(wo.text)}</span></div>
              <button type="button" data-vl-cheer="${esc(wid)}" class="vl-cheer-btn sanrio-btn shrink-0 px-2 py-0.5 rounded-full bg-[#FFF0C8] border border-[#E5B05A] text-[#6E3B09] text-[10.5px] font-black">✨ ${wo.cheers || 0}</button>
            </div>`).join("") : `<div class="text-[11px] text-stone-400">樹枝上還沒有願望，掛上你的第一顆願望星吧！</div>`}
        </div>
        ${isVipLivingVisitor_()
          ? `<div class="text-[11px] font-bold text-stone-500 text-center">🎈 點上方 ✨ 按鈕就能幫主人的願望加油喔！</div>`
          : `<div class="flex gap-1.5">
              <input id="vl-wish-inp" type="text" maxlength="28" placeholder="掛上我的願望星..." class="flex-1 px-3 py-1.5 rounded-xl bg-white border-2 border-[#E8D7C0] text-xs font-bold" />
              <button id="vl-wish-save" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-[#FFF0C8] border border-[#E5B05A] text-[#6E3B09] text-xs font-black">掛上</button>
            </div>`}
      </div>
    </div>
  `, false, { hideFontBtn: true });

  const pourBtn = document.getElementById("vl-jar-pour");
  if (pourBtn) {
    _vipLivingPourArmedAt = 0;
    pourBtn.addEventListener("click", () => {
      const tNow = Date.now();
      if (!_vipLivingPourArmedAt || (tNow - _vipLivingPourArmedAt) > 3500) {
        _vipLivingPourArmedAt = tNow;
        SFX.click();
        pourBtn.textContent = "✨ 再點一次確認澆灌！（3 秒內有效）";
        return;
      }
      _vipLivingPourArmedAt = 0;
      SFX.win();
      const nextH = Number(jar.harvestId || 0) + 1;
      jar.stars = 0;
      jar.treesLit = Number(jar.treesLit || 0) + 1;
      jar.harvestId = nextH;
      jar.harvestBy = loc.nick;
      _vipLivingData.jar = jar;
      patchVipLivingPath_("jar", jar);
      pushVipLivingChalkboard_("🌟 星光樹", `${loc.nick} 澆灌點亮了第 ${jar.treesLit} 棵星光樹！快來樹下領果實！`);
      closeModal(true);
      renderVipLivingOverlay_();
      triggerVipLivingPetalRain_(18);
      setVipLivingSelfBubble_(`🌟 點亮第 ${jar.treesLit} 棵星光樹啦！`);
    });
  }

  const fClaim = document.getElementById("vl-fruit-claim-btn");
  if (fClaim) fClaim.addEventListener("click", () => {
    if (isVipLivingVisitor_()) return;
    SFX.win();
    loc.claimedHarvests = [...loc.claimedHarvests, curH].slice(-5);
    saveState();
    const isVisF = isVipLivingVisitor_();
    const bucketF = isVisF ? (_vipLivingData.visitors = _vipLivingData.visitors || {}) : (_vipLivingData.members = _vipLivingData.members || {});
    const me = bucketF[myId] || getVipLivingMyMemberObj_();
    me.isVisitor = isVisF;
    me.crownUntil = Date.now() + 24 * 60 * 60 * 1000;
    bucketF[myId] = me;
    patchVipLivingPath_(getVipLivingActorPath_(), me);
    closeModal(true);
    renderVipLivingOverlay_();
    triggerVipLivingPetalRain_(12);
    setVipLivingSelfBubble_("🍎 領到星光果實！獲得 24h 星光皇冠 ✨");
  });

  const wSave = document.getElementById("vl-wish-save");
  if (wSave) wSave.addEventListener("click", () => {
    const inp = document.getElementById("vl-wish-inp");
    const txt = inp ? inp.value.trim() : "";
    if (!txt) return;
    SFX.win();
    const wo = { by: loc.nick, text: txt, cheers: 0, ts: Date.now() };
    _vipLivingData.wishes[myId] = wo;
    patchVipLivingPath_(`wishes/${myId}`, wo);
    closeModal(true);
    setVipLivingSelfBubble_("🌟 我在星光樹掛上願望星囉！");
  });

  document.querySelectorAll(".vl-cheer-btn").forEach(b => b.addEventListener("click", () => {
    const wid = b.getAttribute("data-vl-cheer");
    const wo = _vipLivingData.wishes && _vipLivingData.wishes[wid];
    if (!wo) return;
    SFX.petBoop();
    wo.cheers = (Number(wo.cheers) || 0) + 1;
    patchVipLivingPath_(`wishes/${wid}/cheers`, wo.cheers);
    openVipLivingJarModal_();
  }));
}

function openVipLivingProfileModal_() {
  const loc = ensureVipLivingLocal_();
  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || ""));
  const ownedPets = (typeof MINI_PETS !== "undefined" ? MINI_PETS : []).filter(p => state && state.ownedMiniPets && (state.ownedMiniPets[p.id] || 0) > 0);
  const heroes = [{ id: "purin", name: "布丁狗" }, { id: "pochacco", name: "帕恰狗" }];
  if (state && state.cinnamonUnlocked) heroes.push({ id: "cinnamon", name: "大耳狗" });

  showModal("🐾 我的客廳設定", `
    <div class="space-y-3 text-left">
      <div class="space-y-1">
        <div class="text-xs font-black text-[#5C3A1E]">客廳暱稱</div>
        <input id="vl-pf-nick" type="text" maxlength="10" value="${esc(loc.nick)}" class="w-full px-3 py-1.5 rounded-xl bg-white border-2 border-[#E8D7C0] text-xs font-black" />
      </div>
      <div class="space-y-1">
        <div class="text-xs font-black text-[#5C3A1E]">代表角色</div>
        <div class="flex gap-1.5">${heroes.map(h => `<button type="button" data-pf-h="${h.id}" class="vl-pf-h sanrio-btn px-3 py-1 rounded-full border-2 text-xs font-black ${loc.hero === h.id ? "bg-[#FFF0C8] border-[#E5B05A] text-[#6E3B09]" : "bg-white border-stone-200"}">${h.name}</button>`).join("")}</div>
      </div>
      <div class="space-y-1">
        <div class="text-xs font-black text-[#5C3A1E]">目前心情貼紙</div>
        <div class="flex flex-wrap gap-1">${VIP_LIVING_MOODS.map(md => `<button type="button" data-pf-m="${md}" class="vl-pf-m sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black ${loc.mood === md ? "bg-[#FCE1EC] border-[#E5A7BE] text-[#7A2044]" : "bg-white border-stone-200"}">${md}</button>`).join("")}</div>
      </div>
      <div class="space-y-1">
        <div class="text-xs font-black text-[#5C3A1E]">帶 1 隻代表寵物</div>
        <div class="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
          <button type="button" data-pf-p="" class="vl-pf-p sanrio-btn px-2 py-1 rounded-full border text-[11px] font-black ${!loc.petId ? "bg-[#D9F3E6] border-[#79C7A6]" : "bg-white border-stone-200"}">不帶寵</button>
          ${ownedPets.map(p => `<button type="button" data-pf-p="${p.id}" class="vl-pf-p sanrio-btn px-2 py-1 rounded-full border text-[11px] font-black ${loc.petId === p.id ? "bg-[#E0F2FE] border-[#7CC0E8] text-[#144B6E]" : "bg-white border-stone-200"}">${esc((typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(p) : p.name)}</button>`).join("")}
        </div>
      </div>
      <button id="vl-pf-save" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-[#D9F3E6] border-2 border-[#79C7A6] text-[#16543E] text-xs font-black">儲存設定</button>
    </div>
  `, false, { hideFontBtn: true });

  document.querySelectorAll(".vl-pf-h").forEach(b => b.addEventListener("click", () => { loc.hero = b.getAttribute("data-pf-h"); openVipLivingProfileModal_(); }));
  document.querySelectorAll(".vl-pf-m").forEach(b => b.addEventListener("click", () => { loc.mood = b.getAttribute("data-pf-m"); openVipLivingProfileModal_(); }));
  document.querySelectorAll(".vl-pf-p").forEach(b => b.addEventListener("click", () => { loc.petId = b.getAttribute("data-pf-p"); openVipLivingProfileModal_(); }));
  const sv = document.getElementById("vl-pf-save");
  if (sv) sv.addEventListener("click", () => {
    const inp = document.getElementById("vl-pf-nick");
    if (inp && inp.value.trim()) loc.nick = inp.value.trim().slice(0, 10);
    saveState();
    const myId = getVipLivingMyId_();
    const isVisP = isVipLivingVisitor_();
    const me = getVipLivingMyMemberObj_();
    me.isVisitor = isVisP;
    if (isVisP) {
      _vipLivingData.visitors = _vipLivingData.visitors || {};
      _vipLivingData.visitors[myId] = me;
    } else {
      _vipLivingData.members = _vipLivingData.members || {};
      _vipLivingData.members[myId] = me;
    }
    patchVipLivingPath_(getVipLivingActorPath_(), me);
    SFX.win();
    closeModal(true);
    renderVipLivingOverlay_();
  });
}


// =========================================================================
// v6.50.59: 🔑 可更改客廳暗號（舊門牌自動作廢）＋ 🚪 跨房串門子（防亂試冷卻＋訪客上限 2 人）
// =========================================================================
const VIP_INVITE_GUARD_KEY = "sanrio_vl_invite_guard_v1";

function genRandomVipInviteCode_() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function normalizeVipInviteCode_(raw) {
  return String(raw || "").trim().replace(/\s+/g, "").toUpperCase();
}

function validateVipInviteCodeFormat_(code) {
  const c = normalizeVipInviteCode_(code);
  if (c.length < 6 || c.length > 12) return { ok: false, reason: "暗號長度需為 6～12 個字（英數或中文皆可）！" };
  if (/^\d{1,6}$/.test(c)) return { ok: false, reason: "請勿使用 6 碼以內純數字，建議混合英文或中文詞更安全！" };
  return { ok: true, code: c };
}

function getVipInviteGuardState_() {
  try {
    const o = JSON.parse(localStorage.getItem(VIP_INVITE_GUARD_KEY) || "{}");
    return { fails: Number(o.fails) || 0, lockUntil: Number(o.lockUntil) || 0 };
  } catch (e) { return { fails: 0, lockUntil: 0 }; }
}

function recordVipInviteFail_() {
  const g = getVipInviteGuardState_();
  g.fails = (g.fails || 0) + 1;
  if (g.fails >= 5) g.lockUntil = Date.now() + 180 * 1000;
  else if (g.fails >= 3) g.lockUntil = Date.now() + 30 * 1000;
  try { localStorage.setItem(VIP_INVITE_GUARD_KEY, JSON.stringify(g)); } catch (e) {}
  return g;
}

function resetVipInviteFail_() {
  try { localStorage.removeItem(VIP_INVITE_GUARD_KEY); } catch (e) {}
}

function openVipLivingInviteModal_() {
  if (isVipLivingVisitor_()) return;
  const d = _vipLivingData || getDefaultVipLivingData_();
  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || ""));
  const curCode = d.inviteCode || "";
  showModal("🔑 客廳邀請暗號管理", `
    <div class="space-y-3 text-left">
      <div class="p-3 rounded-2xl bg-[#FFF6DA] border-2 border-[#E5B85B] text-center space-y-1">
        <div class="text-[11px] font-bold text-[#7A4A0A]">目前客廳暗號（第 ${d.inviteVer || 1} 版）</div>
        <div id="vl-inv-cur" class="text-lg font-black tracking-widest text-[#5C3A1E]">${curCode ? esc(curCode) : "（尚未設定暗號）"}</div>
      </div>
      <div class="text-[11px] font-bold text-stone-600 leading-relaxed">
        把暗號分享給親友，對方就能進來當「🎈 訪客」串門子。<br/>
        <strong>安全機制：</strong>更換新暗號後，舊暗號與對方常去清單會<strong>立刻作廢</strong>，房間裡的星光罐與黑板則完整保留。
      </div>
      <div class="flex gap-1.5">
        <input id="vl-inv-inp" type="text" maxlength="12" value="${esc(curCode)}" placeholder="6～12 碼英數或中文詞" class="flex-1 px-3 py-1.5 rounded-xl bg-white border-2 border-[#E8D7C0] text-xs font-black" />
        <button id="vl-inv-rand" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-xl bg-[#F3E8FF] border border-[#B99BE2] text-[#4C2A78] text-xs font-black">🎲 隨機6碼</button>
      </div>
      <div id="vl-inv-err" class="hidden text-xs font-black text-rose-600"></div>
      <button id="vl-inv-save" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-[#D9F3E6] border-2 border-[#79C7A6] text-[#16543E] text-xs font-black">✅ 儲存並更新暗號（作廢舊暗號）</button>
    </div>
  `, false, { hideFontBtn: true });

  const randBtn = document.getElementById("vl-inv-rand");
  const inp = document.getElementById("vl-inv-inp");
  const errEl = document.getElementById("vl-inv-err");
  if (randBtn && inp) randBtn.addEventListener("click", () => { SFX.click(); inp.value = genRandomVipInviteCode_(); });

  const saveBtn = document.getElementById("vl-inv-save");
  if (saveBtn) saveBtn.addEventListener("click", async () => {
    const chk = validateVipInviteCodeFormat_(inp ? inp.value : "");
    if (!chk.ok) {
      SFX.hit();
      if (errEl) { errEl.textContent = "⚠️ " + chk.reason; errEl.classList.remove("hidden"); }
      return;
    }
    saveBtn.disabled = true;
    const oldCode = d.inviteCode || "";
    const nextVer = (Number(d.inviteVer) || 1) + 1;
    const homeCode = getVipLivingHomeRoomCode_();
    const loc = ensureVipLivingLocal_();
    if (typeof fbReq === "function") {
      if (oldCode) {
        const oldHash = hashVipString12_("vl_inv::" + normalizeVipInviteCode_(oldCode));
        await fbReq("DELETE", `rooms/_living_invites/${oldHash}`).catch(() => {});
      }
      const newHash = hashVipString12_("vl_inv::" + chk.code);
      await fbReq("PUT", `rooms/_living_invites/${newHash}`, {
        roomCode: homeCode,
        inviteVer: nextVer,
        label: `${loc.nick || "好友"}的客廳`,
        ts: Date.now()
      }).catch(() => {});
    }
    d.inviteCode = chk.code;
    d.inviteVer = nextVer;
    await patchVipLivingPath_("inviteCode", chk.code);
    await patchVipLivingPath_("inviteVer", nextVer);
    SFX.win();
    closeModal(true);
    setVipLivingSelfBubble_(`🔑 客廳暗號已更新為「${chk.code}」！`);
  });
}

function openVipLivingVisitModal_() {
  const loc = ensureVipLivingLocal_();
  if (!Array.isArray(loc.favRooms)) loc.favRooms = [];
  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || ""));
  const g = getVipInviteGuardState_();
  const remainSec = Math.max(0, Math.ceil((g.lockUntil - Date.now()) / 1000));

  showModal("🚪 跨房串門子（拜訪親友客廳）", `
    <div class="space-y-3 text-left">
      <div class="text-xs font-bold text-stone-600 leading-relaxed">
        輸入親友分享的<strong>客廳暗號</strong>就能進去當「🎈 訪客」聊天散步、放伴手禮點心或幫願望加油！（同時間上限 2 位訪客，離開不留分身）
      </div>
      <div class="flex gap-1.5">
        <input id="vl-vis-code" type="text" maxlength="12" placeholder="輸入客廳暗號..." class="flex-1 px-3 py-1.5 rounded-xl bg-white border-2 border-[#E8D7C0] text-xs font-black" />
        <button id="vl-vis-go" type="button" ${remainSec > 0 ? "disabled" : ""} class="sanrio-btn px-3.5 py-1.5 rounded-xl bg-[#F3E8FF] border-2 border-[#B99BE2] text-[#4C2A78] text-xs font-black">${remainSec > 0 ? `冷卻 ${remainSec}s` : "敲門進入"}</button>
      </div>
      <div id="vl-vis-err" class="hidden text-xs font-black text-rose-600"></div>
      ${loc.favRooms.length ? `
        <div class="space-y-1.5">
          <div class="text-[11px] font-black text-[#5C3A1E]">⭐ 常去客廳（若主人換暗號將自動失效）</div>
          <div class="space-y-1">
            ${loc.favRooms.map((fr, idx) => `
              <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#FAF4EB] border border-[#E8D7C0]">
                <span class="text-xs font-black text-[#5C3A1E] truncate">🏡 ${esc(fr.label || "親友客廳")}</span>
                <button type="button" data-vl-fav-idx="${idx}" class="vl-fav-go sanrio-btn px-2.5 py-1 rounded-full bg-white border border-[#B99BE2] text-[#4C2A78] text-[11px] font-black">前往串門子</button>
              </div>`).join("")}
          </div>
        </div>` : ""}
    </div>
  `, false, { hideFontBtn: true });

  const errEl = document.getElementById("vl-vis-err");
  const showErr = (msg) => {
    SFX.hit();
    if (errEl) { errEl.textContent = "⚠️ " + msg; errEl.classList.remove("hidden"); }
  };

  const enterTargetRoom = async (roomCode, expectedVer, label) => {
    if (!roomCode || roomCode === getVipLivingHomeRoomCode_()) {
      showErr("這就是你自己的專屬客廳喔！");
      return;
    }
    if (typeof fbReq !== "function") { showErr("連線元件尚未就緒"); return; }
    const target = await fbReq("GET", `rooms/${roomCode}`).catch(() => null);
    if (!target || typeof target !== "object" || (Number(target.inviteVer) || 1) !== (Number(expectedVer) || 1)) {
      // Old invite invalidated!
      loc.favRooms = (loc.favRooms || []).filter(x => x.roomCode !== roomCode);
      saveState();
      recordVipInviteFail_();
      showErr("找不到這組客廳暗號，請向主人確認");
      return;
    }
    const now = Date.now();
    const myId = getVipLivingMyId_();
    const activeVisitors = Object.values(target.visitors || {}).filter(v => v && v.id !== myId && (now - (v.lastSeen || 0)) < 45000);
    if (activeVisitors.length >= 2) {
      showErr("這間客廳目前訪客已滿（上限 2 位），晚點再來敲門喔！");
      return;
    }
    resetVipInviteFail_();
    // Save to frequent list (max 5)
    loc.favRooms = [{ roomCode, inviteVer: expectedVer, label: label || "親友客廳" }, ...(loc.favRooms || []).filter(x => x.roomCode !== roomCode)].slice(0, 5);
    saveState();
    cleanupVipLivingVisitorPresence_();
    _vipLivingVisitTarget = { roomCode, inviteVer: expectedVer, label: label || "親友客廳" };
    _vipLivingData = null;
    SFX.win();
    closeModal(true);
    openVipLivingRoomModal();
  };

  const goBtn = document.getElementById("vl-vis-go");
  if (goBtn) goBtn.addEventListener("click", async () => {
    const gNow = getVipInviteGuardState_();
    if (gNow.lockUntil > Date.now()) {
      showErr(`輸入錯誤次數過多，請於 ${Math.ceil((gNow.lockUntil - Date.now()) / 1000)} 秒後再試`);
      return;
    }
    const inp = document.getElementById("vl-vis-code");
    const norm = normalizeVipInviteCode_(inp ? inp.value : "");
    if (norm.length < 6) {
      recordVipInviteFail_();
      showErr("找不到這組客廳暗號，請向主人確認");
      return;
    }
    goBtn.disabled = true;
    const invHash = hashVipString12_("vl_inv::" + norm);
    const idxObj = (typeof fbReq === "function") ? await fbReq("GET", `rooms/_living_invites/${invHash}`).catch(() => null) : null;
    goBtn.disabled = false;
    if (!idxObj || !idxObj.roomCode) {
      const gAfter = recordVipInviteFail_();
      const extra = gAfter.lockUntil > Date.now() ? `（已暫時鎖定 ${Math.ceil((gAfter.lockUntil - Date.now()) / 1000)} 秒）` : "";
      showErr("找不到這組客廳暗號，請向主人確認" + extra);
      return;
    }
    await enterTargetRoom(idxObj.roomCode, idxObj.inviteVer, idxObj.label);
  });

  document.querySelectorAll(".vl-fav-go").forEach(b => b.addEventListener("click", async () => {
    const idx = Number(b.getAttribute("data-vl-fav-idx"));
    const fr = (loc.favRooms || [])[idx];
    if (!fr) return;
    await enterTargetRoom(fr.roomCode, fr.inviteVer, fr.label);
  }));
}
