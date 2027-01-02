// 布丁狗＆帕恰狗的知識大冒險｜模組：game_study.js (v6.8.1)
// 此檔案由 split_phase2.py 自動自 index.html 拆出，請依序於 index.html 載入。

// ====== 9. CONSOLIDATED HUBS (方案A) & PLAY GUIDE MANUAL ======
let guideTab = "cottage";

function getHomeHubBar(activeKey) {
  const wcH = (t) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(t, "w-4 h-4 inline-block object-contain align-[-3px] mr-1") : t;
  return `
    <div id="home-hub-switcher-bar" class="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-pink-100/90 border border-pink-200">
      <button id="sw-home-shop" class="sanrio-btn py-1.5 px-2.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap ${activeKey === 'shop' ? 'bg-white text-pink-600 shadow-sm' : 'bg-transparent text-pink-800/80'}">${wcH("🏠 冒險小屋")}</button>
      <button id="sw-home-hub" class="sanrio-btn py-1.5 px-2.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap ${activeKey === 'hub' ? 'bg-white text-amber-700 shadow-sm' : 'bg-transparent text-pink-800/80'}">${wcH("🌟 星星樂園")}</button>
    </div>`;
}
function bindHomeHubBar() {
  const s = document.getElementById("sw-home-shop");
  const h = document.getElementById("sw-home-hub");
  if (s) s.addEventListener("click", () => { SFX.click(); openShopAndCottageModal(); });
  if (h) h.addEventListener("click", () => { SFX.click(); openStarHubModal(); });
}
function getBookHubBar(activeKey) {
  const unc = getUnclaimedAchievements().length;
  const wcB = (t) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(t, "w-5 h-5 inline-block object-contain") : t;
  const bCls = "book-hub-btn sanrio-btn py-1.5 px-1 rounded-xl border-2 font-black flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 whitespace-nowrap";
  return `
    <div class="book-hub-bar grid grid-cols-4 gap-1.5 pb-2 border-b border-emerald-100">
      <button id="sw-book-daily" class="${bCls} ${activeKey === 'daily' ? 'bg-[#FDE2EA] text-[#8E2A4A] border-[#E495AE] shadow-2xs' : 'bg-[#FFFDF9] text-[#8A4460] border-[#F0D2DC] hover:bg-rose-50/70'}"><span>${wcB("📅")}</span><span>每日委託</span></button>
      <button id="sw-book-dex" class="${bCls} ${activeKey === 'dex' ? 'bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0] shadow-2xs' : 'bg-[#FFFDF9] text-[#28587A] border-[#C5DFEE] hover:bg-sky-50/70'}"><span>${wcB("📖")}</span><span>圖鑑 ${(state.treasures||[]).length}/${TREASURES.length}</span></button>
      <button id="sw-book-ach" class="${bCls} relative ${activeKey === 'ach' ? 'bg-[#D6F0E4] text-[#1E5D46] border-[#7BC2A4] shadow-2xs' : 'bg-[#FFFDF9] text-[#266047] border-[#BEE0CE] hover:bg-emerald-50/70'}"><span>${wcB("🏆")}</span><span>成就 ${(state.achievements||[]).length}/${ACHIEVEMENTS.length}</span>${unc > 0 ? `<span class="absolute -top-1.5 -right-1 bg-[#E36B84] text-white text-[9px] px-1 rounded-full">${unc}</span>` : ""}</button>
      <button id="sw-book-radar" class="${bCls} ${activeKey === 'radar' ? 'bg-[#E2E4FA] text-[#373982] border-[#9AA0DF] shadow-2xs' : 'bg-[#FFFDF9] text-[#45478A] border-[#D2D5F0] hover:bg-indigo-50/70'}"><span>${wcB("📊")}</span><span>成長紀錄</span></button>
    </div>`;
}
function bindBookHubBar() {
  const d = document.getElementById("sw-book-daily");
  const x = document.getElementById("sw-book-dex");
  const a = document.getElementById("sw-book-ach");
  if (d) d.addEventListener("click", () => { SFX.click(); openDailyModal(); });
  if (x) x.addEventListener("click", () => { SFX.click(); openCollectionModal(); });
  if (a) a.addEventListener("click", () => { SFX.click(); openAchievementsModal(); });
  const r = document.getElementById("sw-book-radar");
  if (r) r.addEventListener("click", () => { SFX.click(); openRadarAndBackupModal(); });
}

function openRadarAndBackupModal() {
  const subjs = ["國語", "數學", "自然", "社會", "英文"];
  const subjColors = { "國語": "bg-pink-400", "數學": "bg-sky-400", "自然": "bg-emerald-400", "社會": "bg-amber-400", "英文": "bg-purple-400" };
  const stats = state.subjectStats || {};
  const rates = subjs.map(s => {
    const st = stats[s] || { ok: 0, ng: 0 };
    const tot = st.ok + st.ng;
    const acc = tot > 0 ? Math.round((st.ok / tot) * 100) : 0;
    const subjStages = STAGES.filter(x => x.subject === s);
    const cleared = subjStages.filter(x => (state.clearedStages || []).includes(x.id)).length;
    const starsSum = subjStages.reduce((accS, x) => accS + Math.min(3, getStageMasteryInfo(x.id).stars), 0);
    const maxStars = Math.max(27, subjStages.length * 3);
    const mastPct = Math.round((starsSum / maxStars) * 100);
    const accVal = tot > 0 ? Math.max(15, acc) : 12;
    const mastVal = Math.max(12, mastPct);
    return { subj: s, ok: st.ok, ng: st.ng, tot, acc, cleared, starsSum, maxStars, mastPct, accVal, mastVal };
  });

  // 1. 實戰戰力與各階怪物速殺試算
  if (typeof activateSubjectLoadout === "function") activateSubjectLoadout("綜合");
  const tb = getTreasureBonuses("綜合");
  const cb = getCollectionBonuses();
  const tr = state.training || { ultLv: 0, atkLv: 0, shieldLv: 0 };
  const petR = (typeof getActivePetBonuses === "function") ? getActivePetBonuses() : { atkBonus: 0, dmgPct: 0, starPct: 0 };
  const lvAtk = getLevelAtkBonus();
  const flatAtk = tb.atkBonus + cb.atkBonus + (tr.atkLv || 0) * 2 + lvAtk + (petR.atkBonus || 0);
  const ultBonus = (tr.ultLv || 0) * 10 + cb.ultBonus;
  const ultNeed = tb.ultThreshold || 5;
  const dmgMult = (tb.dmgMult || 1) * (1 + (petR.dmgPct || 0) / 100);
  const cpScore = Math.round((20 + flatAtk) * dmgMult * 12 + (state.level || 1) * 15 + (state.paragonStars || 0) * 120 + (state.treasures || []).length * 10 + (state.ownedItems || []).length * 8);
  const cpRank = cpScore >= 2600 ? { code: "SSS 👑", cls: "from-amber-400 to-[#FAD9E6] text-[#4C2A78]" }
    : (cpScore >= 1900 ? { code: "SS 🔥", cls: "from-[#FDE2E6] to-amber-400 text-[#8E2D3D]" }
    : (cpScore >= 1300 ? { code: "S ⭐", cls: "from-[#FDECC8] to-[#FFF2CC] text-[#7A4A0A]" }
    : (cpScore >= 850 ? { code: "A 💎", cls: "from-sky-400 to-indigo-400 text-white" }
    : (cpScore >= 450 ? { code: "B 🛡️", cls: "from-emerald-400 to-teal-400 text-white" }
    : { code: "C 🌱", cls: "from-stone-300 to-stone-400 text-stone-800" }))));

  const estKill = (maxHp, isBoss = false) => {
    const maxQ = isBoss ? 8 : 6;
    let hp = maxHp;
    let phase = 1;
    let shieldHits = 0;
    const halfHp = Math.ceil(maxHp * 0.5);
    for (let q = 1; q <= maxQ; q++) {
      const isUlt = q >= ultNeed;
      const raw = (isUlt ? (45 + ultBonus) : (20 + (q >= 3 ? 5 : 0))) + flatAtk;
      const dmg = Math.round(raw * dmgMult);
      if (isBoss && phase === 2 && shieldHits > 0) {
        shieldHits -= 1;
      } else if (isBoss && phase === 1 && (hp - dmg) <= halfHp) {
        hp = halfHp;
        phase = 2;
        shieldHits = 2;
      } else {
        hp = Math.max(0, hp - dmg);
      }
      if (hp <= 0) return { killed: true, label: isBoss ? `${q} 題斬殺` : `${q} 題速殺`, cls: "text-rose-600" };
    }
    return { killed: false, label: isBoss ? "8 題擊退" : "6 題擊退", cls: "text-sky-700" };
  };
  const simNormal = estKill(180, false);
  const simElite = estKill(320, false);
  const simHero = estKill(480, false);
  const simBoss = estKill(720, true);

  // 2. 雙層 SVG 五角雷達圖（粉紅實心＝答對題數，藍虛線＝關卡星星）
  const cx = 140, cy = 134, R = 98;
  const pt = (idx, r) => {
    const ang = (-90 + idx * 72) * Math.PI / 180;
    return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
  };
  const gridPolys = [0.25, 0.5, 0.75, 1].map(f => {
    const pts = subjs.map((_, i) => pt(i, R * f).map(n => n.toFixed(1)).join(",")).join(" ");
    return `<polygon points="${pts}" fill="none" stroke="#f9a8d4" stroke-width="1.2" stroke-dasharray="3,2"/>`;
  }).join("");
  const axes = subjs.map((s, i) => {
    const [x, y] = pt(i, R);
    const [lx, ly] = pt(i, R + 24);
    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#f472b6" stroke-width="1.2" opacity="0.5"/>
            <text x="${lx.toFixed(1)}" y="${(ly + 6).toFixed(1)}" text-anchor="middle" class="radar-subject-label" fill="#5c3d2e">${s}</text>`;
  }).join("");
  // Monotonic exploration score (only grows as child answers more correctly; never drops on hard stages!)
  const accPts = rates.map((r, i) => {
    const okCnt = r.ok || 0;
    const expVal = okCnt > 0 ? Math.min(100, Math.max(18, Math.round((okCnt / 60) * 100))) : 8;
    return pt(i, (expVal / 100) * R).map(n => n.toFixed(1)).join(",");
  }).join(" ");
  const mastPts = rates.map((r, i) => pt(i, (r.mastVal / 100) * R).map(n => n.toFixed(1)).join(",")).join(" ");

  // 3. 弱點處方箋（反查對應關卡，一鍵直達特訓）
  const LEGACY_TAG_STAGE_MAP = {
    "修辭法": "M7", "形近字": "M7", "成語應用": "M8", "標點符號": "M7", "破音字": "M9", "多音字": "M9",
    "閱讀理解": "M8", "四則運算": "S3", "角度與三角形": "S1", "面積與體積": "S5",
    "地震與防災": "N2", "水生植物": "N3", "電路": "N6", "家鄉地圖": "H2"
  };
  const findStageForTag = (tag) => {
    const t = String(tag || "").trim();
    if (!t) return null;
    if (LEGACY_TAG_STAGE_MAP[t]) {
      const mapped = STAGES.find(s => s.id === LEGACY_TAG_STAGE_MAP[t]);
      if (mapped) return mapped;
    }
    return STAGES.find(s => (s.short && s.short.includes(t)) || (s.name && s.name.includes(t)) || (Array.isArray(s.questions) && s.questions.some(q => q.tag === t))) || null;
  };
  const weakTags = Object.entries(state.tagMistakes || {}).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const wrongCnt = (state.wrongBank || []).length;
  const weakHtml = weakTags.length
    ? weakTags.map(([tag, c]) => {
        const st = findStageForTag(tag);
        const canLaunch = st && isStageUnlocked(st);
        const fallbackStage = STAGES.find(s => isStageUnlocked(s));
        const targetId = canLaunch ? st.id : (wrongCnt > 0 ? "__PURIFY__" : (fallbackStage ? fallbackStage.id : ""));
        return `
          <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-rose-50 border border-rose-200">
            <div class="text-xs font-black text-rose-800 truncate">⚠️ ${tag} <span class="text-[11px] font-bold text-rose-600">（錯 ${c} 次）</span></div>
            ${targetId
              ? `<button data-drill-stage="${targetId}" class="btn-radar-drill sanrio-btn shrink-0 px-2.5 py-1 rounded-lg bg-[#FAD9E6] hover:bg-[#F5C6D9] text-[#6E1F3F] border border-[#DF8EAA] text-[11px] font-black">${targetId === "__PURIFY__" ? "🔮 淨化錯題" : "🎯 立刻特訓"}</button>`
              : `<span class="text-[10px] font-bold text-stone-400 shrink-0">🔒 尚未解鎖</span>`}
          </div>`;
      }).join("")
    : `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 text-center">🌟 目前沒有明顯弱點單元，表現超穩！</div>`;

  // 4. 學習習慣、五科偏科診斷條 & 雙星教練短評
  const totalAnsAll = rates.reduce((a, r) => a + r.tot, 0);
  const stamped = (state.daily && Array.isArray(state.daily.stampedDates)) ? state.daily.stampedDates : [];
  const nowMs = Date.now();
  const recent7Days = stamped.filter(d => {
    const t = Date.parse(d);
    return !isNaN(t) && (nowMs - t) <= 7 * 86400000 && (nowMs - t) >= -86400000;
  }).length;

  const shareBarHtml = totalAnsAll > 0
    ? `<div class="w-full h-3 rounded-full overflow-hidden flex border border-pink-200 bg-stone-100">
        ${rates.map(r => {
          const p = Math.round((r.tot / totalAnsAll) * 100);
          return p > 0 ? `<div class="${subjColors[r.subj]} h-full" style="width:${p}%" title="${r.subj} ${p}%"></div>` : "";
        }).join("")}
      </div>
      <div class="flex flex-wrap justify-between gap-1 text-[10px] font-bold text-stone-600">
        ${rates.map(r => `<span>${r.subj} ${Math.round((r.tot / totalAnsAll) * 100)}%</span>`).join("")}
      </div>`
    : `<div class="text-[11px] text-stone-500 text-center">尚未累積各科作答紀錄，快去挑戰第一關吧！</div>`;

  const bestSubj = [...rates].filter(r => r.tot >= 3).sort((a, b) => b.acc - a.acc)[0];
  const leastSubj = [...rates].sort((a, b) => a.tot - b.tot)[0];
  const _answeredRates = rates.filter(r => r.tot > 0);
  const studentWeakSubj = (_answeredRates.length ? [..._answeredRates].sort((a, b) => a.acc - b.acc)[0] : leastSubj).subj;
  const capR = getActiveCaptainVisual();
  const todayKey = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  const dayNum = Number(String(todayKey).replace(/\D/g, "")) || 1;

  // 15-line 3-Tier Autonomy-Respecting Companion Commentary (never nags when all subjects are solid!)
  const allSolid = rates.every(r => r.tot >= 30 && r.acc >= 80);
  const allExplored = rates.every(r => r.tot >= 15);
  const steadyHabit = allExplored && (recent7Days >= 3 || (state.winStreak || 0) >= 5);
  let coachLine = "";
  if (totalAnsAll < 10) {
    const welcome3 = [
      `歡迎展開新的冒險！先挑一個你最感興趣的世界逛逛看吧！`,
      `不用急著一次打很多關，每天輕鬆玩 1 關，小夥伴都會陪著你喔！`,
      `準備好出發了嗎？點地圖上發亮的關卡，一起收集第一顆閃亮寶物吧！`
    ];
    coachLine = welcome3[dayNum % welcome3.length];
  } else if (allSolid) {
    const solid4 = [
      `五科都練得超紮實，每一科正確率都在 80% 以上耶！你已經很有自己的學習節奏了，今天想先去哪個世界冒險，由你決定喔！`,
      `好佩服你的自律！五科都穩穩累積滿滿實力，今天完全照你最喜歡的心情安排冒險吧！`,
      `你把五科雷達圖養得好圓好亮！能這樣靠自己穩定成長真的超棒，今天想去哪玩我都陪你～`,
      `每一科都表現得好穩健！你已經是獨當一面的小小冒險家，今天自由挑最想玩的關卡吧！`
    ];
    coachLine = solid4[dayNum % solid4.length];
  } else if (steadyHabit && bestSubj) {
    const steady4 = [
      `這週穩穩打卡 ${recent7Days} 天、累積答對 ${state.totalCorrect || 0} 題好厲害！最拿手的「${bestSubj.subj}」高達 ${bestSubj.acc}%，想換換口味時也可以去「${leastSubj.subj}」逛逛喔！`,
      `看到你持續累積的節奏真開心！「${bestSubj.subj}」已經超穩了，今天如果心情不錯，也可以帶我去「${leastSubj.subj}」探險 1 關～`,
      `連勝 ${state.winStreak || 0} 場太帥啦！你的「${bestSubj.subj}」實力超強，有空時我們也一起去「${leastSubj.subj}」找找新寶物吧！`,
      `每天進步一點點的感覺最棒了！想繼續刷拿手的「${bestSubj.subj}」，或是去「${leastSubj.subj}」換換風景，都可以由你決定喔！`
    ];
    coachLine = steady4[dayNum % steady4.length];
  } else if (bestSubj && leastSubj && bestSubj.subj !== leastSubj.subj) {
    const explore4 = [
      `「${bestSubj.subj}」已經越玩越順手囉！「${leastSubj.subj}」世界裡還藏著好多沒見過的小寶物，今天要不要花 3 分鐘去逛 1 關？`,
      `你的「${bestSubj.subj}」表現超亮眼（${bestSubj.acc}%）！順路帶我去「${leastSubj.subj}」開開眼界，說不定會掉稀有寶物喔～`,
      `「${bestSubj.subj}」答得又快又穩！如果想探索新地圖，「${leastSubj.subj}」那邊正等著你去點亮第一顆星喔！`,
      `好喜歡看你專心冒險的樣子！今天除了「${bestSubj.subj}」，也可以輕鬆挑 1 關「${leastSubj.subj}」試試看喔！`
    ];
    coachLine = explore4[dayNum % explore4.length];
  } else {
    coachLine = `你已經累積答對 ${state.totalCorrect || 0} 題囉！按照自己舒服的步調，每天開心冒險就超棒！`;
  }

  // 12-line Autonomous Daily Self-Goal ("今天我想自己決定")
  const SELF_GOAL_KEY = "sanrio_daily_self_goal_v1";
  const SELF_GOALS = [
    { id: "g1", label: "🌸 輕鬆玩 1 關" },
    { id: "g2", label: `<img decoding="sync" src="./assets/images/icons/icon_ui_chest_mini.webp" alt="" class="w-4 h-4 inline-block object-contain align-[-3px] mr-0.5" />逛逛寶箱` },
    { id: "g3", label: "⭐ 挑戰滿三星" }
  ];
  const GOAL_PICK_LINES = [
    "好棒的決定！自己定下的小目標，做起來最有動力喔！",
    "收到！今天我就當你的專屬小拉拉隊，陪你完成這個約定～",
    "喜歡你自己安排節奏的樣子！慢慢來，做完記得回來打勾喔！",
    "這個目標剛剛好又輕鬆！我們照自己的步調出發吧～",
    "太帥了，小主人自己規劃好了今天的冒險！加油加油！",
    "約定好囉！不管花多久，只要往這個方向走一步就超棒！"
  ];
  const GOAL_DONE_LINES = [
    "🎉 說到做到！自己訂的目標自己完成，你真的越來越獨立了！",
    "🌟 太佩服你了！能幫自己安排又確實完成，給自己一個大抱抱！",
    "✨ 耶～今日小約定達成！這種靠自己完成的成就感最閃亮了！",
    "🍮 哇！布丁狗幫你蓋上『自主小達人』滿分印章！明天也開心玩～",
    "🐾 帕恰狗擊掌！自己決定、自己完成，就是最厲害的冒險家！",
    "💖 好棒的自律力！今天可以舒舒服服去小屋陪小夥伴放鬆囉！"
  ];
  let selfGoal = null;
  try {
    const rawG = JSON.parse(localStorage.getItem(SELF_GOAL_KEY) || "null");
    if (rawG && rawG.date === todayKey) selfGoal = rawG;
  } catch (e) {}

  const rateRows = rates.map(r => `
    <div class="p-1.5 rounded-xl bg-white border border-pink-100 text-center">
      <div class="text-[11px] font-black text-stone-700">${r.subj}</div>
      <div class="text-xs sm:text-sm font-black text-amber-500">${r.starsSum}/${r.maxStars}★</div>
      <div class="text-[10px] font-bold text-pink-600">${r.ok > 0 ? "答對" + r.ok + "題" : "探索中"}</div>
    </div>
  `).join("");
  const parentAccSummary = rates.map(r => `${r.subj} ${r.tot > 0 ? r.acc + "%" : "未作答"}`).join("｜");

  showModal("📖 冒險手冊｜成長紀錄與設定", (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    ${getBookHubBar("radar")}
    <div class="space-y-3.5 mt-2">

      <div class="p-3 rounded-2xl bg-gradient-to-br from-pink-50 to-sky-50 border-2 border-pink-200 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="text-sm font-black text-pink-700">📊 五科成長星圖</div>
          <span class="px-2.5 py-0.5 rounded-full bg-gradient-to-r ${cpRank.cls} text-[11px] font-black shadow-xs whitespace-nowrap">實力 ${cpRank.code}｜戰力 ${cpScore.toLocaleString()}</span>
        </div>
        <svg viewBox="0 0 280 258" class="w-64 h-60 sm:w-72 sm:h-64 mx-auto block">
          ${gridPolys}
          ${axes}
          <polygon points="${mastPts}" fill="rgba(56, 189, 248, 0.18)" stroke="#0284c7" stroke-width="2.2" stroke-dasharray="4,3"/>
          <polygon points="${accPts}" fill="rgba(255, 122, 168, 0.35)" stroke="#ec4899" stroke-width="2.6"/>
        </svg>
        <div class="px-3 py-2.5 rounded-xl bg-white/90 border border-pink-200 text-xs text-stone-700 space-y-2">
          <div>
            <div class="font-black text-pink-700 leading-snug">🌸 粉紅實線・地圖 9 關答對數</div>
            <div class="font-bold text-stone-600 leading-snug">地圖上這科 1～9 關答對越多題，範圍越大！</div>
          </div>
          <div class="pt-1.5 border-t border-pink-100">
            <div class="font-black text-sky-700 leading-snug">⭐ 藍色虛線・地圖 9 關星星</div>
            <div class="font-bold text-stone-600 leading-snug">地圖上這科 1～9 關拿越多顆星，線條越滿！</div>
          </div>
        </div>
        <div class="grid grid-cols-5 gap-1">${rateRows}</div>
      </div>

      <div class="p-3 rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50 to-pink-50 border-2 border-amber-200 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs sm:text-sm font-black text-amber-900">🧭 今天我想自己決定</div>
          ${selfGoal && !selfGoal.done ? `<button id="btn-self-goal-done" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#D6F0E4] hover:bg-[#C3E7D6] border-2 border-[#7BC2A4] text-[#1E5D46] text-[11px] font-black shadow-2xs">✅ 我做到囉！</button>` : ""}
        </div>
        <div class="grid grid-cols-3 gap-1.5">
          ${SELF_GOALS.map(g => {
            const picked = selfGoal && selfGoal.id === g.id;
            return `<button type="button" data-self-goal="${g.id}" class="btn-pick-self-goal py-1.5 px-1 rounded-xl text-[11px] font-black border-2 ${picked ? (selfGoal.done ? "bg-[#D6F0E4] text-[#1E5D46] border-[#7BC2A4]" : "bg-[#FCE1EC] text-[#7D2B4C] border-[#E39BB8]") : "bg-white text-stone-700 border-amber-200 hover:bg-amber-50"}">${g.label}</button>`;
          }).join("")}
        </div>
        ${selfGoal ? `<div class="p-2 rounded-xl bg-white/90 border border-amber-200 text-xs font-black ${selfGoal.done ? "text-emerald-800" : "text-amber-900"}">${selfGoal.done ? GOAL_DONE_LINES[dayNum % GOAL_DONE_LINES.length] : GOAL_PICK_LINES[dayNum % GOAL_PICK_LINES.length]}</div>` : `<div class="text-[11px] font-bold text-stone-500 text-center">點一顆你想做的小目標，幫自己安排今天的冒險節奏吧！</div>`}
      </div>

      <div class="p-3 rounded-2xl bg-sky-50/70 border-2 border-sky-200 space-y-2.5">
        <div class="text-xs sm:text-sm font-black text-sky-900">🌱 我的冒險足跡與節奏</div>
        <div class="grid grid-cols-4 gap-1.5 text-center">
          <div class="p-1.5 rounded-xl bg-white border border-sky-100"><div class="text-[10px] text-stone-500 font-bold">累計答對</div><div class="text-xs font-black text-emerald-700">${state.totalCorrect || 0} 題</div></div>
          <div class="p-1.5 rounded-xl bg-white border border-sky-100"><div class="text-[10px] text-stone-500 font-bold">近7天打卡</div><div class="text-xs font-black text-sky-700">${recent7Days} / 7 天</div></div>
          <div class="p-1.5 rounded-xl bg-white border border-sky-100"><div class="text-[10px] text-stone-500 font-bold">最高連對</div><div class="text-xs font-black text-amber-600">${state.maxCombo || 0} 連</div></div>
          <div class="p-1.5 rounded-xl bg-white border border-sky-100"><div class="text-[10px] text-stone-500 font-bold">目前連勝</div><div class="text-xs font-black text-rose-600">${state.winStreak || 0} 場</div></div>
        </div>
        <div class="p-2.5 rounded-2xl bg-white border-2 border-pink-200 flex items-center gap-2.5">
          <div class="w-10 h-10 rounded-full bg-amber-50 border-2 border-amber-300 overflow-hidden shrink-0"><img decoding="sync" src="${capR.avatar}" alt="${capR.name}" class="w-full h-full object-cover" /></div>
          <div class="text-xs font-bold text-stone-700 leading-relaxed"><strong class="text-pink-700">${capR.name}：</strong>${coachLine}</div>
        </div>
      </div>

      <div class="p-3 rounded-2xl bg-white border-2 border-amber-200 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-1.5">
          <div class="text-xs sm:text-sm font-black text-amber-900">🎯 下次可以再熟練的主題</div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${wrongCnt > 0 ? `<button id="btn-radar-purify" class="sanrio-btn px-2.5 py-1 rounded-xl bg-[#E2E4FA] hover:bg-[#D4D7F8] text-[#373982] border border-[#9AA0DF] text-[11px] font-black whitespace-nowrap">⏰ 記憶小鬧鐘 (${typeof getDueWrongEntries === "function" ? getDueWrongEntries().length : wrongCnt}/${wrongCnt})</button>` : ""}
            <button id="btn-radar-exam" type="button" class="sanrio-btn px-2.5 py-1 rounded-xl bg-[#FFF0C8] hover:bg-[#FFE4A8] text-[#7A4A0A] border border-[#E5B05A] text-[11px] font-black whitespace-nowrap">🎯 去練【${studentWeakSubj}】主題</button>
          </div>
        </div>
        <div class="space-y-1.5">${weakHtml}</div>
      </div>

      <button id="btn-open-parent-center" type="button" class="sanrio-btn w-full p-3.5 rounded-2xl bg-gradient-to-r from-indigo-50 via-sky-50 to-amber-50 hover:from-indigo-100 border-2 border-indigo-300 flex items-center justify-between gap-2 text-left shadow-xs">
        <div class="min-w-0">
          <div class="text-sm font-black text-indigo-950 flex items-center gap-1.5">
            <span>🛡️ 家長管理中心</span>
            ${(typeof isParentLocked === "function" && isParentLocked()) ? `<span class="px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[10px] font-black">🔒 需密碼</span>` : `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">🔓 可開啟</span>`}
          </div>
          <div class="text-[11px] font-bold text-stone-600 mt-0.5">每週學習週報・爸媽鼓勵信・主修與護眼・好友信箱・存檔備份</div>
        </div>
        <span class="shrink-0 px-3 py-1.5 rounded-full bg-[#E2E4FA] text-[#373982] border border-[#9AA0DF] text-xs font-black">進入 ➜</span>
      </button>
    </div>
  `), false, { closeLabel: "🗺️ 返回地圖" });

  bindBookHubBar();

  document.querySelectorAll(".btn-pick-self-goal").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const gid = btn.getAttribute("data-self-goal") || "g1";
      try { localStorage.setItem(SELF_GOAL_KEY, JSON.stringify({ date: todayKey, id: gid, done: false })); } catch (e) {}
      openRadarAndBackupModal();
    });
  });
  const btnGoalDone = document.getElementById("btn-self-goal-done");
  if (btnGoalDone) {
    btnGoalDone.addEventListener("click", () => {
      SFX.win();
      if (selfGoal) {
        try { localStorage.setItem(SELF_GOAL_KEY, JSON.stringify({ date: todayKey, id: selfGoal.id, done: true })); } catch (e) {}
      }
      if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.55 } });
      openRadarAndBackupModal();
    });
  }

  const btnRadarExam = document.getElementById("btn-radar-exam");
  if (btnRadarExam) {
    btnRadarExam.addEventListener("click", () => {
      SFX.click();
      if (typeof openStarlightExamModal === "function") openStarlightExamModal(studentWeakSubj);
    });
  }

  document.querySelectorAll(".btn-radar-drill").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const sid = btn.getAttribute("data-drill-stage");
      closeModal();
      if (sid === "__PURIFY__") startPurifyMode();
      else if (sid) startStage(sid);
    });
  });
  const pCenterBtn = document.getElementById("btn-open-parent-center");
  if (pCenterBtn) pCenterBtn.addEventListener("click", () => {
    SFX.click();
    if (typeof openParentCenterEntry === "function") openParentCenterEntry("weekly");
  });
  const rPurify = document.getElementById("btn-radar-purify");
  if (rPurify) rPurify.addEventListener("click", () => { SFX.click(); if (typeof openMemoryAlarmModal === "function") openMemoryAlarmModal(); else { closeModal(); startPurifyMode(); } });
}


// ====== v6.5.0: ZERO-SPOILER HERO STORY RESOLVER & ENGLISH DOJO (星光英文練功房) ======
function resolveHeroStoryText(txt) {
  if (typeof txt !== "string") return txt;
  const cinOk = !!(state && state.cinnamonUnlocked);
  return txt
    .replace(/\{\{CIN_EN\}\}/g, cinOk ? "Cinnamoroll" : "Momo")
    .replace(/\{\{CIN_ZH\}\}/g, cinOk ? "大耳狗" : "雲朵好友");
}

function resolveHeroStoryInStages(stageList) {
  if (!Array.isArray(stageList)) return;
  stageList.forEach(st => {
    if (Array.isArray(st.questions)) {
      st.questions.forEach(q => {
        if (q.q) q.q = resolveHeroStoryText(q.q);
        if (q.hint) q.hint = resolveHeroStoryText(q.hint);
        if (q.explain) q.explain = resolveHeroStoryText(q.explain);
        if (q.ttsWord) q.ttsWord = resolveHeroStoryText(q.ttsWord);
        if (Array.isArray(q.opts)) q.opts = q.opts.map(resolveHeroStoryText);
      });
    }
    if (st.lesson) {
      if (Array.isArray(st.lesson.sampleDialog)) {
        st.lesson.sampleDialog.forEach(d => {
          if (d.spk) d.spk = resolveHeroStoryText(d.spk);
          if (d.en) d.en = resolveHeroStoryText(d.en);
          if (d.zh) d.zh = resolveHeroStoryText(d.zh);
        });
      }
      if (Array.isArray(st.lesson.warmup)) {
        st.lesson.warmup.forEach(w => {
          if (w.q) w.q = resolveHeroStoryText(w.q);
          if (w.hint) w.hint = resolveHeroStoryText(w.hint);
          if (w.ttsWord) w.ttsWord = resolveHeroStoryText(w.ttsWord);
          if (Array.isArray(w.opts)) w.opts = w.opts.map(resolveHeroStoryText);
        });
      }
    }
  });
}

function ensureEnglishDojoState() {
  if (!state.englishDojo || typeof state.englishDojo !== "object") {
    state.englishDojo = { progress: {}, pocket: [], spokenWords: [], dailyReward: { date: "", count: 0 }, warmupStageId: "" };
  }
  if (!state.englishDojo.progress) state.englishDojo.progress = {};
  if (!Array.isArray(state.englishDojo.pocket)) state.englishDojo.pocket = [];
  if (Array.isArray(state.englishDojo.pocketWords) && state.englishDojo.pocketWords.length) {
    const cm = state.englishDojo.pocketCustomMap || {};
    state.englishDojo.pocketWords.forEach(w => {
      const k = String(w || "").trim();
      if (k && !state.englishDojo.pocket.some(x => x && x.en === k)) {
        const c = cm[k] || { en: k, zh: "", icon: "⭐", phonics: "" };
        state.englishDojo.pocket.unshift(c);
      }
    });
    state.englishDojo.pocketWords = [];
  }
  if (!Array.isArray(state.englishDojo.spokenWords)) state.englishDojo.spokenWords = [];
  if (!Array.isArray(state.englishDojo.mastered1000)) state.englishDojo.mastered1000 = [];
  const today = getTodayStr();
  if (!state.englishDojo.dailyReward || state.englishDojo.dailyReward.date !== today) {
    state.englishDojo.dailyReward = { date: today, count: 0 };
  }
  return state.englishDojo;
}

function getDojoTreeBadge(gradeCode, stageId) {
  const dj = ensureEnglishDojoState();
  const key = `${gradeCode}_${stageId}`;
  const clears = dj.progress[key] || 0;
  const stageCleared = (state.clearedStages || []).includes(stageId);
  if (stageCleared && clears >= 1) return { icon: "🌟", label: "精通", cls: "bg-amber-100 text-amber-800 border-amber-300" };
  if (clears >= 3) return { icon: "🌷", label: "開花", cls: "bg-pink-100 text-pink-800 border-pink-300" };
  if (clears >= 1) return { icon: "🌱", label: "萌芽", cls: "bg-emerald-100 text-emerald-800 border-emerald-300" };
  return { icon: "🌰", label: "種子", cls: "bg-stone-100 text-stone-600 border-stone-300" };
}

let _dojoMaskMode = "none"; // "none" | "hideZh" | "hideEn"
let _dojoHideDlgZh = false;
let _dojoStepTab = "cards"; // "cards" | "theater" | "warmup"
let _dojoCardView = "auto"; // "auto" | "single" | "list"
let _dojoCardIdx = 0;
let _dojoMiniMode = "none"; // "none" | "match" | "spell"
let _dojoSwapIdx = 0;
let _dojoPeeked = false;
let _dojoHeardThisRender = false;
let _dojoMatchRound = 0;
let _dojoPortalGrade = "";
let _dojoVocabDeck = "core"; // "core" | "extra"
let _dojoDexTier = "1"; // "1"=核心300 | "3"=台灣小吃 | "2"=必學1000 | "all"=全部
let _dojoDexCat = "";
let _dojoDexQuery = "";
let _dojoDexOnlyTodo = false;
let _dojoDexLimit = 60;
let _dojoDexNotice = "";
const _dojoGradeStageCache = {};

function getDojoHeroAvatar(spkText) {
  const skin = (state && state.activeSkin) || "default";
  const s = String(spkText || "");
  if (s.includes("Pompompurin") || s.includes("布丁狗")) {
    return { img: getHeroSkinImg("purin", skin), side: "left", bg: "bg-amber-50 border-amber-300", nameCls: "text-amber-800" };
  }
  if (s.includes("Pochacco") || s.includes("帕恰狗")) {
    return { img: getHeroSkinImg("pochacco", skin), side: "right", bg: "bg-sky-50 border-sky-300", nameCls: "text-sky-800" };
  }
  if (state && state.cinnamonUnlocked && (s.includes("Cinnamoroll") || s.includes("大耳狗"))) {
    return { img: getHeroSkinImg("cinnamon", skin), side: "right", bg: "bg-cyan-50 border-cyan-300", nameCls: "text-cyan-800" };
  }
  return { img: "", emoji: "☁️", side: "right", bg: "bg-indigo-50 border-indigo-200", nameCls: "text-indigo-700" };
}

async function openDojoGradePortal(targetGrade, stageNum = 1) {
  if (targetGrade === CLOUD_GRADE || !targetGrade) {
    _dojoPortalGrade = "";
    openEnglishDojoModal(stageNum, false);
    return;
  }
  _dojoPortalGrade = targetGrade;
  if (!_dojoGradeStageCache[targetGrade]) {
    try {
      const bank = await loadGradeScript(targetGrade);
      const list = bank.buildStages(ASSETS);
      if (typeof MODULAR_GRADES !== "undefined" && MODULAR_GRADES.has(targetGrade) && typeof ensureSubjectBankLoaded === "function") {
        await ensureSubjectBankLoaded(targetGrade, "英文");
        if (typeof hydrateModularSubjectIntoStages === "function") {
          hydrateModularSubjectIntoStages(targetGrade, "英文", list);
        }
      }
      if (typeof resolveHeroStoryInStages === "function") resolveHeroStoryInStages(list);
      _dojoGradeStageCache[targetGrade] = list;
    } catch (e) {
      _dojoPortalGrade = "";
    }
  }
  openEnglishDojoModal(stageNum, false);
}



const MOEDICT_CACHE_KEY = "sanrio_moedict_cache_v1";
const MOEDICT_IDIOM_CACHE_KEY = "sanrio_moedict_idiom_v1";
const HANZI_STROKE_CACHE_KEY = "sanrio_hanzi_strokes_v1";
const ZH_BROWSE_LAST_KEY = "sanrio_zh_browse_last_v1";
const CHEST_LAST_TAB_KEY = "sanrio_chest_tab_v1";

const KID_SAFE_BLOCK_RE = /(性交|交媾|淫穢|猥褻|強姦|姦淫|娼妓|嫖妓|色情|春宮|賣淫|裸體|生殖器|陰莖|陰道|乳房|自慰|手淫|精液|性慾|發情|情色|亂倫|自殺|輕生|自殘|上吊|跳樓|割腕|服毒|毒品|吸毒|販毒|海洛因|安非他命|大麻|鴉片|賭博|賭場|賭鬼|殺人|兇殺|分屍|凌虐|虐殺|斬首|槍決|拷打|刑求|屍體|血腥|砍殺|強暴|髒話|粗話|他媽的|去死|王八蛋|下流|賤人|妓女|情婦|外遇|通姦|私通|墮胎|流產|酗酒|抽菸|菸草|淫蕩|荒淫|貪淫|賣身|嫖客|青樓|妓院)/;
const KID_SAFE_REFERRAL_MSG = "🍮 這個詞語比較深奧或屬於大人的用語，問問爸爸媽媽或老師，他們會用最清楚的方式解釋給你聽喔！";
const ZH_OFFLINE_CHAR_MSG = "📡 目前沒有連上網路喔！小字典裡暫時沒有這個字，等連上網路再問布丁狗，我馬上幫你查！";
const ZH_OFFLINE_IDIOM_MSG = "📡 目前沒有連上網路喔！小字典裡暫時沒有這個成語，等連上網路再問布丁狗，我馬上幫你查！";

function formatChestBadgeText(n) {
  const num = Number(n) || 0;
  return num > 9 ? "9+" : String(num);
}
function ensureZhPocketState() {
  if (typeof state !== "object" || !state) return { list: [], customDict: {} };
  if (!Array.isArray(state.zhPocket)) state.zhPocket = [];
  if (!state.customDict || typeof state.customDict !== "object") state.customDict = {};
  return { list: state.zhPocket, customDict: state.customDict };
}
function getMagicChestTotalCount() {
  const enCnt = (typeof ensureEnglishDojoState === "function" ? (ensureEnglishDojoState().pocket || []).length : 0);
  const zhList = ensureZhPocketState().list || [];
  const zhUnmastered = zhList.filter(x => x && (x.mastery || 0) < 3).length;
  return enCnt + zhUnmastered;
}
function updateMagicChestBadge() {
  const cntBadge = document.getElementById("cottage-pocket-cnt");
  const total = getMagicChestTotalCount();
  const label = formatChestBadgeText(total);
  if (cntBadge) {
    cntBadge.textContent = label;
    cntBadge.classList.toggle("hidden", total <= 0);
  }
  const zhHeaderBtn = document.getElementById("btn-zh-open-chest");
  if (zhHeaderBtn) {
    const cntEl = zhHeaderBtn.querySelector("[data-chest-cnt]");
    if (cntEl) cntEl.textContent = label;
  }
}
function isInZhPocket(type, key) {
  const { list } = ensureZhPocketState();
  return list.some(x => x && x.type === type && x.key === key);
}
function toggleZhPocketItem(item) {
  if (!item || !item.key) return false;
  const { list } = ensureZhPocketState();
  const idx = list.findIndex(x => x && x.type === item.type && x.key === item.key);
  let added = false;
  if (idx >= 0) {
    list.splice(idx, 1);
  } else {
    list.unshift({
      type: item.type || "char",
      key: item.key,
      title: item.title || item.key,
      zy: item.zy || "",
      sub: cleanDictDefForKids(item.sub || ""),
      isPoly: !!item.isPoly,
      mastery: 0,
      addedAt: Date.now()
    });
    if (list.length > 20) list.length = 20;
    added = true;
  }
  if (typeof saveState === "function") saveState();
  updateMagicChestBadge();
  return added;
}

function isKidSafeDictText(txt) {
  if (!txt) return true;
  return !KID_SAFE_BLOCK_RE.test(String(txt));
}
function cleanMoedictText(s) {
  return String(s || "").replace(/[`~]/g, "").replace(/\s+/g, " ").trim();
}
// Live purifier: strips classical dynasty/book citations appended to Moedict definitions (e.g., "。宋・蘇軾〈...〉")
function cleanDictDefForKids(s) {
  let t = cleanMoedictText(s);
  if (!t) return "";
  // Cut classical citation tails starting after a sentence period/semicolon
  t = t.replace(/[。；;]\s*(?:先秦|漢|魏|晉|南北朝|唐|宋|元|明|清|民國|《|〈|【|如[：:]「|語出|見《|引自)[\s\S]*$/, "。");
  t = t.replace(/[。；;]\s*[^。]{1,8}[・‧．·][^。]*[〈《「][\s\S]*$/, "。");
  t = t.replace(/\s*如[：:]「[^」]*」[。]?$/, "。");
  t = t.replace(/。{2,}$/, "。").trim();
  return t;
}
function getFirstCleanSentence(s) {
  const cl = cleanDictDefForKids(s);
  if (!cl) return "";
  const parts = cl.split(/[。！？]/).filter(Boolean);
  return parts.length ? (parts[0] + "。") : cl;
}
function getMoedictCache() {
  try { return JSON.parse(localStorage.getItem(MOEDICT_CACHE_KEY) || "{}") || {}; } catch (e) { return {}; }
}
function getMoedictIdiomCache() {
  try { return JSON.parse(localStorage.getItem(MOEDICT_IDIOM_CACHE_KEY) || "{}") || {}; } catch (e) { return {}; }
}
function getHanziStrokeCache() {
  try { return JSON.parse(localStorage.getItem(HANZI_STROKE_CACHE_KEY) || "{}") || {}; } catch (e) { return {}; }
}
function fetchWithTimeout(url, ms = 7000) {
  if (typeof AbortController === "function") {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), ms);
    return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(tid));
  }
  return fetch(url);
}

// Online on-demand stroke order (hanzi-writer-data) + localStorage cache
function fetchHanziStrokeData(ch) {
  return new Promise((resolve) => {
    if (!ch || ch.length !== 1) { resolve({ status: "not_found", data: null }); return; }
    const cache = getHanziStrokeCache();
    if (cache[ch] && Array.isArray(cache[ch].strokes)) {
      resolve({ status: "ok", source: "cache", data: cache[ch] });
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      resolve({ status: "offline", data: null });
      return;
    }
    fetchWithTimeout("https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/" + encodeURIComponent(ch) + ".json", 7000)
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (!d || !Array.isArray(d.strokes) || !d.strokes.length) {
          resolve({ status: "not_found", data: null });
          return;
        }
        const slim = { strokes: d.strokes };
        try {
          const keys = Object.keys(cache);
          if (keys.length > 180) delete cache[keys[0]];
          cache[ch] = slim;
          localStorage.setItem(HANZI_STROKE_CACHE_KEY, JSON.stringify(cache));
        } catch (e) {}
        resolve({ status: "ok", source: "online", data: slim });
      })
      .catch(() => resolve({ status: "offline", data: null }));
  });
}

function filterSafeCleanedDefs(rawDefs, maxCount) {
  const cleaned = rawDefs.map(cleanDictDefForKids).filter(Boolean).filter(isKidSafeDictText);
  const nonRef = cleaned.filter(x => !/^參見「/.test(x));
  return (nonRef.length ? nonRef : cleaned).slice(0, maxCount);
}

// Offline-first (db.rs -> localStorage -> Moedict online) + Kid-Safe Filter + Live Citation Purifier
function fetchMoedictCharInfo(ch, opts = {}) {
  return new Promise((resolve) => {
    if (!ch || ch.length !== 1) { resolve({ status: "not_found", info: null }); return; }
    const needDefs = !!opts.needDefs;
    const offlineRs = (window.SANRIO_ZH_HELPER && window.SANRIO_ZH_HELPER.rs && window.SANRIO_ZH_HELPER.rs[ch]) || null;
    if (offlineRs && !needDefs) {
      resolve({
        status: "ok",
        source: "offline",
        info: { r: offlineRs[0] || "", n: offlineRs[1], c: offlineRs[2], bops: [], defs: [] }
      });
      return;
    }
    const cache = getMoedictCache();
    if (cache[ch]) {
      const ci = Object.assign({}, cache[ch]);
      if (offlineRs) {
        if (!ci.r && offlineRs[0]) ci.r = offlineRs[0];
        if (ci.n === null && typeof offlineRs[1] === "number") ci.n = offlineRs[1];
        if (ci.c === null && typeof offlineRs[2] === "number") ci.c = offlineRs[2];
      }
      const rawDefs = ci.defs || [];
      const safeDefs = filterSafeCleanedDefs(rawDefs, 3);
      if (rawDefs.length > 0 && safeDefs.length === 0) {
        resolve({ status: "filtered", info: null });
        return;
      }
      ci.defs = safeDefs;
      resolve({ status: "ok", source: "cache", info: ci });
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      if (offlineRs) {
        resolve({
          status: "ok",
          source: "offline",
          info: { r: offlineRs[0] || "", n: offlineRs[1], c: offlineRs[2], bops: [], defs: [] }
        });
      } else {
        resolve({ status: "offline", info: null });
      }
      return;
    }
    fetchWithTimeout("https://www.moedict.tw/uni/" + encodeURIComponent(ch), 7000)
      .then(r => {
        if (r.status === 404) return { __notFound: true };
        return r.ok ? r.json() : null;
      })
      .then(d => {
        if (d && d.__notFound) { resolve({ status: "not_found", info: null }); return; }
        if (!d || !d.title) { resolve({ status: "not_found", info: null }); return; }
        const hets = Array.isArray(d.heteronyms) ? d.heteronyms : [];
        const bops = hets.map(h => h && h.bopomofo).filter(Boolean);
        const rawDefs = [];
        hets.forEach(h => {
          if (h && Array.isArray(h.definitions)) {
            h.definitions.forEach(df => {
              if (df && df.def) {
                const cl = cleanMoedictText(df.def);
                if (cl) rawDefs.push(cl);
              }
            });
          }
        });
        const safeDefs = filterSafeCleanedDefs(rawDefs, 3);
        if (rawDefs.length > 0 && safeDefs.length === 0) {
          resolve({ status: "filtered", info: null });
          return;
        }
        const info = {
          r: (offlineRs && offlineRs[0]) || d.radical || "",
          n: (offlineRs && typeof offlineRs[1] === "number") ? offlineRs[1] : ((typeof d.non_radical_stroke_count === "number") ? d.non_radical_stroke_count : null),
          c: (offlineRs && typeof offlineRs[2] === "number") ? offlineRs[2] : ((typeof d.stroke_count === "number") ? d.stroke_count : null),
          bops: [...new Set(bops)].slice(0, 4),
          defs: safeDefs
        };
        try {
          const keys = Object.keys(cache);
          if (keys.length > 400) delete cache[keys[0]];
          cache[ch] = info;
          localStorage.setItem(MOEDICT_CACHE_KEY, JSON.stringify(cache));
        } catch (e) {}
        resolve({ status: "ok", source: "online", info });
      })
      .catch(() => {
        if (offlineRs) {
          resolve({
            status: "ok",
            source: "offline",
            info: { r: offlineRs[0] || "", n: offlineRs[1], c: offlineRs[2], bops: [], defs: [] }
          });
        } else {
          resolve({ status: "offline", info: null });
        }
      });
  });
}

// Online Moedict fallback for idioms & words + localStorage cache + Kid-Safe + Citation Purifier
function fetchMoedictIdiomInfo(term) {
  return new Promise((resolve) => {
    const cleanTerm = String(term || "").trim();
    if (!cleanTerm || cleanTerm.length < 2) { resolve({ status: "not_found", info: null }); return; }
    if (!isKidSafeDictText(cleanTerm)) { resolve({ status: "filtered", info: null }); return; }
    const cache = getMoedictIdiomCache();
    if (cache[cleanTerm]) {
      const ci = cache[cleanTerm];
      const rawDefs = ci.defs || [];
      const safeDefs = filterSafeCleanedDefs(rawDefs, 2);
      if (rawDefs.length > 0 && safeDefs.length === 0) {
        resolve({ status: "filtered", info: null });
        return;
      }
      resolve({ status: "ok", source: "cache", info: Object.assign({}, ci, { defs: safeDefs }) });
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      resolve({ status: "offline", info: null });
      return;
    }
    fetchWithTimeout("https://www.moedict.tw/uni/" + encodeURIComponent(cleanTerm), 7000)
      .then(r => {
        if (r.status === 404) return { __notFound: true };
        return r.ok ? r.json() : null;
      })
      .then(d => {
        if (d && d.__notFound) { resolve({ status: "not_found", info: null }); return; }
        if (!d || !d.title) { resolve({ status: "not_found", info: null }); return; }
        const hets = Array.isArray(d.heteronyms) ? d.heteronyms : [];
        const bpmf = (hets[0] && hets[0].bopomofo) ? cleanMoedictText(hets[0].bopomofo) : "";
        const rawDefs = [];
        const safeExamples = [];
        const syns = [];
        const ants = [];
        hets.forEach(h => {
          if (!h || !Array.isArray(h.definitions)) return;
          h.definitions.forEach(df => {
            if (!df) return;
            if (df.def) {
              const cl = cleanMoedictText(df.def);
              if (cl) rawDefs.push(cl);
            }
            if (Array.isArray(df.example)) {
              df.example.forEach(ex => {
                const exCl = cleanMoedictText(ex).replace(/^如[：:]\s*/, "").replace(/^「|」$/g, "");
                if (exCl && isKidSafeDictText(exCl)) safeExamples.push(exCl);
              });
            }
            if (df.synonyms) {
              String(df.synonyms).split(/[,，、\s]+/).forEach(x => {
                const cx = cleanMoedictText(x);
                if (cx && isKidSafeDictText(cx) && !syns.includes(cx)) syns.push(cx);
              });
            }
            if (df.antonyms) {
              String(df.antonyms).split(/[,，、\s]+/).forEach(x => {
                const cx = cleanMoedictText(x);
                if (cx && isKidSafeDictText(cx) && !ants.includes(cx)) ants.push(cx);
              });
            }
          });
        });
        const safeDefs = filterSafeCleanedDefs(rawDefs, 2);
        if (rawDefs.length > 0 && safeDefs.length === 0) {
          resolve({ status: "filtered", info: null });
          return;
        }
        if (!safeDefs.length) { resolve({ status: "not_found", info: null }); return; }
        const info = {
          title: cleanMoedictText(d.title),
          bpmf,
          defs: safeDefs,
          example: safeExamples[0] || "",
          syns: syns.slice(0, 3),
          ants: ants.slice(0, 3)
        };
        try {
          const keys = Object.keys(cache);
          if (keys.length > 200) delete cache[keys[0]];
          cache[cleanTerm] = info;
          localStorage.setItem(MOEDICT_IDIOM_CACHE_KEY, JSON.stringify(cache));
        } catch (e) {}
        resolve({ status: "ok", source: "online", info });
      })
      .catch(() => resolve({ status: "offline", info: null }));
  });
}

function getNormalizedPolyList(db, ch) {
  const raw = db && db.poly && db.poly[ch];
  if (!Array.isArray(raw)) return [];
  return raw.map(item => Array.isArray(item) ? { zy: item[0] || "", ex: item[1] || "" } : { zy: String(item || ""), ex: "" }).filter(x => x.zy);
}

// ====== 🍮 v6.46.0 布丁狗生字＆成語小助手（8×31 寫作情境、雙向相近相反同步、歷史返回棧、3層口語/AI搜尋、水彩粉彩全面翻新） ======
const ZH_RECENT_IDIOMS_KEY = "sanrio_zh_recent_idioms_v1";

// 第 2 層：國小寫作口語離線對照表（涵蓋日常情緒、學校、運動會、戶外教學、家庭旅遊等 65+ 組高頻口語）
const ZH_COLLOQUIAL_IDIOM_MAP = [
  { keys: ["超開心","好開心","很開心","超快樂","爽翻","樂翻","好高興","笑死","全家一起笑"], idioms: ["眉開眼笑","興高采烈","歡天喜地","手舞足蹈","心花怒放","笑逐顏開","其樂融融","喜出望外"] },
  { keys: ["氣炸","氣死","超生氣","很生氣","超怒","發火","火大","超氣"], idioms: ["火冒三丈","怒髮衝冠","氣急敗壞","勃然大怒","暴跳如雷","咬牙切齒"] },
  { keys: ["超緊張","很緊張","心跳超快","嚇死","好害怕","超怕","嚇一跳","嚇到","發抖"], idioms: ["忐忑不安","心驚膽戰","七上八下","驚弓之鳥","杯弓蛇影","大吃一驚","目瞪口呆","提心吊膽"] },
  { keys: ["超難過","好難過","想哭","哭死","快哭","好傷心","很傷心","後悔","超後悔"], idioms: ["垂頭喪氣","無精打采","熱淚盈眶","悔不當初","灰心喪氣","痛哭流涕","感同身受"] },
  { keys: ["好尷尬","超尷尬","想鑽地洞","丟臉","好害羞"], idioms: ["無地自容","面紅耳赤","手足無措","不知所措"] },
  { keys: ["超感動","好感動","謝謝","很感謝"], idioms: ["熱淚盈眶","感同身受","銘感五內","感激不盡","飲水思源"] },
  { keys: ["好無聊","超無聊","沒事做","發呆","魂不守舍","不專心","分心"], idioms: ["無所事事","百無聊賴","遊手好閒","心不在焉","漫不經心","魂不守舍","三心二意"] },
  { keys: ["跑超快","飛奔","衝第一","甩開大家","超快","很快","時間好快"], idioms: ["健步如飛","風馳電掣","一馬當先","遙遙領先","光陰似箭","日月如梭","日新月異","急起直追"] },
  { keys: ["吃超快","一直吃","吃不停","超好吃","好好吃","流口水","美食"], idioms: ["狼吞虎嚥","大快朵頤","津津有味","垂涎三尺","讚不絕口","食指大動"] },
  { keys: ["睡超熟","叫不醒","好想睡","睡不著","失眠","太興奮睡不著"], idioms: ["高枕無憂","昏昏欲睡","輾轉難眠","夜不能寐","興致勃勃"] },
  { keys: ["一直看","盯著看","看很仔細","好認真","超認真","很專心","超專心"], idioms: ["目不轉睛","全神貫注","聚精會神","專心致志","一絲不苟","鉅細靡遺","兢兢業業"] },
  { keys: ["講不停","很吵","超吵","一直講","七嘴八舌","超大聲","耳朵快聾","加油聲","喊破喉嚨"], idioms: ["喋喋不休","七嘴八舌","人聲鼎沸","震耳欲聾","響徹雲霄","聲嘶力竭","口若懸河"] },
  { keys: ["完蛋","慘了","搞砸","弄糟","掉棒","失誤","考超爛","慘兮兮"], idioms: ["功虧一簣","一敗塗地","束手無策","措手不及","名落孫山","一塌糊塗","弄巧成拙","畫蛇添足"] },
  { keys: ["好險","差一點","嚇死人","救回來","化險為夷"], idioms: ["千鈞一髮","化險為夷","有驚無險","轉危為安","逢凶化吉"] },
  { keys: ["終於成功","超順利","大成功","很順利","很簡單"], idioms: ["大功告成","馬到成功","一帆風順","水到渠成","事半功倍","如魚得水","駕輕就熟"] },
  { keys: ["白忙","白做","沒用","白費","浪費時間","放棄"], idioms: ["徒勞無功","前功盡棄","竹籃打水","半途而廢","紙上談兵","拔苗助長","刻舟求劍"] },
  { keys: ["突然想到","有點子","靈感","想通","懂了","發現秘密","真相"], idioms: ["靈機一動","突發奇想","茅塞頓開","豁然開朗","恍然大悟","水落石出","真相大白","急中生智"] },
  { keys: ["超乾淨","亮晶晶","打掃","擦亮亮","好整齊","排隊"], idioms: ["一塵不染","窗明几淨","煥然一新","井然有序","魚貫而行","有條不紊","一絲不苟"] },
  { keys: ["超亂","好亂","像豬窩","亂七八糟","一團亂"], idioms: ["亂七八糟","雜亂無章","杯盤狼藉","雞飛狗跳","手忙腳亂"] },
  { keys: ["一模一樣","好像","像真的","超逼真","畫超像"], idioms: ["維妙維肖","如出一轍","栩栩如生","一模一樣","身歷其境"] },
  { keys: ["超厲害","好厲害","佩服","考超好","進步多","超聰明","好聰明"], idioms: ["刮目相看","甘拜下風","出類拔萃","名列前茅","突飛猛進","一鳴驚人","鶴立雞群","觸類旁通","舉一反三"] },
  { keys: ["聽不懂","霧煞煞","看不懂","不懂","一頭霧水"], idioms: ["一知半解","一無所知","囫圇吞棗","莫名其妙","丈二金剛","對牛彈琴"] },
  { keys: ["隨便寫","亂畫","很粗心","超粗心","忘記帶","丟東西","超懶","懶惰"], idioms: ["草率行事","敷衍了事","馬馬虎虎","丟三落四","守株待兔","不勞而獲","虎頭蛇尾","走馬看花"] },
  { keys: ["吵架","翻臉","生氣不理","對立"], idioms: ["針鋒相對","反目成仇","唇槍舌劍","水火不容","不歡而散"] },
  { keys: ["一起合作","合作","齊心","拉繩子","團結","幫忙","好朋友"], idioms: ["同心協力","萬眾一心","通力合作","眾志成城","相輔相成","相得益彰","守望相助","青梅竹馬","患難與共"] },
  { keys: ["累到不行","超累","喘到爆","走到腿軟","腳超酸","好累"], idioms: ["筋疲力盡","氣喘吁吁","精疲力竭","疲憊不堪","步履蹣跚","寸步難行"] },
  { keys: ["不放棄","拼到最後","跌倒爬起來","拼了命","超努力","很努力","加油"], idioms: ["全力以赴","咬緊牙關","捲土重來","百折不撓","越挫越勇","再接再厲","力爭上游","東山再起"] },
  { keys: ["風景美","好漂亮","像畫一樣","超美","春天","天氣好"], idioms: ["如詩如畫","湖光山色","美不勝收","山明水秀","鳥語花香","風和日麗","春暖花開","大開眼界","嘆為觀止"] },
  { keys: ["迷路","找不到路","不知怎麼辦"], idioms: ["迷途知返","不知所措","進退兩難","走投無路","老馬識途"] },
  { keys: ["下大雨","沒帶傘","淋濕","暴風雨"], idioms: ["傾盆大雨","措手不及","狼狽不堪","狂風暴雨","未雨綢繆"] },
  { keys: ["塞車","動不了","人擠人","好多人","蚊子超多","超多","很多"], idioms: ["水洩不通","人山人海","摩肩接踵","五花八門","千奇百怪","源源不絕","四面八方","成群結隊","防不勝防"] },
  { keys: ["不想回家","捨不得","好玩"], idioms: ["樂不思蜀","依依不捨","流連忘返","回味無窮"] },
  { keys: ["超驕傲","很驕傲","自大","自私","愛炫耀","吹牛"], idioms: ["自以為是","夜郎自大","井底之蛙","班門弄斧","狐假虎威","目中無人","得寸進尺"] },
  { keys: ["超勇敢","很勇敢","誠實","守信用","有禮貌","謙虛"], idioms: ["見義勇為","奮不顧身","一諾千金","拾金不昧","從善如流","謙虛謹慎","一視同仁"] },
  { keys: ["動物","小狗","小貓","馬","老虎","龍","鳥","魚","蛇","兔子"], idioms: ["畫蛇添足","井底之蛙","守株待兔","亡羊補牢","畫龍點睛","馬到成功","狐假虎威","驚弓之鳥","杯弓蛇影","鶴立雞群","生龍活虎","龍騰虎躍","對牛彈琴","如魚得水"] },
  { keys: ["數字","一","二","三","四","五","七","八","九","十","百","千","萬"], idioms: ["一舉兩得","兩全其美","三思而行","四面八方","五花八門","七嘴八舌","八仙過海","九牛一毛","十全十美","百發百中","千奇百怪","萬眾一心"] }
];


// ============================================================================
// v6.50.46 (Batch 3): ✏️ 國語小助手「布丁狗造句小教練」（語音預覽＋開頭靈感＋拍紙本作業＋得意造句收藏）
// ============================================================================
const ZH_SENT_DAILY_KEY = "sanrio_rpg_zh_sent_daily_v1";
const ZH_SENT_SAVED_KEY = "sanrio_rpg_zh_my_sentences_v1";
const ZH_SENT_DAILY_CAP = 6;
const ZH_SENT_SAVED_MAX = 8;
let _zhSentReqSeq = 0;

function _zhSentGetDailyUsed() {
  const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  try {
    const obj = JSON.parse(localStorage.getItem(ZH_SENT_DAILY_KEY) || "null");
    if (obj && obj.date === today) return Math.max(0, Number(obj.count) || 0);
  } catch (_) {}
  return 0;
}

function _zhSentMarkDailyUsed() {
  const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  const next = _zhSentGetDailyUsed() + 1;
  try {
    localStorage.setItem(ZH_SENT_DAILY_KEY, JSON.stringify({ date: today, count: next }));
  } catch (_) {}
  return next;
}

function _zhSentLoadSaved() {
  try {
    const arr = JSON.parse(localStorage.getItem(ZH_SENT_SAVED_KEY) || "[]");
    if (Array.isArray(arr)) return arr.filter(x => x && x.term && x.sentence);
  } catch (_) {}
  return [];
}

function _zhSentSaveEntry(term, sentence) {
  const list = _zhSentLoadSaved().filter(x => !(x.term === term && x.sentence === sentence));
  const today = (typeof getTodayStr === "function") ? getTodayStr().replace(/-/g, "/") : "";
  list.unshift({ id: "zs_" + Date.now().toString(36), term, sentence, date: today });
  try {
    localStorage.setItem(ZH_SENT_SAVED_KEY, JSON.stringify(list.slice(0, ZH_SENT_SAVED_MAX)));
  } catch (_) {}
}

function _zhSentBuildStarters(term, cat) {
  const c = String(cat || "");
  if (/情緒|心情|性格/.test(c)) {
    return [`聽到這個好消息後，我開心地`, `比賽開始前，站在起跑線上的大家`, `面對這個小挑戰，布丁狗依然`];
  }
  if (/自然|景物|季節|時間/.test(c)) {
    return [`週末跟著家人去郊外散步時，眼前的風景`, `傍晚微風輕輕吹過，天邊的雲朵`, `春天來了，公園裡的花草樹木`];
  }
  if (/學習|努力|態度|合作/.test(c)) {
    return [`為了把這件事做好，班上同學決定`, `雖然一開始有點不熟練，但他還是`, `每天放學後，我都會花一點時間`];
  }
  return [
    `今天放學回家的路上，我看到`,
    `週末和家人一起出去玩時，大家`,
    `在故事書裡，主角遇見難題後決定`
  ];
}

function _zhBindSentenceCoachSlot(slotEl) {
  if (!slotEl) return;
  const term = String(slotEl.getAttribute("data-sc-term") || "").trim();
  const meaning = String(slotEl.getAttribute("data-sc-meaning") || "").trim();
  const cat = String(slotEl.getAttribute("data-sc-cat") || "").trim();
  if (!term) return;

  const cloudAiOk = (typeof isCloudAiAllowed === "function")
    ? isCloudAiAllowed()
    : !!(typeof cloudSession === "object" && cloudSession && cloudSession.apiUrl && cloudSession.familyKey && cloudSession.aiAllowed !== false);
  const canAi = !(typeof state === "object" && state && state.aiIdiomHelperEnabled === false) && cloudAiOk;
  if (!canAi) return;
  const getZhSentCap = () => (typeof getCloudAiQuotaCap === "function") ? getCloudAiQuotaCap(ZH_SENT_DAILY_CAP) : ZH_SENT_DAILY_CAP;

  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m])));
  const wc = (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe : (x => x);
  const purinAv = (typeof ASSETS !== "undefined" && ASSETS.avatarPurin) || "./assets/avatar_purin.webp";
  const starters = _zhSentBuildStarters(term, cat);

  let expanded = false;
  let draftText = "";
  let inputMode = "text";
  let starterIdx = 0;
  let coachState = null;
  let savedJustNow = false;
  let listening = false;
  let composing = false;

  const renderSlot = () => {
    if (!slotEl || !document.body.contains(slotEl)) return;
    const sentCap = getZhSentCap();
    const rem = Math.max(0, sentCap - _zhSentGetDailyUsed());
    const mySavedForTerm = _zhSentLoadSaved().filter(x => x.term === term);
    const isLoading = !!(coachState && coachState.status === "loading");

    if (!expanded) {
      slotEl.innerHTML = wc(`
        <button type="button" class="btn-zh-sc-expand sanrio-btn w-full py-2 px-3 rounded-2xl bg-gradient-to-r from-[#FFF6FA] via-[#FAF4FF] to-[#FFFBF0] hover:from-[#FCEBF2] hover:to-[#FFF2D9] border-2 border-[#DFB9E8] flex items-center justify-between gap-2 shadow-2xs">
          <span class="inline-flex items-center gap-1.5 text-xs font-black text-[#58266E] min-w-0">
            <img src="${purinAv}" alt="布丁狗" decoding="sync" class="w-6 h-6 rounded-full bg-white border border-amber-300 object-cover shrink-0" />
            <span class="truncate">✏️ 用「${esc(term)}」造個句子給布丁狗看</span>
          </span>
          <span class="px-2 py-0.5 rounded-full bg-white border border-[#D4C3F0] text-[10.5px] font-black text-[#5B3A8C] shrink-0 whitespace-nowrap">今日剩 ${rem}/${sentCap}</span>
        </button>`);
      const exBtn = slotEl.querySelector(".btn-zh-sc-expand");
      if (exBtn) exBtn.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); expanded = true; renderSlot(); });
      return;
    }

    let fbHtml = "";
    if (coachState && coachState.status === "loading") {
      fbHtml = `
        <div class="p-3 rounded-2xl bg-[#FFFBF0] border border-[#EBD09B] flex items-center gap-2">
          <img src="${purinAv}" alt="布丁狗" decoding="sync" class="w-8 h-8 rounded-full bg-white border border-amber-300 object-cover shrink-0 animate-bounce" />
          <span class="text-xs font-black text-[#7A4A0A] animate-pulse">布丁狗正戴上小眼鏡仔細看你的造句…</span>
        </div>`;
    } else if (coachState && coachState.status === "filtered") {
      fbHtml = `
        <div class="p-3 rounded-2xl bg-[#FFF5F8] border border-[#F0C6D6] text-xs font-black text-[#6E1F3F] text-center">
          🛡️ 這句話有點不太適合小學生喔，我們換個開心的生活句子試試看吧！
        </div>`;
    } else if (coachState && (coachState.status === "error" || coachState.status === "limit" || coachState.status === "offline")) {
      const m = coachState.msg || (coachState.status === "limit"
        ? `今天的造句小教練已練滿 ${sentCap} 次囉，明天再來寫給布丁狗看！`
        : (coachState.status === "offline" ? "目前沒有網路，連上網路就能讓布丁狗幫你看造句喔！" : "布丁狗剛剛揉了一下眼睛，請再送一次試試！"));
      fbHtml = `<div class="p-2.5 rounded-xl bg-[#FFFBF0] border border-[#ECD094] text-xs font-bold text-[#7A4A0A]">💡 ${esc(m)}</div>`;
    } else if (coachState && coachState.status === "ok") {
      const st = coachState;
      const compareHtml = (st.wrongPart && st.rightPart) ? `
        <div class="flex flex-wrap items-center gap-1 pt-1 text-[11px] font-black leading-snug">
          <span class="px-2 py-0.5 rounded-lg bg-[#FFF0F4] border border-[#F2C2D0] text-[#9B2246]">✕ ${esc(st.wrongPart)}</span>
          <span class="text-stone-400">➜</span>
          <span class="px-2 py-0.5 rounded-lg bg-[#EBF9F1] border border-[#A8DEC4] text-[#17593F]">✓ ${esc(st.rightPart)}</span>
        </div>` : "";
      fbHtml = `
        <div class="p-3 rounded-2xl border-2 ${st.passed ? "bg-[#F0FAF4] border-[#8CD2B0]" : "bg-[#FFFBF0] border-[#EBD09B]"} space-y-2 shadow-2xs">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-1.5">
              <img src="${purinAv}" alt="布丁狗" decoding="sync" class="w-8 h-8 rounded-full bg-white border-2 border-amber-300 object-cover shrink-0" />
              <span class="px-2 py-0.5 rounded-full text-[11px] font-black border ${st.passed ? "bg-[#D6F0E4] border-[#7BC2A4] text-[#1E5D46]" : "bg-[#FFF0C8] border-[#E5B05A] text-[#7A4A0A]"}">${st.passed ? "🏆 小作家過關章！" : "✨ 這樣改更閃亮"}</span>
            </div>
            <button type="button" class="btn-zh-sc-say-fb sanrio-btn px-2.5 py-0.5 rounded-full bg-white border border-amber-300 text-amber-900 text-[11px] font-black">🔊 唸回饋</button>
          </div>
          ${st.transcribed && inputMode === "photo" ? `<div class="text-[11px] font-bold text-stone-500 bg-white/80 px-2.5 py-1 rounded-xl border border-stone-200">📷 辨識句子：「${esc(st.transcribed)}」</div>` : ""}
          <div class="text-xs sm:text-sm font-black text-stone-800 leading-relaxed">🌟 ${esc(st.praise)}</div>
          ${st.suggestion ? `<div class="text-xs font-bold text-stone-700 leading-relaxed">💡 ${esc(st.suggestion)}</div>` : ""}
          ${compareHtml}
          ${st.bonusExample ? `<div class="p-2 rounded-xl bg-white/90 border border-sky-200 text-xs font-bold text-[#1A5478]">📖 布丁狗參考句：${esc(st.bonusExample)}</div>` : ""}
          ${st.passed && st.transcribed ? `
            <div class="flex justify-end">
              <button type="button" class="btn-zh-sc-save sanrio-btn px-3 py-1 rounded-full text-[11px] font-black border ${savedJustNow ? "bg-[#D6F0E4] border-[#7BC2A4] text-[#1E5D46]" : "bg-white hover:bg-pink-50 border-[#DF8EAA] text-[#6E1F3F]"}">${savedJustNow ? "✓ 已收進我的得意造句" : "⭐ 收進我的得意造句"}</button>
            </div>` : ""}
        </div>`;
    }

    const savedListHtml = mySavedForTerm.length ? `
      <div class="p-2 rounded-xl bg-white/90 border border-[#EEDAB8] space-y-1">
        <div class="text-[10.5px] font-black text-[#7A4A0A]">⭐ 你之前寫過的得意造句：</div>
        ${mySavedForTerm.slice(0, 2).map(s => `<div class="text-xs font-bold text-stone-700 leading-snug">「${esc(s.sentence)}」<span class="text-[10px] text-stone-400 ml-1">${esc(s.date)}</span></div>`).join("")}
      </div>` : "";

    slotEl.innerHTML = wc(`
      <div class="p-3 rounded-2xl bg-[#FAF6FF] border-2 border-[#D8C5F2] space-y-2.5 shadow-2xs">
        <div class="flex items-center justify-between gap-2">
          <div class="inline-flex items-center gap-1.5 text-xs font-black text-[#4A2E7A]">
            <img src="${purinAv}" alt="布丁狗" decoding="sync" class="w-6 h-6 rounded-full bg-white border border-amber-300 object-cover shrink-0" />
            <span>布丁狗造句小教練（今日剩 ${rem}/${sentCap}）</span>
          </div>
          <button type="button" class="btn-zh-sc-collapse px-2 py-0.5 rounded-full bg-white border border-[#D4C3F0] text-[11px] font-black text-stone-500">收起 ▴</button>
        </div>

        <div class="flex items-center gap-1.5 flex-wrap">
          <button type="button" class="btn-zh-sc-voice sanrio-btn px-2.5 py-1.5 rounded-xl border-2 text-xs font-black inline-flex items-center gap-1 ${listening ? "bg-[#FDE2E6] border-[#EA9AA8] text-[#8E2D3D] animate-pulse" : "bg-[#FFF0C8] hover:bg-[#FFE3A3] border-[#E5B05A] text-[#7A4A0A]"}">
            ${listening ? "🎙️ 聆聽中…講完會先顯示" : "🎙️ 用說的造句（先預覽）"}
          </button>
          <button type="button" class="btn-zh-sc-starter sanrio-btn px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#F3EBFF] border border-[#D4C3F0] text-[#4A2E7A] text-xs font-black">💡 給我開頭靈感</button>
          <label class="btn-zh-sc-photo-lbl sanrio-btn cursor-pointer px-2.5 py-1.5 rounded-xl bg-[#EBF7FD] hover:bg-[#D7EFFA] border border-[#96CBEB] text-[#1A5478] text-xs font-black inline-flex items-center gap-1 ${isLoading ? "opacity-50 pointer-events-none" : ""}">
            <span>📷 拍造句本</span>
            <input type="file" accept="image/*" capture="environment" class="inp-zh-sc-photo hidden" ${isLoading ? "disabled" : ""} />
          </label>
        </div>

        <div class="space-y-1.5">
          <textarea rows="2" maxlength="70" placeholder="用「${esc(term)}」說或寫一句話（語音說完可先檢查再送出喔！）" class="inp-zh-sc-text w-full px-3 py-2 rounded-xl border-2 border-[#D8C5F2] bg-white text-xs sm:text-sm font-bold text-stone-800 resize-none focus:outline-none focus:border-[#A888DC]">${esc(draftText)}</textarea>
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10.5px] font-bold text-[#6E568E]">${inputMode === "voice" ? "🎙️ 語音模式：會包容同音錯字喔！" : "不打分數，布丁狗只給你鼓勵和小建議～"}</span>
            <button type="button" ${isLoading ? "disabled" : ""} class="btn-zh-sc-submit sanrio-btn px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FAD9E6] to-[#FFE8C8] hover:from-[#F6C4D8] hover:to-[#FCDCA8] border-2 border-[#DF8EAA] text-[#6E1F3F] text-xs font-black whitespace-nowrap shadow-2xs ${isLoading ? "opacity-50 pointer-events-none" : ""}">🍮 給布丁狗看</button>
          </div>
        </div>

        ${fbHtml}
        ${savedListHtml}
      </div>`);

    const ta = slotEl.querySelector(".inp-zh-sc-text");
    if (ta) {
      ta.addEventListener("compositionstart", () => { composing = true; });
      ta.addEventListener("compositionend", () => { composing = false; draftText = ta.value; });
      ta.addEventListener("input", () => { draftText = ta.value; if (inputMode !== "voice") inputMode = "text"; });
    }
    const colBtn = slotEl.querySelector(".btn-zh-sc-collapse");
    if (colBtn) colBtn.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); expanded = false; renderSlot(); });

    const stBtn = slotEl.querySelector(".btn-zh-sc-starter");
    if (stBtn) stBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      draftText = starters[starterIdx % starters.length];
      starterIdx += 1;
      inputMode = "text";
      renderSlot();
      const ta2 = slotEl.querySelector(".inp-zh-sc-text");
      if (ta2) { ta2.focus(); ta2.selectionStart = ta2.selectionEnd = ta2.value.length; }
    });

    const vBtn = slotEl.querySelector(".btn-zh-sc-voice");
    if (vBtn) vBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        coachState = { status: "error", msg: "這個瀏覽器不支援語音輸入，請直接打字、手寫或拍造句本喔！" };
        renderSlot();
        return;
      }
      if (listening) return;
      try {
        const rec = new SR();
        rec.lang = "zh-TW";
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        listening = true;
        renderSlot();
        rec.onresult = (ev) => {
          const spoken = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || "";
          const clean = String(spoken).trim().slice(0, 70);
          if (clean) {
            draftText = (draftText && starters.includes(draftText.trim())) ? (draftText + clean).slice(0, 70) : clean;
            inputMode = "voice";
          }
        };
        rec.onend = () => { listening = false; renderSlot(); };
        rec.onerror = () => { listening = false; renderSlot(); };
        rec.start();
      } catch (_) {
        listening = false;
        renderSlot();
      }
    });

    const sendCoachReq = (modeNow, textVal, imgB64) => {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        coachState = { status: "offline" };
        renderSlot();
        return;
      }
      if (_zhSentGetDailyUsed() >= getZhSentCap()) {
        coachState = { status: "limit" };
        renderSlot();
        return;
      }
      if (modeNow !== "photo") {
        const t = String(textVal || "").trim();
        if (t.length < 4) {
          coachState = { status: "error", msg: "句子再寫長一點點（至少 4 個字），布丁狗比較好幫你看喔！" };
          renderSlot();
          return;
        }
        if (typeof isKidSafeDictText === "function" && !isKidSafeDictText(t)) {
          coachState = { status: "filtered" };
          renderSlot();
          return;
        }
      }
      const mySeq = ++_zhSentReqSeq;
      savedJustNow = false;
      coachState = { status: "loading" };
      renderSlot();

      fetch(cloudSession.apiUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "coachSentence",
          familyKey: cloudSession.familyKey || "",
          grade: (typeof CLOUD_GRADE === "string" && CLOUD_GRADE) ? CLOUD_GRADE : "G4",
          term: term,
          meaning: meaning,
          inputMode: modeNow,
          sentence: modeNow === "photo" ? "" : String(textVal || "").trim().slice(0, 80),
          imageBase64: modeNow === "photo" ? imgB64 : "",
          cinnamonUnlocked: !!(typeof state === "object" && state && (state.cinnamonUnlocked || state.cinnamorollUnlocked))
        })
      })
        .then(r => (r && r.ok) ? r.json() : null)
        .then(data => {
          if (_zhSentReqSeq !== mySeq || !document.body.contains(slotEl)) return;
          if (!data || !data.ok) {
            coachState = { status: "error", msg: (data && data.error) || "" };
            renderSlot();
            return;
          }
          if (data.safe === false) {
            coachState = { status: "filtered" };
            renderSlot();
            return;
          }
          _zhSentMarkDailyUsed();
          coachState = {
            status: "ok",
            transcribed: data.transcribed || textVal || "",
            passed: !!data.passed,
            praise: data.praise || "",
            suggestion: data.suggestion || "",
            wrongPart: data.wrongPart || "",
            rightPart: data.rightPart || "",
            bonusExample: data.bonusExample || ""
          };
          if (coachState.passed && typeof SFX !== "undefined") SFX.win();
          renderSlot();
        })
        .catch(() => {
          if (_zhSentReqSeq !== mySeq || !document.body.contains(slotEl)) return;
          coachState = { status: "error" };
          renderSlot();
        });
    };

    const subBtn = slotEl.querySelector(".btn-zh-sc-submit");
    if (subBtn) subBtn.addEventListener("click", () => {
      if (composing || (coachState && coachState.status === "loading")) return;
      if (typeof SFX !== "undefined") SFX.click();
      sendCoachReq(inputMode === "voice" ? "voice" : "text", draftText, "");
    });

    const photoInp = slotEl.querySelector(".inp-zh-sc-photo");
    if (photoInp) photoInp.addEventListener("change", async () => {
      if (coachState && coachState.status === "loading") return;
      const f = photoInp.files && photoInp.files[0];
      if (!f) return;
      if (typeof SFX !== "undefined") SFX.click();
      inputMode = "photo";
      coachState = { status: "loading" };
      renderSlot();
      try {
        let b64 = "";
        if (typeof compressImageToBase64 === "function") {
          b64 = await compressImageToBase64(f, 1024, 0.78);
        } else {
          b64 = await new Promise((res, rej) => {
            const rd = new FileReader();
            rd.onload = () => res(String(rd.result || "").replace(/^data:[^;]+;base64,/, ""));
            rd.onerror = rej;
            rd.readAsDataURL(f);
          });
        }
        sendCoachReq("photo", "", b64);
      } catch (_) {
        coachState = { status: "error", msg: "照片讀取失敗，請再拍一次清楚的造句本喔！" };
        renderSlot();
      }
    });

    const sayFbBtn = slotEl.querySelector(".btn-zh-sc-say-fb");
    if (sayFbBtn && coachState && coachState.status === "ok") {
      sayFbBtn.addEventListener("click", () => {
        if (typeof SFX !== "undefined") SFX.click();
        const txt = `布丁狗說：${coachState.praise}${coachState.suggestion ? "。" + coachState.suggestion : ""}`;
        if (typeof speakText === "function") speakText(txt, "zh-TW", 0.94);
      });
    }
    const saveSentBtn = slotEl.querySelector(".btn-zh-sc-save");
    if (saveSentBtn && coachState && coachState.transcribed) {
      saveSentBtn.addEventListener("click", () => {
        if (typeof SFX !== "undefined") SFX.win();
        _zhSentSaveEntry(term, coachState.transcribed);
        savedJustNow = true;
        renderSlot();
      });
    }
  };

  renderSlot();
}

async function openZhHelperModal(opts = {}) {
  const fromCottage = !!opts.fromCottage;
  const cardOnly = !!opts.cardOnly;
  const onBackToChest = typeof opts.onBackToChest === "function" ? opts.onBackToChest : null;
  const _zhSessionId = "zh_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
  let _zhHelperClosed = false;
  let strokeAnimTimer = null;
  const stopStrokeAnim = () => {
    if (strokeAnimTimer) { clearInterval(strokeAnimTimer); strokeAnimTimer = null; }
  };
  const _isZhHelperAlive = () => {
    if (_zhHelperClosed) return false;
    if (cardOnly && !document.getElementById("zh-cardonly-overlay")) return false;
    if (!cardOnly) {
      const mo = document.getElementById("modal-overlay");
      if (mo && mo.classList.contains("hidden")) return false;
    }
    return !!document.querySelector('[data-zh-session="' + _zhSessionId + '"]');
  };
  const _cleanupZhHelper = () => {
    _zhHelperClosed = true;
    try { stopStrokeAnim(); } catch (_) {}
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
  };
  const closeBack = cardOnly && onBackToChest
    ? { closeLabel: "← 回國語小詞本", onClose: () => { _cleanupZhHelper(); onBackToChest(); } }
    : (fromCottage
      ? { closeLabel: "🏡 回小屋", onClose: () => { _cleanupZhHelper(); openShopAndCottageModal(); } }
      : { closeLabel: "← 返回", onClose: () => { _cleanupZhHelper(); closeModal(true); } });
  const modalTitle = cardOnly ? "📒 國語小詞本・詳解卡" : "🍮 布丁狗生字＆成語小助手";

  const zhWcImg = (file, alt = "", cls = "w-4 h-4 inline-block object-contain shrink-0") =>
    `<img src="assets/images/icons/${file}" alt="${escapeHtmlSafe(alt)}" decoding="sync" class="${cls}" />`;

  // v6.46.2: When cardOnly is true, mount inside an independent z-index:9999 overlay above Magic Chest
  // and stash #modal-body children in a DocumentFragment to avoid duplicate IDs while preserving listeners!
  let _stashedModalFrag = null;
  let _cardOnlyFontStep = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
  const _closeCardOnlyOverlay = () => {
    _cleanupZhHelper();
    const co = document.getElementById("zh-cardonly-overlay");
    if (co && co.parentNode) co.remove();
    if (_stashedModalFrag) {
      const mBody = document.getElementById("modal-body");
      if (mBody) mBody.appendChild(_stashedModalFrag);
      _stashedModalFrag = null;
    }
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (onBackToChest) onBackToChest();
  };
  const _mountZhContent = (bodyHtml) => {
    if (!cardOnly) {
      showModal(modalTitle, bodyHtml, false, closeBack);
      return;
    }
    const mBody = document.getElementById("modal-body");
    if (!_stashedModalFrag && mBody && mBody.childNodes.length) {
      _stashedModalFrag = document.createDocumentFragment();
      while (mBody.firstChild) _stashedModalFrag.appendChild(mBody.firstChild);
    }
    let co = document.getElementById("zh-cardonly-overlay");
    if (!co) {
      co = document.createElement("div");
      co.id = "zh-cardonly-overlay";
      co.className = "fixed inset-0 flex items-center justify-center p-1 sm:p-4 overscroll-none";
      co.style.zIndex = "9999";
      co.style.backgroundColor = "rgba(0,0,0,0.55)";
      co.style.touchAction = "none";
      co.innerHTML = `
        <div id="zh-cardonly-card" class="w-full max-w-2xl max-h-[94dvh] flex flex-col rounded-3xl bg-[#FFFDF9] border-4 border-[#F0C6D6] shadow-2xl overflow-hidden">
          <div class="px-3.5 py-2.5 bg-gradient-to-r from-[#FFF5F8] via-[#FFFDF9] to-[#FFF8EC] border-b border-[#F2DCE4] flex items-center justify-between gap-2 shrink-0">
            <div class="text-sm sm:text-base font-black text-pink-700 truncate flex items-center gap-1">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(modalTitle, "w-5 h-5 inline-block object-contain align-[-3px] mr-0.5 shrink-0") : modalTitle}</div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button id="btn-zh-co-font" type="button" class="sanrio-btn w-8 h-8 rounded-full bg-[#FFF7DF] border-2 border-[#E5B85B] text-[#7A4A0A] text-xs font-black flex items-center justify-center shrink-0">A+</button>
              <button id="btn-zh-co-close" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-white border-2 border-pink-300 text-pink-700 hover:bg-pink-50 text-xs font-black whitespace-nowrap shrink-0">← 回國語小詞本</button>
            </div>
          </div>
          <div id="zh-cardonly-body" class="p-3 sm:p-4 overflow-y-auto overscroll-contain flex-1" style="-webkit-overflow-scrolling:touch; touch-action:pan-y;"></div>
        </div>
      `;
      document.body.appendChild(co);
      co.onclick = (ev) => { if (ev.target === co) { if (typeof SFX !== "undefined") SFX.click(); _closeCardOnlyOverlay(); } };
      co.querySelector("#btn-zh-co-close").onclick = () => { if (typeof SFX !== "undefined") SFX.click(); _closeCardOnlyOverlay(); };
      const fBtn = co.querySelector("#btn-zh-co-font");
      const applyCoFont = (step) => {
        _cardOnlyFontStep = step;
        const bEl = co.querySelector("#zh-cardonly-body");
        if (bEl) bEl.style.zoom = step === 1 ? "1.12" : (step === 2 ? "1.24" : "");
        if (fBtn) fBtn.textContent = step === 0 ? "A+" : (step === 1 ? "A++" : "A");
      };
      applyCoFont(_cardOnlyFontStep);
      if (fBtn) fBtn.onclick = () => { if (typeof SFX !== "undefined") SFX.click(); applyCoFont((_cardOnlyFontStep + 1) % 3); };
      if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    }
    const coBody = co.querySelector("#zh-cardonly-body");
    if (coBody) { coBody.innerHTML = bodyHtml; coBody.scrollTop = 0; }
  };

  _mountZhContent(`
    <div data-zh-session="${_zhSessionId}" class="py-10 text-center space-y-2.5">
      <div class="w-16 h-16 mx-auto rounded-full bg-[#FFF8E6] border-2 border-[#E5B05A] overflow-hidden animate-bounce"><img decoding="sync" src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></div>
      <div class="text-sm font-black text-[#7A4A0A]">布丁狗正在幫你打開魔法小字典…</div>
    </div>
  `);

  let db = null;
  try {
    db = await loadZhHelperBank();
  } catch (err) {
    if (!_isZhHelperAlive()) return;
    _mountZhContent(`<div data-zh-session="${_zhSessionId}" class="p-5 text-center space-y-2"><img src="${ASSETS.iconModalRain}" alt="暫時無法載入" decoding="sync" class="w-16 h-16 mx-auto object-contain drop-shadow-sm" /><div class="text-sm font-black text-rose-700">${escapeHtmlSafe(err.message || "暫時無法載入小字典")}</div></div>`);
    return;
  }
  if (!_isZhHelperAlive()) return;

  const majorGrade = (typeof getGradeMeta === "function" && getGradeMeta(CLOUD_GRADE).num) || 4;
  let savedBrowse = null;
  try { savedBrowse = JSON.parse(localStorage.getItem(ZH_BROWSE_LAST_KEY) || "null"); } catch (e) {}
  let selGrade = (savedBrowse && savedBrowse.majorGrade === majorGrade && savedBrowse.grade >= 1 && savedBrowse.grade <= 6) ? savedBrowse.grade : majorGrade;
  let selSem = (savedBrowse && savedBrowse.majorGrade === majorGrade && (savedBrowse.sem === 1 || savedBrowse.sem === 2)) ? savedBrowse.sem : 1;
  let selLes = (savedBrowse && savedBrowse.majorGrade === majorGrade && savedBrowse.les >= 1) ? savedBrowse.les : 1;
  const persistBrowsePos = () => {
    try { localStorage.setItem(ZH_BROWSE_LAST_KEY, JSON.stringify({ majorGrade, grade: selGrade, sem: selSem, les: selLes })); } catch (e) {}
  };

  let mode = opts.initialMode || "search";
  let queryTxt = opts.initialQuery || "";
  let idiomQuery = opts.initialIdiom || "";
  let idiomCat = "";
  let idiomSubCat = "";
  let idiomTierScope = "core"; // "core" (614 國小精選) | "all" (1,675 全部寶典)
  let pickedIdiom = null;
  let pickedCommonWord = null;
  let onlineIdiomState = null;
  let onlineWordState = null;
  let aiIdiomState = null; // { query, loading, status, items: [{idiom, reason}] }
  let idiomHistoryStack = []; // 歷史返回棧（相近／相反跳轉可一步步退回）
  let onlyPoly = false;
  let pickedCharObj = null;
  let showTeachFormFor = "";
  let activeFilterPanel = null;
  let idiomReturnOrigin = null;

  const getRecentIdioms = () => {
    try {
      const arr = JSON.parse(localStorage.getItem(ZH_RECENT_IDIOMS_KEY) || "[]");
      return Array.isArray(arr) ? arr.filter(x => typeof x === "string" && x.trim()).slice(0, 6) : [];
    } catch (e) { return []; }
  };
  const recordRecentIdiom = (title) => {
    if (!title || !idiomMap.has(title)) return;
    try {
      const cur = getRecentIdioms().filter(x => x !== title);
      cur.unshift(title);
      localStorage.setItem(ZH_RECENT_IDIOMS_KEY, JSON.stringify(cur.slice(0, 6)));
    } catch (e) {}
  };

  // 8 大寫作情境主分類（水彩圖示 + 小孩心理台詞副標 + 柔和粉彩配色）
  const IDIOM_CATS = [
    { key: "心情與表情", sub: "我覺得好……", icon: "icon_ui_heart.webp", cardCls: "bg-[#FFF5F8] hover:bg-[#FCE8F0] border-[#F0C6D6] text-[#6E1F3F]" },
    { key: "風景與天氣", sub: "眼前的畫面是……", icon: "icon_cot_sun.webp", cardCls: "bg-[#F2FAFE] hover:bg-[#E2F4FC] border-[#B6DDF0] text-[#1A5478]" },
    { key: "讀書與比賽", sub: "上課練習運動會", icon: "icon_ui_trophy.webp", cardCls: "bg-[#FFFBF0] hover:bg-[#FFF2D6] border-[#ECD094] text-[#7A4A0A]" },
    { key: "家人與朋友", sub: "我們一起……", icon: "icon_mode_party.webp", cardCls: "bg-[#F3FCF7] hover:bg-[#E1F7EC] border-[#A9DEC4] text-[#154F3B]" },
    { key: "個性與習慣", sub: "他是一個……的人", icon: "icon_ui_star.webp", cardCls: "bg-[#F8F5FF] hover:bg-[#EFE9FD] border-[#D0C2F0] text-[#4A2E7A]" },
    { key: "數量與樣子", sub: "看起來超……", icon: "icon_mono_sparkle.webp", cardCls: "bg-[#FFF7F0] hover:bg-[#FDEBD9] border-[#ECC7A4] text-[#7A3F14]" },
    { key: "想辦法做事", sub: "結果有沒有成功？", icon: "icon_ui_brain_spark.webp", cardCls: "bg-[#F4F8FF] hover:bg-[#E5EEFD] border-[#BCD0F2] text-[#22457A]" },
    { key: "遇到麻煩了", sub: "完蛋了！突然……", icon: "icon_ui_lifebuoy.webp", cardCls: "bg-[#FFF4F4] hover:bg-[#FDE6E6] border-[#F0BFC0] text-[#7C232A]" }
  ];

  let extIdiomsLoaded = Array.isArray(window.SANRIO_ZH_IDIOMS_EXT);
  const allIdioms = Array.isArray(db.idioms) ? [...db.idioms] : [];
  const idiomMap = new Map();
  const idiomSynMap = new Map();
  const idiomAntMap = new Map();

  const rebuildIdiomIndex = () => {
    allIdioms.length = 0;
    idiomMap.clear();
    idiomSynMap.clear();
    idiomAntMap.clear();
    const core = Array.isArray(db.idioms) ? db.idioms : [];
    const ext = Array.isArray(window.SANRIO_ZH_IDIOMS_EXT) ? window.SANRIO_ZH_IDIOMS_EXT : [];
    core.forEach(it => { if (it && it[0]) { allIdioms.push(it); idiomMap.set(it[0], it); } });
    ext.forEach(it => { if (it && it[0] && !idiomMap.has(it[0])) { allIdioms.push(it); idiomMap.set(it[0], it); } });

    // 雙向相近／相反自動同步＋過濾不存在於本庫的死連結
    const addRel = (map, a, b) => {
      if (!a || !b || a === b || !idiomMap.has(a) || !idiomMap.has(b)) return;
      if (!map.has(a)) map.set(a, new Set());
      if (!map.has(b)) map.set(b, new Set());
      map.get(a).add(b);
      map.get(b).add(a);
    };
    allIdioms.forEach(it => {
      const a = it[0];
      if (it[5]) String(it[5]).split(/[、,，\s]+/).filter(Boolean).forEach(b => addRel(idiomSynMap, a, b));
      if (it[6]) String(it[6]).split(/[、,，\s]+/).filter(Boolean).forEach(b => addRel(idiomAntMap, a, b));
    });
  };
  rebuildIdiomIndex();

  const getScopedIdioms = () => idiomTierScope === "all"
    ? allIdioms
    : allIdioms.filter(it => (it[8] || 1) <= 2);

  const resolveIdiomCin = (txt) => {
    const cinOk = !!(typeof state === "object" && state && state.cinnamonUnlocked);
    return String(txt || "").replace(/\{\{CIN_ZH\}\}/g, cinOk ? "大耳狗" : "雲朵好友");
  };

  const canUseAiIdiomHelper = () => {
    const enabled = !(typeof state === "object" && state && state.aiIdiomHelperEnabled === false);
    const cloudOk = (typeof isCloudAiAllowed === "function")
      ? isCloudAiAllowed()
      : !!(typeof cloudSession === "object" && cloudSession && cloudSession.apiUrl && cloudSession.familyKey && cloudSession.aiAllowed !== false);
    return enabled && cloudOk;
  };

  const allCommonWords = Array.isArray(db.commonWords) ? db.commonWords : [];
  const commonWordMap = new Map();
  allCommonWords.forEach(cw => { if (cw && cw[0]) commonWordMap.set(cw[0], cw); });

  const similarIndex = new Map();
  (Array.isArray(db.similar) ? db.similar : []).forEach(grp => {
    if (!Array.isArray(grp)) return;
    grp.forEach(item => { if (item && item[0]) similarIndex.set(item[0], grp); });
  });

  const SPECIAL_CHAR_EGGS = {
    "布": "🍮 哈哈！「布」是我名字裡的第一個字耶！謝謝你來查我～",
    "丁": "🍮 哇！你查了布丁狗的「丁」字！獎勵你一個軟綿綿抱抱～",
    "狗": "🐾 汪汪！我們汪汪小隊永遠陪你一起快樂學國語！",
    "星": "✨ 閃亮亮的「星」字，就像認真寫作業的你一樣發光喔！",
    "愛": "💗 好溫暖的「愛」字！把滿滿的愛送給最棒的小主人～",
    "甜": "🍓 甜甜的字最棒了！念完國語我們一起吃小點心吧～",
    "雲": "☁️ 軟綿綿的雲朵字！抬頭看看天空心情也會變好喔～"
  };

  const polyKeys = Object.keys(db.poly || {});
  const _todayStrNow = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  const _hashDailyKey = (keyStr) => {
    let h = 2166136261;
    for (let i = 0; i < keyStr.length; i++) {
      h ^= keyStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  };
  let surpriseIdx = _hashDailyKey(_todayStrNow + "|poly") % Math.max(1, polyKeys.length);
  const corePoolForDaily = () => {
    const c = allIdioms.filter(it => (it[8] || 1) <= 2);
    return c.length ? c : allIdioms;
  };
  let dailyIdiomIdx = _hashDailyKey(_todayStrNow + "|idiom") % Math.max(1, corePoolForDaily().length);

  const findWordsForChar = (ch) => (db.words || []).filter(w => w[3] && w[3].includes(ch)).slice(0, 6);
  const findCharEntries = (ch) => (db.chars || []).filter(c => c[3] === ch);
  const findIdiomsForChar = (ch) => allIdioms.filter(it => it[0] && it[0].includes(ch)).slice(0, 6);
  const findCommonWordsForChar = (ch) => allCommonWords.filter(cw => cw[0] && cw[0].includes(ch)).slice(0, 5);

  // 同詞跨年級合併去重：依目前年級優先選出最貼近的主解釋，不同解釋收進「各課說法 ▾」
  const mergeTextbookWords = (rawWords) => {
    const groups = new Map();
    (rawWords || []).forEach(w => {
      if (!w || !w[3]) return;
      const key = String(w[3]).trim();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(w);
    });
    const merged = [];
    groups.forEach((arr, word) => {
      const sorted = [...arr].sort((a, b) => {
        const da = Math.abs((a[0] || 4) - majorGrade);
        const dbDiff = Math.abs((b[0] || 4) - majorGrade);
        if (da !== dbDiff) return da - dbDiff;
        return (a[0] - b[0]) || (a[1] - b[1]) || (a[2] - b[2]);
      });
      const primary = sorted[0];
      const byChrono = [...arr].sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]) || (a[2] - b[2]));
      const lessons = [];
      const seenLes = new Set();
      const altDefs = [];
      const seenDefs = new Set([String(primary[4] || "").trim()]);
      byChrono.forEach(item => {
        const tag = `${item[0]}${item[1] === 1 ? "上" : "下"} L${item[2]}`;
        if (!seenLes.has(tag)) { seenLes.add(tag); lessons.push(tag); }
        const df = String(item[4] || "").trim();
        if (df && !seenDefs.has(df)) {
          seenDefs.add(df);
          altDefs.push({ tag, def: df });
        }
      });
      merged.push({
        word,
        primaryDef: String(primary[4] || "").trim(),
        primaryTag: `${primary[0]}${primary[1] === 1 ? "上" : "下"} L${primary[2]}`,
        lessons,
        altDefs
      });
    });
    return merged;
  };

  // 第 2 層：口語模糊比對（自動過濾只留本庫 1,675 句存在的成語）
  const matchColloquialIdioms = (rawQ) => {
    const q = String(rawQ || "").trim();
    if (!q || q.length < 2) return [];
    const found = [];
    const seen = new Set();
    ZH_COLLOQUIAL_IDIOM_MAP.forEach(entry => {
      const matched = entry.keys.some(k => q.includes(k) || (k.length >= 2 && k.includes(q)));
      if (!matched) return;
      entry.idioms.forEach(id => {
        const item = idiomMap.get(id);
        if (item && !seen.has(id)) { seen.add(id); found.push(item); }
      });
    });
    return found;
  };

  const jumpToIdiom = (term, pushHistory = false) => {
    const t = String(term || "").trim();
    if (!t) return;
    stopStrokeAnim();
    if (pushHistory && mode === "idiom" && Array.isArray(pickedIdiom) && pickedIdiom[0] && pickedIdiom[0] !== t) {
      idiomHistoryStack.push(pickedIdiom[0]);
      if (idiomHistoryStack.length > 12) idiomHistoryStack.shift();
    } else if (mode !== "idiom") {
      idiomReturnOrigin = {
        mode,
        queryTxt,
        pickedCharObj: pickedCharObj ? { ...pickedCharObj } : null,
        pickedCommonWord
      };
      idiomHistoryStack = [];
      idiomCat = "";
      idiomSubCat = "";
    }
    mode = "idiom";
    if (!pushHistory) idiomQuery = "";
    activeFilterPanel = null;
    aiIdiomState = null;
    const off = idiomMap.get(t);
    if (off) {
      pickedIdiom = off;
      onlineIdiomState = null;
      recordRecentIdiom(off[0]);
      renderHelper();
    } else {
      pickedIdiom = { onlineTerm: t };
      triggerOnlineIdiomFetch(t);
    }
  };

  const triggerOnlineIdiomFetch = (term) => {
    const t = String(term || "").trim();
    onlineIdiomState = { term: t, loading: true, status: "loading", source: "", info: null };
    renderHelper();
    fetchMoedictIdiomInfo(t).then(res => {
      if (!_isZhHelperAlive() || !onlineIdiomState || onlineIdiomState.term !== t) return;
      onlineIdiomState = {
        term: t, loading: false, status: res.status || "not_found", source: res.source || "", info: res.info || null
      };
      renderHelper();
    });
  };

  const triggerOnlineWordFetch = (term) => {
    const t = String(term || "").trim();
    onlineWordState = { term: t, loading: true, status: "loading", source: "", info: null };
    renderHelper();
    fetchMoedictIdiomInfo(t).then(res => {
      if (!_isZhHelperAlive() || !onlineWordState || onlineWordState.term !== t) return;
      onlineWordState = {
        term: t, loading: false, status: res.status || "not_found", source: res.source || "", info: res.info || null
      };
      renderHelper();
    });
  };

  // 第 3 層：AI 成語兜底（4 層兒童安全鎖：前端敏感詞攔截 → 後端 BLOCK_LOW_AND_ABOVE → 嚴格 JSON → 本庫 1,675 句白名單鎖）
  const triggerAiIdiomRecommend = (rawQ) => {
    const q = String(rawQ || "").trim().slice(0, 40);
    if (!q) return;
    if (!isKidSafeDictText(q)) {
      aiIdiomState = { query: q, loading: false, status: "filtered", items: [] };
      renderHelper();
      return;
    }
    if (!canUseAiIdiomHelper()) {
      aiIdiomState = { query: q, loading: false, status: "disabled", items: [] };
      renderHelper();
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      aiIdiomState = { query: q, loading: false, status: "offline", items: [] };
      renderHelper();
      return;
    }
    aiIdiomState = { query: q, loading: true, status: "loading", items: [] };
    renderHelper();
    fetch(cloudSession.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "recommendIdioms",
        familyKey: cloudSession.familyKey || "",
        query: q,
        grade: typeof CLOUD_GRADE === "string" ? CLOUD_GRADE : "G4"
      })
    })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!_isZhHelperAlive() || !aiIdiomState || aiIdiomState.query !== q) return;
        if (!data || !data.ok) {
          aiIdiomState = { query: q, loading: false, status: "error", msg: (data && data.error) || "", items: [] };
          renderHelper();
          return;
        }
        if (data.safe === false) {
          aiIdiomState = { query: q, loading: false, status: "filtered", items: [] };
          renderHelper();
          return;
        }
        // 第 4 層安全鎖：只允許渲染確實存在於本庫 1,675 句白名單中的成語
        const rawList = Array.isArray(data.recommendations) ? data.recommendations : [];
        const safeItems = [];
        const seen = new Set();
        rawList.forEach(r => {
          const term = String((r && r.idiom) || "").trim();
          const reason = String((r && r.reason) || "").trim().slice(0, 32);
          if (term && !seen.has(term) && idiomMap.has(term) && isKidSafeDictText(reason)) {
            seen.add(term);
            safeItems.push({ idiom: term, reason, data: idiomMap.get(term) });
          }
        });
        aiIdiomState = {
          query: q,
          loading: false,
          status: safeItems.length ? "ok" : "empty",
          items: safeItems.slice(0, 3)
        };
        renderHelper();
      })
      .catch(() => {
        if (!_isZhHelperAlive() || !aiIdiomState || aiIdiomState.query !== q) return;
        aiIdiomState = { query: q, loading: false, status: "error", items: [] };
        renderHelper();
      });
  };

  // Handle initial query/idiom/word if opened directly from Magic Chest
  let needInitialOnlineWord = "";
  if (opts.initialIdiom) {
    const off = idiomMap.get(opts.initialIdiom);
    if (off) { pickedIdiom = off; recordRecentIdiom(off[0]); }
    else pickedIdiom = { onlineTerm: opts.initialIdiom };
  } else if (opts.initialCommonWord) {
    if (commonWordMap.has(opts.initialCommonWord)) {
      pickedCommonWord = commonWordMap.get(opts.initialCommonWord);
    } else if (!ensureZhPocketState().customDict[opts.initialCommonWord]) {
      needInitialOnlineWord = opts.initialCommonWord;
    }
  }

  const renderTeachPurinBox = (term) => {
    if (showTeachFormFor !== term) {
      return `<button type="button" data-teach-term="${escapeHtmlSafe(term)}" class="btn-open-teach sanrio-btn px-4 py-2 rounded-full bg-[#FFF0C8] hover:bg-[#FFE3A3] border-2 border-[#E5B05A] text-[#7A4A0A] text-xs font-black shadow-xs inline-flex items-center gap-1.5">${zhWcImg("icon_memo.webp", "筆記")}<span>我找到答案了，教布丁狗！</span></button>`;
    }
    const existing = ensureZhPocketState().customDict[term] || {};
    return `
      <div class="p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#ECD094] text-left space-y-2 mt-2">
        <div class="text-xs font-black text-[#7A4A0A]">當布丁狗的小老師！寫下「${escapeHtmlSafe(term)}」的筆記：</div>
        <input id="inp-teach-meaning" type="text" value="${escapeHtmlSafe(existing.meaning || "")}" placeholder="白話意思（例如：心裡暖暖的感覺）" class="w-full px-3 py-2 rounded-xl border border-[#ECD094] bg-white text-xs font-bold text-stone-800" />
        <input id="inp-teach-example" type="text" value="${escapeHtmlSafe(existing.example || "")}" placeholder="生活造句（選填，寫一句你造的句子！）" class="w-full px-3 py-2 rounded-xl border border-[#ECD094] bg-white text-xs font-bold text-stone-800" />
        <div class="flex items-center justify-end gap-1.5">
          <button id="btn-teach-cancel" type="button" class="px-3 py-1 rounded-full bg-stone-100 text-stone-600 text-xs font-black">先不要</button>
          <button id="btn-teach-save" data-save-term="${escapeHtmlSafe(term)}" type="button" class="sanrio-btn px-3.5 py-1 rounded-full bg-[#FAD9E6] hover:bg-[#F5C5D9] border border-[#DF8EAA] text-[#6E1F3F] text-xs font-black">教會布丁狗！</button>
        </div>
      </div>`;
  };

  const renderCommonWordCard = (cw, showBack = true) => {
    const [word, bpmf, cat, meaning, rawEx, syn, ant] = cw;
    const ex = resolveIdiomCin(rawEx || "");
    const saved = isInZhPocket("word", word);
    const speakTxt = `${word}。意思是：${meaning}${ex ? "。造句：" + ex : ""}`;
    const synList = syn ? String(syn).split(/[、,，\s]+/).filter(Boolean) : [];
    const antList = ant ? String(ant).split(/[、,，\s]+/).filter(Boolean) : [];
    return `
      <div class="p-4 rounded-3xl bg-gradient-to-b from-[#FFFBF0] via-[#FFFDF9] to-[#F3FAFE] border-2 border-[#ECD094] shadow-sm space-y-3">
        <div class="flex items-center justify-between gap-2">
          ${showBack && !cardOnly ? `<button id="btn-zh-back-res" type="button" class="px-3 py-1 rounded-full bg-[#F5EFE6] hover:bg-[#ECE3D5] text-[#6E563B] text-xs font-black">← 返回列表</button>` : `<span></span>`}
          <button type="button" data-save-pocket-type="word" data-save-pocket-key="${escapeHtmlSafe(word)}" data-save-pocket-zy="${escapeHtmlSafe(bpmf)}" data-save-pocket-sub="${escapeHtmlSafe(meaning)}" class="btn-save-zh-pocket sanrio-btn px-3 py-1 rounded-full text-xs font-black border inline-flex items-center gap-1 ${saved ? "bg-[#D3F1E5] text-[#154F3B] border-[#76C2A5]" : "bg-[#FFFDF9] text-[#7A4A0A] border-[#E5B05A]"}">${saved ? `<span class="w-4 h-4 rounded-full bg-white/95 border border-[#4EA583] inline-flex items-center justify-center shrink-0">${zhWcImg("icon_ui_check.webp", "", "w-3 h-3 object-contain")}</span>` : zhWcImg("icon_ui_star.webp", "", "w-3.5 h-3.5 object-contain")}<span>${saved ? "已收進寶箱" : "收進寶箱"}</span></button>
        </div>
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0 flex-1 space-y-1">
            <span class="px-2.5 py-0.5 rounded-full bg-[#D7EFFA] text-[#1A5478] text-[10.5px] font-black">精選常用詞・${escapeHtmlSafe(cat)}</span>
            <div class="text-2xl sm:text-3xl font-black text-stone-800" style="font-family:'Noto Sans TC','PingFang TC','Microsoft JhengHei',system-ui,sans-serif;">${escapeHtmlSafe(word)}</div>
            <div class="inline-block px-2.5 py-0.5 rounded-xl bg-[#FCEAF1] border border-[#F0C6D6] text-xs sm:text-sm font-black text-[#8A2E52]">${escapeHtmlSafe(bpmf)}</div>
          </div>
          <button type="button" data-zh-say="${escapeHtmlSafe(speakTxt)}" class="btn-zh-say sanrio-btn shrink-0 px-3 py-2 rounded-2xl bg-[#D7EFFA] hover:bg-[#C2E5F7] border border-[#7DBBE0] text-[#1A5478] text-xs font-black shadow-xs inline-flex items-center gap-1">${zhWcImg("icon_ui_speaker.webp?v=2", "朗讀")}<span>唸給我聽</span></button>
        </div>
        <div class="p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#F2DFB6] space-y-1">
          <div class="text-xs font-black text-[#7A4A0A]">白話意思</div>
          <div class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(meaning)}</div>
        </div>
        ${ex ? `
          <div class="p-3 rounded-2xl bg-[#F2FAFE] border-2 border-[#C4E4F5] space-y-1">
            <div class="text-xs font-black text-[#1A5478]">布丁狗生活造句</div>
            <div class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(ex)}</div>
          </div>` : ""}
        ${(synList.length || antList.length) ? `
          <div class="flex flex-wrap gap-2 pt-0.5">
            ${synList.length ? `
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-full bg-[#D3F1E5] text-[#154F3B] text-[10.5px] font-black">相似</span>
                ${synList.map(s => `<button type="button" data-jump-word="${escapeHtmlSafe(s)}" class="btn-jump-word px-2.5 py-1 rounded-full bg-[#F3FCF7] hover:bg-[#E1F7EC] border border-[#A9DEC4] text-[#154F3B] text-xs font-black">${escapeHtmlSafe(s)}</button>`).join("")}
              </div>` : ""}
            ${antList.length ? `
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-full bg-[#FDE4EA] text-[#8B243E] text-[10.5px] font-black">相反</span>
                ${antList.map(a => `<button type="button" data-jump-word="${escapeHtmlSafe(a)}" class="btn-jump-word px-2.5 py-1 rounded-full bg-[#FFF5F7] hover:bg-[#FCE6EC] border border-[#F0BFC9] text-[#8B243E] text-xs font-black">${escapeHtmlSafe(a)}</button>`).join("")}
              </div>` : ""}
          </div>` : ""}
        ${!cardOnly ? `<div class="zh-sentence-coach-slot" data-sc-term="${escapeHtmlSafe(word)}" data-sc-meaning="${escapeHtmlSafe(meaning)}" data-sc-cat="${escapeHtmlSafe(cat || "")}"></div>` : ""}
      </div>`;
  };

  if (mode === "idiom" && !extIdiomsLoaded && typeof loadZhIdiomsExtBank === "function") {
    loadZhIdiomsExtBank().then(() => { extIdiomsLoaded = true; rebuildIdiomIndex(); if (document.getElementById("inp-idiom-q") || document.getElementById("btn-zh-tab-idiom")) renderHelper(); });
  }

  const renderOfflineIdiomCard = (it, showBackBtn = true) => {
    const [title, bpmf, cat, meaning, rawEx, _syn, _ant, subCat, tierNum, _kws, mistakeTip] = it;
    const ex = resolveIdiomCin(rawEx || "");
    const tierBadge = tierNum === 3
      ? `<span class="px-2 py-0.5 rounded-full bg-[#EAE4FA] text-[#4A2E7A] text-[10.5px] font-black">挑戰成語</span>`
      : (tierNum === 2
        ? `<span class="px-2 py-0.5 rounded-full bg-[#D7EFFA] text-[#1A5478] text-[10.5px] font-black">作文好幫手</span>`
        : `<span class="px-2 py-0.5 rounded-full bg-[#D3F1E5] text-[#154F3B] text-[10.5px] font-black">國小必學</span>`);
    const catObj = IDIOM_CATS.find(c => c.key === cat);
    const saved = isInZhPocket("idiom", title);
    const speakTxt = `${title}。意思是：${meaning}${ex ? "。造句：" + ex : ""}`;
    // 使用雙向自動同步＋去死連結後的相近／相反清單
    const synList = Array.from(idiomSynMap.get(title) || []).slice(0, 6);
    const antList = Array.from(idiomAntMap.get(title) || []).slice(0, 6);
    const prevIdiom = idiomHistoryStack.length ? idiomHistoryStack[idiomHistoryStack.length - 1] : "";
    const backListLabel = idiomQuery.trim() ? "回搜尋結果" : (idiomCat ? `回「${idiomCat}」` : "回成語首頁");

    return `
      <div class="p-4 rounded-3xl bg-gradient-to-b from-[#FFFBF0] via-[#FFFDF9] to-[#FFF6F9] border-2 border-[#ECD094] shadow-sm space-y-3">
        <div class="flex items-center justify-between gap-1.5 flex-wrap">
          <div class="flex items-center gap-1.5 flex-wrap">
            ${!cardOnly && prevIdiom ? `<button id="btn-idiom-pop" type="button" class="px-3 py-1 rounded-full bg-[#FFF0C8] hover:bg-[#FFE3A3] border border-[#E5B05A] text-[#7A4A0A] text-xs font-black">← 回到：${escapeHtmlSafe(prevIdiom)}</button>` : ""}
            ${!cardOnly && idiomReturnOrigin ? `<button id="btn-idiom-back-origin" type="button" class="px-3 py-1 rounded-full bg-[#FFF0C8] hover:bg-[#FFE3A3] border border-[#E5B05A] text-[#7A4A0A] text-xs font-black">← 回剛才的生字</button>` : ""}
            ${(showBackBtn || idiomReturnOrigin || prevIdiom) && !cardOnly ? `<button id="btn-idiom-back" type="button" class="px-3 py-1 rounded-full bg-[#F5EFE6] hover:bg-[#ECE3D5] text-[#6E563B] text-xs font-black">${prevIdiom ? backListLabel : "← " + backListLabel}</button>` : ""}
          </div>
          <button type="button" data-save-pocket-type="idiom" data-save-pocket-key="${escapeHtmlSafe(title)}" data-save-pocket-zy="${escapeHtmlSafe(bpmf || "")}" data-save-pocket-sub="${escapeHtmlSafe(meaning)}" class="btn-save-zh-pocket sanrio-btn px-3 py-1 rounded-full text-xs font-black border inline-flex items-center gap-1 ${saved ? "bg-[#D3F1E5] text-[#154F3B] border-[#76C2A5]" : "bg-[#FFFDF9] text-[#7A4A0A] border-[#E5B05A]"}">${saved ? `<span class="w-4 h-4 rounded-full bg-white/95 border border-[#4EA583] inline-flex items-center justify-center shrink-0">${zhWcImg("icon_ui_check.webp", "", "w-3 h-3 object-contain")}</span>` : zhWcImg("icon_ui_star.webp", "", "w-3.5 h-3.5 object-contain")}<span>${saved ? "已收進寶箱" : "收進寶箱"}</span></button>
        </div>
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0 flex-1 space-y-1.5">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="px-2 py-0.5 rounded-full bg-[#FFF0C8] text-[#7A4A0A] text-[10.5px] font-black inline-flex items-center gap-1">${catObj ? zhWcImg(catObj.icon, "", "w-3.5 h-3.5 object-contain") : ""}<span>${escapeHtmlSafe(cat)}</span></span>
              ${tierBadge}${subCat ? `<span class="px-2 py-0.5 rounded-full bg-[#FCEAF1] text-[#8A2E52] text-[10.5px] font-black">${escapeHtmlSafe(subCat)}</span>` : ""}
            </div>
            <div class="text-2xl sm:text-3xl font-black text-stone-800 tracking-wide" style="font-family:'Noto Sans TC','PingFang TC','Microsoft JhengHei',system-ui,sans-serif;">${escapeHtmlSafe(title)}</div>
            <div class="inline-block px-2.5 py-0.5 rounded-xl bg-[#FCEAF1] border border-[#F0C6D6] text-xs sm:text-sm font-black text-[#8A2E52]">${escapeHtmlSafe(bpmf || "")}</div>
          </div>
          <button type="button" data-zh-say="${escapeHtmlSafe(speakTxt)}" class="btn-zh-say sanrio-btn shrink-0 px-3 py-2 rounded-2xl bg-[#D7EFFA] hover:bg-[#C2E5F7] border border-[#7DBBE0] text-[#1A5478] text-xs font-black shadow-xs inline-flex items-center gap-1">${zhWcImg("icon_ui_speaker.webp?v=2", "朗讀")}<span>唸給我聽</span></button>
        </div>
        <div class="p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#F2DFB6] space-y-1">
          <div class="text-xs font-black text-[#7A4A0A]">白話意思</div>
          <div class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(meaning)}</div>
        </div>
        ${ex ? `
          <div class="p-3 rounded-2xl bg-[#F2FAFE] border-2 border-[#C4E4F5] space-y-1">
            <div class="text-xs font-black text-[#1A5478]">生活造句</div>
            <div class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(ex)}</div>
          </div>` : ""}
        ${mistakeTip ? `
          <div class="p-2.5 rounded-2xl bg-[#FFF5F7] border border-[#F0BFC9] text-xs font-black text-[#8B243E] leading-relaxed">${escapeHtmlSafe(mistakeTip)}</div>` : ""}
        ${(synList.length || antList.length) ? `
          <div class="space-y-2 pt-0.5">
            ${synList.length ? `
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-full bg-[#D3F1E5] text-[#154F3B] text-[10.5px] font-black shrink-0">相似</span>
                ${synList.map(s => `<button type="button" data-jump-idiom="${escapeHtmlSafe(s)}" data-push-hist="1" class="btn-jump-idiom px-2.5 py-1 rounded-full bg-[#F3FCF7] hover:bg-[#E1F7EC] border border-[#A9DEC4] text-[#154F3B] text-xs font-black">${escapeHtmlSafe(s)}</button>`).join("")}
              </div>` : ""}
            ${antList.length ? `
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-full bg-[#FDE4EA] text-[#8B243E] text-[10.5px] font-black shrink-0">相反</span>
                ${antList.map(a => `<button type="button" data-jump-idiom="${escapeHtmlSafe(a)}" data-push-hist="1" class="btn-jump-idiom px-2.5 py-1 rounded-full bg-[#FFF5F7] hover:bg-[#FCE6EC] border border-[#F0BFC9] text-[#8B243E] text-xs font-black">${escapeHtmlSafe(a)}</button>`).join("")}
              </div>` : ""}
          </div>` : ""}
        ${!cardOnly ? `<div class="zh-sentence-coach-slot" data-sc-term="${escapeHtmlSafe(title)}" data-sc-meaning="${escapeHtmlSafe(meaning)}" data-sc-cat="${escapeHtmlSafe(cat || "")}"></div>` : ""}
      </div>`;
  };

  const renderOnlineDictResult = (st, isWordContext = false) => {
    if (!st) return "";
    if (st.loading) {
      return `
        <div class="p-5 rounded-3xl bg-[#FFFBF0] border-2 border-[#ECD094] text-center space-y-2">
          <div class="w-12 h-12 mx-auto rounded-full bg-white border-2 border-[#E5B05A] overflow-hidden animate-bounce"><img decoding="sync" src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></div>
          <div class="text-xs font-black text-[#7A4A0A]">布丁狗正在翻教育部萌典查「${escapeHtmlSafe(st.term)}」…</div>
        </div>`;
    }
    if (st.status === "filtered") {
      return `
        <div class="p-5 rounded-3xl bg-[#FFF5F8] border-2 border-[#F0C6D6] text-center space-y-2">
          <img src="${ASSETS.iconModalShield}" alt="安全守護" decoding="sync" class="w-16 h-16 mx-auto object-contain drop-shadow-sm" />
          <div class="text-sm font-black text-[#6E1F3F] leading-relaxed">${escapeHtmlSafe(KID_SAFE_REFERRAL_MSG)}</div>
        </div>`;
    }
    if (st.status === "offline") {
      return `
        <div class="p-5 rounded-3xl bg-[#F2FAFE] border-2 border-[#B6DDF0] text-center space-y-2">
          <img src="${ASSETS.iconModalSignal}" alt="離線訊號" decoding="sync" class="w-16 h-16 mx-auto object-contain drop-shadow-sm" />
          <div class="text-sm font-black text-[#1A5478] leading-relaxed">${escapeHtmlSafe(isWordContext ? ZH_OFFLINE_CHAR_MSG : ZH_OFFLINE_IDIOM_MSG)}</div>
        </div>`;
    }
    if (st.status !== "ok" || !st.info) {
      return `
        <div class="p-5 rounded-3xl bg-[#FFFBF0] border-2 border-[#ECD094] text-center space-y-2.5">
          ${!isWordContext && !cardOnly ? `<div class="text-left"><button id="btn-idiom-back" type="button" class="px-3 py-1 rounded-full bg-[#F5EFE6] hover:bg-[#ECE3D5] text-[#6E563B] text-xs font-black">← 回到查詢結果</button></div>` : ""}
          <div class="w-12 h-12 mx-auto rounded-full bg-white border-2 border-[#E5B05A] overflow-hidden"><img decoding="sync" src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></div>
          <div class="text-xs sm:text-sm font-black text-[#7A4A0A] leading-relaxed">哇～「${escapeHtmlSafe(st.term)}」好像是個超稀有的神秘詞語，連布丁狗的大辭典都還沒寫到耶！你可以問問爸爸媽媽、老師，找到以後歡迎回來教布丁狗喔！</div>
          ${renderTeachPurinBox(st.term)}
        </div>`;
    }
    const info = st.info;
    const cleanDefs = (info.defs || []).map(cleanDictDefForKids).filter(Boolean);
    const pType = isWordContext ? "word" : "idiom";
    const saved = isInZhPocket(pType, info.title);
    const speakTxt = `${info.title}。${getFirstCleanSentence(cleanDefs[0] || "")}`;
    const backLbl = idiomQuery.trim() ? "← 回到查詢結果" : "← 回到成語首頁";
    return `
      <div class="p-4 rounded-3xl bg-gradient-to-b from-[#F2FAFE] via-[#FFFDF9] to-[#FFFBF0] border-2 border-[#B6DDF0] shadow-sm space-y-3">
        <div class="flex items-center justify-between gap-1.5 flex-wrap">
          ${isWordContext || cardOnly
            ? `<div class="flex items-center gap-1.5">
                ${!cardOnly ? `<button id="btn-zh-back-res" type="button" class="px-3 py-1 rounded-full bg-[#F5EFE6] hover:bg-[#ECE3D5] text-[#6E563B] text-xs font-black">← 返回查詢</button>` : ""}
                <span class="px-2 py-0.5 rounded-full bg-[#D7EFFA] text-[#1A5478] text-[10.5px] font-black">教育部小字典（兒童安心版）</span>
              </div>`
            : `<div class="flex items-center gap-1.5 flex-wrap">
                ${idiomReturnOrigin ? `<button id="btn-idiom-back-origin" type="button" class="px-3 py-1 rounded-full bg-[#FFF0C8] hover:bg-[#FFE3A3] border border-[#E5B05A] text-[#7A4A0A] text-xs font-black">← 回剛才的生字</button>` : ""}
                <button id="btn-idiom-back" type="button" class="px-3 py-1 rounded-full bg-[#F5EFE6] hover:bg-[#ECE3D5] text-[#6E563B] text-xs font-black">${backLbl}</button>
              </div>`}
          <button type="button" data-save-pocket-type="${pType}" data-save-pocket-key="${escapeHtmlSafe(info.title)}" data-save-pocket-zy="${escapeHtmlSafe(info.bpmf || "")}" data-save-pocket-sub="${escapeHtmlSafe(cleanDefs[0] || "")}" class="btn-save-zh-pocket sanrio-btn px-3 py-1 rounded-full text-xs font-black border inline-flex items-center gap-1 ${saved ? "bg-[#D3F1E5] text-[#154F3B] border-[#76C2A5]" : "bg-[#FFFDF9] text-[#7A4A0A] border-[#E5B05A]"}">${saved ? `<span class="w-4 h-4 rounded-full bg-white/95 border border-[#4EA583] inline-flex items-center justify-center shrink-0">${zhWcImg("icon_ui_check.webp", "", "w-3 h-3 object-contain")}</span>` : zhWcImg("icon_ui_star.webp", "", "w-3.5 h-3.5 object-contain")}<span>${saved ? "已收進寶箱" : "收進寶箱"}</span></button>
        </div>
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0 flex-1 space-y-1">
            ${!isWordContext && !cardOnly ? `<div class="flex items-center gap-1.5 flex-wrap"><span class="px-2 py-0.5 rounded-full bg-[#D7EFFA] text-[#1A5478] text-[10.5px] font-black">教育部小字典（兒童安心版）</span></div>` : ""}
            <div class="text-2xl sm:text-3xl font-black text-stone-800 tracking-wide" style="font-family:'Noto Sans TC','PingFang TC','Microsoft JhengHei',system-ui,sans-serif;">${escapeHtmlSafe(info.title)}</div>
            ${info.bpmf ? `<div class="inline-block px-2.5 py-0.5 rounded-xl bg-[#FCEAF1] border border-[#F0C6D6] text-xs sm:text-sm font-black text-[#8A2E52]">${escapeHtmlSafe(info.bpmf)}</div>` : ""}
          </div>
          <button type="button" data-zh-say="${escapeHtmlSafe(speakTxt)}" class="btn-zh-say sanrio-btn shrink-0 px-3 py-2 rounded-2xl bg-[#D7EFFA] hover:bg-[#C2E5F7] border border-[#7DBBE0] text-[#1A5478] text-xs font-black shadow-xs inline-flex items-center gap-1">${zhWcImg("icon_ui_speaker.webp?v=2", "朗讀")}<span>唸給我聽</span></button>
        </div>
        <div class="p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#C4E4F5] space-y-1.5">
          <div class="text-xs font-black text-[#1A5478]">白話意思</div>
          ${cleanDefs.map((df, i) => `<div class="text-sm font-bold text-stone-700 leading-relaxed">${cleanDefs.length > 1 ? (i + 1) + ". " : ""}${escapeHtmlSafe(df)}</div>`).join("")}
        </div>
        ${info.example ? `
          <div class="p-3 rounded-2xl bg-[#FFFBF0] border-2 border-[#F2DFB6] space-y-1">
            <div class="text-xs font-black text-[#7A4A0A]">例句</div>
            <div class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(info.example)}</div>
          </div>` : ""}
        ${((info.syns && info.syns.length) || (info.ants && info.ants.length)) ? `
          <div class="space-y-2 pt-0.5">
            ${(info.syns && info.syns.length) ? `
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-full bg-[#D3F1E5] text-[#154F3B] text-[10.5px] font-black">相似</span>
                ${info.syns.map(s => `<button type="button" data-jump-idiom="${escapeHtmlSafe(s)}" class="btn-jump-idiom px-2.5 py-1 rounded-full bg-[#F3FCF7] hover:bg-[#E1F7EC] border border-[#A9DEC4] text-[#154F3B] text-xs font-black">${escapeHtmlSafe(s)}</button>`).join("")}
              </div>` : ""}
            ${(info.ants && info.ants.length) ? `
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-full bg-[#FDE4EA] text-[#8B243E] text-[10.5px] font-black">相反</span>
                ${info.ants.map(a => `<button type="button" data-jump-idiom="${escapeHtmlSafe(a)}" class="btn-jump-idiom px-2.5 py-1 rounded-full bg-[#FFF5F7] hover:bg-[#FCE6EC] border border-[#F0BFC9] text-[#8B243E] text-xs font-black">${escapeHtmlSafe(a)}</button>`).join("")}
              </div>` : ""}
          </div>` : ""}
      </div>`;
  };

  const renderMergedWordList = (mergedWords) => mergedWords.map(mw => `
    <div class="p-2.5 rounded-2xl bg-[#FFFDF9] border border-[#ECD094] space-y-1.5">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-sm font-black text-stone-800">${escapeHtmlSafe(mw.word)}</span>
            <span class="text-[10px] font-bold text-stone-400">(${escapeHtmlSafe(mw.lessons.join(" / "))})</span>
          </div>
          <div class="text-xs font-bold text-stone-600 leading-relaxed mt-0.5">${escapeHtmlSafe(mw.primaryDef)}</div>
        </div>
        <button type="button" data-zh-say="${escapeHtmlSafe(mw.word + '，' + mw.primaryDef)}" class="btn-zh-say shrink-0 w-8 h-8 rounded-full bg-[#D7EFFA] hover:bg-[#C2E5F7] border border-[#7DBBE0] flex items-center justify-center">${zhWcImg("icon_ui_speaker.webp?v=2", "唸", "w-4 h-4 object-contain")}</button>
      </div>
      ${mw.altDefs.length ? `
        <details class="pt-0.5">
          <summary class="cursor-pointer text-[11px] font-black text-[#7A4A0A] select-none">各課說法 (${mw.altDefs.length + 1}) ▾</summary>
          <div class="mt-1.5 pl-2 border-l-2 border-[#ECD094] space-y-1 text-[11px] font-bold text-stone-600">
            <div><span class="text-[#7A4A0A]">${escapeHtmlSafe(mw.primaryTag)}：</span>${escapeHtmlSafe(mw.primaryDef)}</div>
            ${mw.altDefs.map(ad => `<div><span class="text-[#7A4A0A]">${escapeHtmlSafe(ad.tag)}：</span>${escapeHtmlSafe(ad.def)}</div>`).join("")}
          </div>
        </details>` : ""}
    </div>`).join("");

  const renderCharDetailCard = (ch, primaryEntry) => {
    const entries = findCharEntries(ch);
    const main = primaryEntry || entries[0];
    const polyList = getNormalizedPolyList(db, ch);
    const hasPoly = polyList.length >= 2;
    const isOutOfBook = !main && !hasPoly;
    const zy = main ? main[4] : ((polyList[0] && polyList[0].zy) || "");
    const ex = main ? main[5] : ((polyList[0] && polyList[0].ex) || "");
    const gradeTag = main ? `${main[0]}年級${main[1] === 1 ? "上" : "下"}・第${main[2]}課` : (hasPoly ? "國小常用多音字" : "課外常用字");
    const relWords = mergeTextbookWords(findWordsForChar(ch));
    const relCommon = findCommonWordsForChar(ch);
    const relIdioms = findIdiomsForChar(ch);
    const simGroup = (similarIndex.get(ch) || []).filter(x => x && x[0] !== ch);
    const eggMsg = SPECIAL_CHAR_EGGS[ch] || "";
    const speakTxt = ex ? `${ch}，${ex}` : ch;
    const saved = isInZhPocket("char", ch);

    return `
      <div class="p-4 rounded-3xl bg-gradient-to-b from-[#FFFBF0] via-[#FFFDF9] to-[#FFF6F9] border-2 border-[#ECD094] shadow-sm space-y-3">
        ${eggMsg ? `<div class="px-3 py-2 rounded-2xl bg-[#FCEAF1] border border-[#F0C6D6] text-xs sm:text-sm font-black text-[#6E1F3F] text-center">${escapeHtmlSafe(eggMsg)}</div>` : ""}
        <div class="flex items-start gap-3">
          <div class="shrink-0 space-y-1.5 text-center">
            <div id="zh-tianzige-box" class="zh-tianzige w-24 h-24 rounded-2xl border-2 border-[#E5B05A] shadow-inner flex items-center justify-center text-6xl font-black text-stone-800 select-all relative overflow-hidden" style="font-family:'BiauKai','DFKai-SB','Kaiti TC','PingFang TC','Noto Sans TC','Microsoft JhengHei',system-ui,sans-serif;">${escapeHtmlSafe(ch)}</div>
            <button id="btn-zh-stroke-play" type="button" data-stroke-ch="${escapeHtmlSafe(ch)}" class="sanrio-btn w-24 py-1 rounded-full bg-[#FFF0C8] hover:bg-[#FFE3A3] border border-[#E5B05A] text-[#7A4A0A] text-[11px] font-black">看筆順動畫</button>
          </div>
          <div class="min-w-0 flex-1 space-y-1.5">
            <div class="flex items-center gap-1.5 flex-wrap">
              <button id="zh-char-zy-badge" type="button" data-find-zy="${escapeHtmlSafe(zy)}" title="點我看同音字" class="btn-find-homophone px-3 py-0.5 rounded-xl bg-[#FCEAF1] hover:bg-[#FAD9E6] border border-[#F0C6D6] text-xl font-black text-[#8A2E52]">${escapeHtmlSafe(zy || "—")}</button>
              <span class="px-2 py-0.5 rounded-full ${isOutOfBook ? "bg-[#D7EFFA] text-[#1A5478]" : "bg-[#FFF0C8] text-[#7A4A0A]"} text-[10.5px] font-black">${escapeHtmlSafe(gradeTag)}</span>
            </div>
            ${ex ? `<div class="text-sm font-black text-stone-700">例詞：<span class="text-[#1A5478]">${escapeHtmlSafe(ex)}</span></div>` : ""}
            <div class="flex items-center gap-1.5 flex-wrap pt-0.5">
              <button type="button" data-zh-say="${escapeHtmlSafe(speakTxt)}" class="btn-zh-say sanrio-btn px-3 py-1.5 rounded-full bg-[#D7EFFA] hover:bg-[#C2E5F7] border border-[#7DBBE0] text-[#1A5478] text-xs font-black shadow-xs inline-flex items-center gap-1">${zhWcImg("icon_ui_speaker.webp?v=2", "朗讀")}<span>唸給我聽</span></button>
              <button type="button" data-save-pocket-type="char" data-save-pocket-key="${escapeHtmlSafe(ch)}" data-save-pocket-zy="${escapeHtmlSafe(zy)}" data-save-pocket-sub="${escapeHtmlSafe(ex || gradeTag)}" data-save-pocket-poly="${hasPoly ? "1" : "0"}" class="btn-save-zh-pocket sanrio-btn px-3 py-1.5 rounded-full text-xs font-black border inline-flex items-center gap-1 ${saved ? "bg-[#D3F1E5] text-[#154F3B] border-[#76C2A5]" : "bg-[#FFFDF9] text-[#7A4A0A] border-[#E5B05A]"}">${saved ? `<span class="w-4 h-4 rounded-full bg-white/95 border border-[#4EA583] inline-flex items-center justify-center shrink-0">${zhWcImg("icon_ui_check.webp", "", "w-3 h-3 object-contain")}</span>` : zhWcImg("icon_ui_star.webp", "", "w-3.5 h-3.5 object-contain")}<span>${saved ? "在寶箱裡" : "收進寶箱"}</span></button>
            </div>
          </div>
        </div>
        <div id="zh-stroke-status" class="hidden text-center text-[11px] font-bold text-[#7A4A0A] bg-[#FFFBF0] border border-[#ECD094] rounded-xl px-2.5 py-1.5"></div>
        <div id="zh-moe-stroke-bar" data-moe-ch="${escapeHtmlSafe(ch)}" data-moe-out="${isOutOfBook ? "1" : "0"}" class="grid grid-cols-3 gap-1.5 text-center">
          <button type="button" id="btn-find-radical" class="py-1.5 px-1 rounded-xl bg-[#FFFBF0] hover:bg-[#FFF2D6] border border-[#ECD094] cursor-pointer"><div class="text-[10px] font-bold text-stone-500">部首（點我看同部首）</div><div class="text-sm font-black text-[#7A4A0A]" data-moe-r>查詢中…</div></button>
          <div class="py-1.5 px-1 rounded-xl bg-[#F2FAFE] border border-[#B6DDF0]"><div class="text-[10px] font-bold text-stone-500">部首外筆畫</div><div class="text-sm font-black text-[#1A5478]" data-moe-n>—</div></div>
          <div class="py-1.5 px-1 rounded-xl bg-[#FFF5F8] border border-[#F0C6D6]"><div class="text-[10px] font-bold text-stone-500">總筆畫</div><div class="text-sm font-black text-[#6E1F3F]" data-moe-c>—</div></div>
        </div>
        ${activeFilterPanel ? `
          <div class="p-2.5 rounded-2xl bg-[#F2FAFE] border-2 border-[#B6DDF0] space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black text-[#1A5478]">${escapeHtmlSafe(activeFilterPanel.label)}（點字切換）：</span>
              <button id="btn-close-filter-panel" type="button" class="text-[11px] font-black text-stone-500 px-2 py-0.5 rounded-full bg-white border border-stone-200">收起</button>
            </div>
            ${activeFilterPanel.chars.length ? `
              <div class="flex items-center gap-1.5 flex-wrap">
                ${activeFilterPanel.chars.slice(0, 24).map(fc => `<button type="button" data-pick-zh="${escapeHtmlSafe(fc)}" class="btn-zh-pick px-2.5 py-1 rounded-xl bg-white hover:bg-[#FFFBF0] border border-[#B6DDF0] text-base font-black text-stone-800">${escapeHtmlSafe(fc)}</button>`).join("")}
              </div>
              ${activeFilterPanel.kind === "radical" && activeFilterPanel.chars.length <= 1 ? `<div class="text-[11px] font-bold text-[#1A5478] pt-0.5">目前查過的「${escapeHtmlSafe(activeFilterPanel.radName || "")}部」生字只有這 1 個，多查幾個就會陸續收進來喔！</div>` : ""}` : `<div class="text-[11px] font-bold text-stone-500">目前還沒有其他同部首生字，多查幾個就會陸續收進來喔！</div>`}
          </div>` : ""}
        <div id="zh-moe-extra-defs" class="hidden space-y-1.5"></div>
        ${hasPoly ? `
          <div class="p-3 rounded-2xl bg-[#FFF6DF] border-2 border-[#E5B05A] space-y-2">
            <div class="text-xs font-black text-[#7A4A0A] flex items-center gap-1">${zhWcImg("icon_mono_sparkle.webp", "")}<span>布丁狗小提醒：這是「多音字」，有 ${polyList.length} 種讀音（點一下聽發音）：</span></div>
            <div class="space-y-1.5">
              ${polyList.map(p => {
                const engNote = (window.SANRIO_TTS_FIX && typeof window.SANRIO_TTS_FIX.getEngineLimitNote === "function")
                  ? window.SANRIO_TTS_FIX.getEngineLimitNote(ch, p.zy)
                  : null;
                return `
                <div class="space-y-1">
                  <button type="button" data-zh-say="${escapeHtmlSafe(p.ex || ch)}" data-zh-zy="${escapeHtmlSafe(p.zy)}" class="btn-zh-say w-full px-2.5 py-1.5 rounded-xl bg-[#FFFDF9] hover:bg-[#FFFBF0] border border-[#ECD094] flex items-center justify-between gap-2 text-left">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="px-2 py-0.5 rounded-lg bg-[#FCEAF1] border border-[#F0C6D6] text-sm font-black text-[#8A2E52] shrink-0">${escapeHtmlSafe(p.zy)}</span>
                      <span class="text-xs sm:text-sm font-black text-stone-700 truncate">${escapeHtmlSafe(p.ex || "")}</span>
                    </div>
                    <span class="shrink-0">${zhWcImg("icon_ui_speaker.webp?v=2", "唸", "w-4 h-4 object-contain")}</span>
                  </button>
                  ${engNote ? `<div class="px-2.5 text-[11px] font-bold text-stone-500 leading-snug">${escapeHtmlSafe(engNote)}</div>` : ""}
                </div>`;
              }).join("")}
            </div>
          </div>` : ""}
        ${simGroup.length ? `
          <div class="p-2.5 rounded-2xl bg-[#F8F5FF] border-2 border-[#D0C2F0] space-y-1.5">
            <div class="text-xs font-black text-[#4A2E7A]">小心長得很像的字（形近字，點字對比）：</div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${simGroup.map(sg => `<button type="button" data-pick-zh="${escapeHtmlSafe(sg[0])}" class="btn-zh-pick px-2.5 py-1 rounded-xl bg-[#FFFDF9] hover:bg-[#EFE9FD] border border-[#D0C2F0] text-xs font-black text-stone-800"><span class="text-base text-[#4A2E7A] mr-1">${escapeHtmlSafe(sg[0])}</span><span class="text-[#8A2E52]">${escapeHtmlSafe(sg[1])}</span> <span class="text-stone-500">${escapeHtmlSafe(sg[2])}</span></button>`).join("")}
            </div>
          </div>` : ""}
        ${relCommon.length ? `
          <div class="space-y-1.5 pt-0.5">
            <div class="text-xs font-black text-[#1A5478]">精選常用詞（點我看造句）：</div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${relCommon.map(rc => `<button type="button" data-pick-cw="${escapeHtmlSafe(rc[0])}" class="btn-pick-cw px-2.5 py-1 rounded-full bg-[#F2FAFE] hover:bg-[#E2F4FC] border border-[#B6DDF0] text-[#1A5478] text-xs font-black">${escapeHtmlSafe(rc[0])}</button>`).join("")}
            </div>
          </div>` : ""}
        ${relWords.length ? `
          <div class="space-y-1.5 pt-0.5">
            <div class="text-xs font-black text-[#7A4A0A]">課本相關語詞與白話意思：</div>
            <div class="space-y-1.5">${renderMergedWordList(relWords)}</div>
          </div>` : ""}
        ${relIdioms.length ? `
          <div class="space-y-1.5 pt-0.5">
            <div class="text-xs font-black text-[#6E1F3F]">含有「${escapeHtmlSafe(ch)}」的精選成語（點我看卡片）：</div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${relIdioms.map(ri => `<button type="button" data-jump-idiom="${escapeHtmlSafe(ri[0])}" class="btn-jump-idiom px-2.5 py-1 rounded-full bg-[#FFF5F8] hover:bg-[#FCE8F0] border border-[#F0C6D6] text-[#6E1F3F] text-xs font-black">${escapeHtmlSafe(ri[0])}</button>`).join("")}
            </div>
          </div>` : ""}
        ${entries.length > 1 ? `<div class="text-[11px] font-bold text-stone-500">其他出現課次：${entries.slice(1).map(e => `${e[0]}${e[1]===1?"上":"下"}第${e[2]}課(${e[4]})`).join("、")}</div>` : ""}
      </div>`;
  };

  const renderAiIdiomBox = (iq) => {
    if (!canUseAiIdiomHelper()) return "";
    if (!aiIdiomState || aiIdiomState.query !== iq) {
      return `
        <button type="button" data-ai-idiom-q="${escapeHtmlSafe(iq)}" class="btn-ai-idiom w-full py-2.5 px-3 rounded-2xl bg-[#F8F5FF] hover:bg-[#EFE9FD] border-2 border-[#D0C2F0] text-xs font-black text-[#4A2E7A] flex items-center justify-center gap-1.5">
          ${zhWcImg("icon_ui_brain_spark.webp", "AI")}<span>請布丁狗動腦猜「${escapeHtmlSafe(iq)}」適合什麼成語</span>
        </button>`;
    }
    if (aiIdiomState.loading) {
      return `
        <div class="p-4 rounded-2xl bg-[#F8F5FF] border-2 border-[#D0C2F0] text-center space-y-1.5">
          <div class="text-xs font-black text-[#4A2E7A] animate-pulse">布丁狗正在動腦幫你想最貼切的成語…</div>
        </div>`;
    }
    if (aiIdiomState.status === "filtered") {
      return `
        <div class="p-4 rounded-2xl bg-[#FFF5F8] border-2 border-[#F0C6D6] text-center space-y-1.5">
          <img src="${ASSETS.iconModalShield}" alt="安全守護" decoding="sync" class="w-12 h-12 mx-auto object-contain" />
          <div class="text-xs font-black text-[#6E1F3F] leading-relaxed">${escapeHtmlSafe(KID_SAFE_REFERRAL_MSG)}</div>
        </div>`;
    }
    if (aiIdiomState.status === "ok" && aiIdiomState.items.length) {
      return `
        <div class="p-3 rounded-2xl bg-[#F8F5FF] border-2 border-[#D0C2F0] space-y-2">
          <div class="text-xs font-black text-[#4A2E7A] flex items-center gap-1.5">${zhWcImg("icon_ui_brain_spark.webp", "AI")}<span>布丁狗幫你挑了這 ${aiIdiomState.items.length} 句成語（點卡片看詳解）：</span></div>
          <div class="space-y-1.5">
            ${aiIdiomState.items.map(ai => `
              <button type="button" data-pick-idiom="${escapeHtmlSafe(ai.idiom)}" class="btn-pick-idiom sanrio-btn w-full p-2.5 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFFBF0] border border-[#D0C2F0] text-left space-y-0.5">
                <div class="flex items-center justify-between gap-1">
                  <span class="text-sm font-black text-stone-800">${escapeHtmlSafe(ai.idiom)}</span>
                  <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#FCEAF1] text-[#8A2E52]">${escapeHtmlSafe(ai.data[2])}</span>
                </div>
                ${ai.reason ? `<div class="text-[11px] font-bold text-[#4A2E7A]">${escapeHtmlSafe(ai.reason)}</div>` : ""}
              </button>`).join("")}
          </div>
        </div>`;
    }
    return `
      <div class="p-3 rounded-2xl bg-[#FFFBF0] border border-[#ECD094] text-center text-xs font-bold text-[#7A4A0A]">
        布丁狗想了一下，暫時找不到適合的成語～換個說法，或點上面的情境按鈕找找看喔！
      </div>`;
  };

  const renderHelper = () => {
    stopStrokeAnim();
    const q = queryTxt.trim();
    const iq = idiomQuery.trim();
    let mainContent = "";

    const isIdiomDetail = mode === "idiom" && (Array.isArray(pickedIdiom) || (pickedIdiom && pickedIdiom.onlineTerm) || (iq && idiomMap.has(iq)));
    const isWordDetail = mode === "search" && (!!pickedCharObj || !!pickedCommonWord || !!(onlineWordState && onlineWordState.term === q) || (q.length === 1 && /[\u4e00-\u9fff]/.test(q)));
    const isBrowseDetail = mode === "browse" && !!pickedCharObj;
    const collapseBanner = cardOnly || isIdiomDetail || isWordDetail || isBrowseDetail;

    if (mode === "search") {
      const customNote = q && ensureZhPocketState().customDict[q];
      if (pickedCharObj) {
        mainContent = `
          <div class="space-y-2">
            ${!cardOnly ? `<button id="btn-zh-back-res" type="button" class="px-3 py-1 rounded-full bg-[#F5EFE6] hover:bg-[#ECE3D5] text-[#6E563B] text-xs font-black">← 回到查詢列表</button>` : ""}
            ${renderCharDetailCard(pickedCharObj.ch, pickedCharObj.entry)}
          </div>`;
      } else if (pickedCommonWord) {
        mainContent = renderCommonWordCard(pickedCommonWord, !cardOnly);
      } else if (!q) {
        const sCh = polyKeys[surpriseIdx % polyKeys.length] || "行";
        const sPys = getNormalizedPolyList(db, sCh);
        mainContent = `
          <div class="p-3.5 rounded-3xl bg-gradient-to-br from-[#FFFBF0] via-[#FFFDF9] to-[#FFF5F8] border-2 border-[#ECD094] space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black text-[#7A4A0A] inline-flex items-center gap-1">${zhWcImg("icon_mono_sparkle.webp", "")}<span>今日多音字小驚喜（點字看不同唸法！）</span></span>
              <button id="btn-zh-roll-egg" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#FFFDF9] hover:bg-[#FFF0C8] border border-[#E5B05A] text-[#7A4A0A] text-[11px] font-black inline-flex items-center gap-1">${zhWcImg("icon_ui_refresh.webp", "", "w-3.5 h-3.5 object-contain")}<span>換一個</span></button>
            </div>
            <div data-pick-zh="${escapeHtmlSafe(sCh)}" class="btn-zh-pick cursor-pointer p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#F2DFB6] hover:border-[#DF8EAA] flex items-center gap-3">
              <div class="zh-tianzige w-16 h-16 rounded-xl border-2 border-[#E5B05A] flex items-center justify-center text-4xl font-black text-stone-800 shrink-0" style="font-family:'BiauKai','DFKai-SB','Kaiti TC','PingFang TC','Noto Sans TC','Microsoft JhengHei',system-ui,sans-serif;">${escapeHtmlSafe(sCh)}</div>
              <div class="min-w-0 flex-1 space-y-1">
                ${sPys.slice(0, 3).map(p => `<div class="text-xs font-bold text-stone-700 truncate"><span class="px-1.5 py-0.5 rounded-md bg-[#FCEAF1] border border-[#F0C6D6] text-[#8A2E52] font-black mr-1">${escapeHtmlSafe(p.zy)}</span>${escapeHtmlSafe(p.ex)}</div>`).join("")}
              </div>
            </div>
            <div class="text-[11px] font-bold text-stone-500 text-center">輸入 1 個國字可以看筆順、部首和相似字；輸入詞語可以看意思和造句喔！</div>
          </div>`;
      } else if (customNote) {
        const saved = isInZhPocket("word", q);
        mainContent = `
          <div class="p-4 rounded-3xl bg-gradient-to-b from-[#FFF5F8] via-[#FFFDF9] to-[#FFFBF0] border-2 border-[#F0C6D6] shadow-sm space-y-3">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-[#FCEAF1] text-[#6E1F3F] text-[11px] font-black">小主人教布丁狗的專屬筆記</span>
              <button type="button" data-save-pocket-type="word" data-save-pocket-key="${escapeHtmlSafe(q)}" data-save-pocket-zy="" data-save-pocket-sub="${escapeHtmlSafe(customNote.meaning || "")}" class="btn-save-zh-pocket sanrio-btn px-3 py-1 rounded-full text-xs font-black border inline-flex items-center gap-1 ${saved ? "bg-[#D3F1E5] text-[#154F3B] border-[#76C2A5]" : "bg-[#FFFDF9] text-[#7A4A0A] border-[#E5B05A]"}">${saved ? `<span class="w-4 h-4 rounded-full bg-white/95 border border-[#4EA583] inline-flex items-center justify-center shrink-0">${zhWcImg("icon_ui_check.webp", "", "w-3 h-3 object-contain")}</span>` : zhWcImg("icon_ui_star.webp", "", "w-3.5 h-3.5 object-contain")}<span>${saved ? "已收進寶箱" : "收進寶箱"}</span></button>
            </div>
            <div class="flex items-center justify-between gap-2">
              <div class="text-2xl font-black text-stone-800">${escapeHtmlSafe(q)}</div>
              <button type="button" data-zh-say="${escapeHtmlSafe(q + '。' + (customNote.meaning || '') + (customNote.example ? '。' + customNote.example : ''))}" class="btn-zh-say sanrio-btn px-3 py-1.5 rounded-full bg-[#D7EFFA] border border-[#7DBBE0] text-[#1A5478] text-xs font-black inline-flex items-center gap-1">${zhWcImg("icon_ui_speaker.webp?v=2", "朗讀")}<span>唸給我聽</span></button>
            </div>
            <div class="p-3 rounded-2xl bg-[#FFFDF9] border border-[#F2DFB6] text-sm font-bold text-stone-700">${escapeHtmlSafe(customNote.meaning || "")}</div>
            ${customNote.example ? `<div class="p-3 rounded-2xl bg-[#F2FAFE] border border-[#C4E4F5] text-sm font-bold text-stone-700">${escapeHtmlSafe(customNote.example)}</div>` : ""}
            <div class="flex items-center justify-end gap-2">
              <button type="button" data-teach-term="${escapeHtmlSafe(q)}" class="btn-open-teach text-[11px] font-black text-[#7A4A0A] underline">修改筆記</button>
              <button type="button" data-del-custom="${escapeHtmlSafe(q)}" class="btn-del-custom text-[11px] font-black text-rose-500 underline">刪除</button>
            </div>
            ${showTeachFormFor === q ? renderTeachPurinBox(q) : ""}
          </div>`;
      } else if (q.length === 1 && /[\u4e00-\u9fff]/.test(q)) {
        const entries = findCharEntries(q);
        mainContent = renderCharDetailCard(q, entries[0] || null);
      } else {
        const isZy = /[ㄅ-ㄩˊˇˋ˙]/.test(q);
        const exactCommon = commonWordMap.get(q);
        const exactIdiom = idiomMap.get(q);
        if (exactCommon) {
          mainContent = renderCommonWordCard(exactCommon, false);
        } else if (onlineWordState && onlineWordState.term === q) {
          mainContent = renderOnlineDictResult(onlineWordState, true);
        } else {
          const charHits = [];
          const seenC = new Set();
          (db.chars || []).forEach(c => {
            const hit = isZy
              ? (c[4] && c[4].includes(q))
              : (q.includes(c[3]) || c[3].includes(q) || (c[5] && c[5].includes(q)));
            if (hit && !seenC.has(c[3])) { seenC.add(c[3]); charHits.push(c); }
          });
          // 保留輸入字序（例如查「飢餓」會固定排 飢 → 餓，不倒序）
          if (!isZy && charHits.length > 1) {
            charHits.sort((a, b) => {
              const ia = q.indexOf(a[3]);
              const ib = q.indexOf(b[3]);
              if (ia !== -1 && ib !== -1) return ia - ib;
              if (ia !== -1) return -1;
              if (ib !== -1) return 1;
              return 0;
            });
          }
          const cwHits = isZy ? [] : allCommonWords.filter(cw => cw[0].includes(q) || cw[3].includes(q)).slice(0, 10);
          const rawWordHits = isZy ? [] : (db.words || []).filter(w => w[3].includes(q) || w[4].includes(q));
          const mergedWordHits = mergeTextbookWords(rawWordHits).slice(0, 12);

          const idiomJumpBanner = exactIdiom
            ? `<button type="button" data-jump-idiom="${escapeHtmlSafe(exactIdiom[0])}" class="btn-jump-idiom w-full p-3 rounded-2xl bg-gradient-to-r from-[#FFF5F8] to-[#FFFBF0] border-2 border-[#F0C6D6] text-left flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-black text-[#6E1F3F]">找到精選成語「${escapeHtmlSafe(exactIdiom[0])}」！</div>
                  <div class="text-[11px] font-bold text-stone-600 line-clamp-1">${escapeHtmlSafe(exactIdiom[3])}</div>
                </div>
                <span class="shrink-0 px-2.5 py-1 rounded-full bg-[#FAD9E6] border border-[#DF8EAA] text-[#6E1F3F] text-xs font-black">看成語 →</span>
              </button>` : "";

          if (!charHits.length && !cwHits.length && !mergedWordHits.length && !idiomJumpBanner) {
            mainContent = `
              <div class="p-5 rounded-3xl bg-[#FFFBF0] border-2 border-[#ECD094] text-center space-y-2.5">
                <div class="w-12 h-12 mx-auto rounded-full bg-white border-2 border-[#E5B05A] overflow-hidden"><img decoding="sync" src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></div>
                <div class="text-xs sm:text-sm font-black text-[#7A4A0A] leading-relaxed">哇～「${escapeHtmlSafe(q)}」好像是個超稀有的神秘詞語，連布丁狗的大辭典都還沒寫到耶！問問爸爸媽媽或老師，找到以後歡迎回來教布丁狗喔！</div>
                ${renderTeachPurinBox(q)}
              </div>`;
          } else {
            // 有本地課本結果時，把「請布丁狗上網查」改置於底部次要按鈕
            const onlineWordFooter = (!isZy && q.length >= 2 && q.length <= 8 && /^[\u4e00-\u9fff]+$/.test(q))
              ? `<button type="button" data-online-word="${escapeHtmlSafe(q)}" class="btn-online-word w-full py-2 px-3 rounded-2xl bg-[#F2FAFE] hover:bg-[#E2F4FC] border border-[#B6DDF0] text-xs font-black text-[#1A5478] inline-flex items-center justify-center gap-1.5">${zhWcImg("icon_ui_search.webp", "")}<span>還想看更多？請布丁狗上網查「${escapeHtmlSafe(q)}」的意思</span></button>`
              : "";
            mainContent = `
              <div class="space-y-3">
                ${idiomJumpBanner}
                ${cwHits.length ? `
                  <div class="space-y-1.5">
                    <div class="text-xs font-black text-[#1A5478]">精選常用詞（點我看造句）：</div>
                    <div class="grid grid-cols-2 gap-1.5">
                      ${cwHits.map(cw => `
                        <button type="button" data-pick-cw="${escapeHtmlSafe(cw[0])}" class="btn-pick-cw sanrio-btn p-2.5 rounded-2xl bg-[#FFFDF9] hover:bg-[#F2FAFE] border-2 border-[#C4E4F5] text-left space-y-0.5">
                          <div class="text-sm font-black text-stone-800">${escapeHtmlSafe(cw[0])}</div>
                          <div class="text-[10.5px] font-bold text-stone-500 line-clamp-1">${escapeHtmlSafe(cw[3])}</div>
                        </button>`).join("")}
                    </div>
                  </div>` : ""}
                ${charHits.length ? `
                  <div class="space-y-1.5">
                    <div class="text-xs font-black text-[#7A4A0A]">找到 ${charHits.length} 個課本生字（點字放大看）：</div>
                    <div class="grid grid-cols-4 gap-2">
                      ${charHits.slice(0, 24).map(c => {
                        const isP = !!(db.poly && db.poly[c[3]]);
                        return `<button type="button" data-pick-zh="${escapeHtmlSafe(c[3])}" class="btn-zh-pick sanrio-btn py-2.5 px-1.5 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFFBF0] border-2 ${isP ? "border-[#F0C6D6]" : "border-[#ECD094]"} text-center space-y-1">
                          <div class="zh-grid-char font-black text-stone-800">${escapeHtmlSafe(c[3])}</div>
                          <div class="zh-grid-zy font-black text-[#8A2E52]">${escapeHtmlSafe(c[4])}</div>
                        </button>`;
                      }).join("")}
                    </div>
                  </div>` : ""}
                ${mergedWordHits.length ? `
                  <div class="space-y-1.5">
                    <div class="text-xs font-black text-[#7A4A0A]">課本相關語詞：</div>
                    <div class="space-y-1.5">${renderMergedWordList(mergedWordHits)}</div>
                  </div>` : ""}
                ${onlineWordFooter}
              </div>`;
          }
        }
      }
    } else if (mode === "idiom") {
      const coreCount = allIdioms.filter(it => (it[8] || 1) <= 2).length;
      const scopeToggleHtml = cardOnly ? "" : `
        <div class="flex items-center justify-between gap-2">
          <div class="inline-flex rounded-full p-0.5 bg-[#F5EFE6] border border-[#E6DAC8] text-[11px] font-black">
            <button type="button" data-idiom-scope="core" class="btn-idiom-scope px-2.5 py-1 rounded-full transition-colors ${idiomTierScope === "core" ? "bg-[#FFF0C8] text-[#7A4A0A] shadow-xs" : "text-stone-500"}">國小精選 (${coreCount})</button>
            <button type="button" data-idiom-scope="all" class="btn-idiom-scope px-2.5 py-1 rounded-full transition-colors ${idiomTierScope === "all" ? "bg-[#FAD9E6] text-[#6E1F3F] shadow-xs" : "text-stone-500"}">全部寶典 (${allIdioms.length})</button>
          </div>
          ${idiomCat ? `<button type="button" data-idiom-cat="" class="btn-idiom-cat text-[11px] font-black text-[#7A4A0A] px-2.5 py-1 rounded-full bg-[#FFFDF9] border border-[#ECD094]">← 換情境</button>` : ""}
        </div>`;

      if (Array.isArray(pickedIdiom)) {
        mainContent = renderOfflineIdiomCard(pickedIdiom, !cardOnly);
      } else if (pickedIdiom && pickedIdiom.onlineTerm) {
        mainContent = renderOnlineDictResult(onlineIdiomState, false);
      } else if (iq) {
        const exact = idiomMap.get(iq);
        if (exact) {
          recordRecentIdiom(exact[0]);
          mainContent = renderOfflineIdiomCard(exact, !cardOnly);
        } else {
          // 搜尋時永遠搜完整 1,675 句 + 第 2 層口語模糊比對
          const titleHits = allIdioms.filter(it => it[0].includes(iq));
          const textHits = allIdioms.filter(it => !it[0].includes(iq) && (it[3].includes(iq) || it[2].includes(iq) || String(it[7] || "").includes(iq) || String(it[9] || "").includes(iq)));
          const colHits = matchColloquialIdioms(iq);
          const seenIds = new Set();
          const hits = [];
          const pushHit = (it) => { if (it && it[0] && !seenIds.has(it[0])) { seenIds.add(it[0]); hits.push(it); } };
          titleHits.forEach(pushHit);
          colHits.forEach(pushHit);
          textHits.forEach(pushHit);

          const usedColloquial = colHits.length > 0 && titleHits.length === 0;
          if (hits.length) {
            mainContent = `
              <div class="space-y-2.5">
                <div class="text-xs font-black ${usedColloquial ? "text-[#6E1F3F]" : "text-[#7A4A0A]"}">
                  ${usedColloquial ? `布丁狗聽懂你的意思囉！幫你找到 ${hits.length} 句貼切的好成語：` : `找到 ${hits.length} 句相關成語（點卡片看詳解）：`}
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  ${hits.slice(0, 36).map(it => `
                    <button type="button" data-pick-idiom="${escapeHtmlSafe(it[0])}" class="btn-pick-idiom sanrio-btn p-2.5 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFFBF0] border-2 border-[#ECD094] text-left space-y-0.5">
                      <div class="flex items-center justify-between gap-1">
                        <span class="text-base font-black text-stone-800">${escapeHtmlSafe(it[0])}</span>
                        <span class="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-[#FCEAF1] text-[#8A2E52]">${escapeHtmlSafe(it[2])}</span>
                      </div>
                      <div class="text-[11px] font-bold text-stone-500 line-clamp-1">${escapeHtmlSafe(it[3])}</div>
                    </button>`).join("")}
                </div>
                ${hits.length < 4 ? renderAiIdiomBox(iq) : ""}
                ${iq.length >= 2 && /^[\u4e00-\u9fff]+$/.test(iq) ? `
                  <button type="button" data-online-idiom="${escapeHtmlSafe(iq)}" class="btn-online-idiom w-full py-2 px-3 rounded-2xl bg-[#F2FAFE] hover:bg-[#E2F4FC] border border-[#B6DDF0] text-xs font-black text-[#1A5478] inline-flex items-center justify-center gap-1.5">${zhWcImg("icon_ui_search.webp", "")}<span>還想看更多？請布丁狗上網查「${escapeHtmlSafe(iq)}」的意思</span></button>` : ""}
              </div>`;
          } else if (iq.length === 1) {
            mainContent = `
              <div class="p-5 rounded-3xl bg-[#FFFBF0] border-2 border-[#ECD094] text-center space-y-3">
                <div class="w-12 h-12 mx-auto rounded-full bg-white border-2 border-[#E5B05A] overflow-hidden"><img decoding="sync" src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></div>
                <div class="text-xs sm:text-sm font-black text-[#7A4A0A] leading-relaxed">「${escapeHtmlSafe(iq)}」是單一個國字喔！點下面去「查字詞」，就能看它的筆順、部首和相關成語啦～</div>
                <button type="button" data-switch-word="${escapeHtmlSafe(iq)}" class="btn-switch-to-word sanrio-btn px-4 py-2 rounded-full bg-[#FFF0C8] hover:bg-[#FFE3A3] border-2 border-[#E5B05A] text-[#7A4A0A] text-xs font-black shadow-xs">改去「查字詞」找找看 →</button>
              </div>`;
          } else {
            mainContent = `
              <div class="space-y-2.5">
                ${renderAiIdiomBox(iq)}
                ${onlineIdiomState && onlineIdiomState.term === iq
                  ? renderOnlineDictResult(onlineIdiomState, false)
                  : `<div class="p-4 rounded-2xl bg-[#F2FAFE] border-2 border-[#B6DDF0] text-center space-y-2">
                      <div class="text-xs font-black text-[#1A5478]">隨身小字典裡還沒直接收錄「${escapeHtmlSafe(iq)}」，要讓布丁狗上網翻萌典查嗎？</div>
                      <button type="button" data-online-idiom="${escapeHtmlSafe(iq)}" class="btn-online-idiom sanrio-btn px-4 py-2 rounded-full bg-[#D7EFFA] hover:bg-[#C2E5F7] border border-[#7DBBE0] text-[#1A5478] text-xs font-black">線上查「${escapeHtmlSafe(iq)}」</button>
                    </div>`}
              </div>`;
          }
        }
      } else if (idiomCat) {
        const scoped = getScopedIdioms();
        const catAll = scoped.filter(it => it[2] === idiomCat);
        const subSet = Array.from(new Set(catAll.map(it => it[7]).filter(Boolean)));
        const list = (idiomSubCat ? catAll.filter(it => it[7] === idiomSubCat) : catAll).sort((a, b) => (a[8] || 1) - (b[8] || 1));
        const catObj = IDIOM_CATS.find(c => c.key === idiomCat);
        const subBar = subSet.length > 1 ? `
          <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button type="button" data-idiom-sub="" class="btn-idiom-sub shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black border ${!idiomSubCat ? "bg-[#FFF0C8] text-[#7A4A0A] border-[#E5B05A]" : "bg-[#FFFDF9] text-stone-600 border-[#E6DAC8]"}">全部 (${catAll.length})</button>
            ${subSet.map(sc => `<button type="button" data-idiom-sub="${escapeHtmlSafe(sc)}" class="btn-idiom-sub shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black border ${idiomSubCat === sc ? "bg-[#FAD9E6] text-[#6E1F3F] border-[#DF8EAA]" : "bg-[#FFFDF9] text-stone-600 border-[#E6DAC8]"}">${escapeHtmlSafe(sc)}</button>`).join("")}
          </div>` : "";
        mainContent = `
          <div class="space-y-2">
            ${scopeToggleHtml}
            <div class="flex items-center gap-1.5">
              <select id="sel-idiom-cat" class="flex-1 min-w-0 px-3 py-2 rounded-2xl border-2 border-[#F0C6D6] bg-[#FFFDF9] text-xs sm:text-sm font-black text-[#6E1F3F]">
                ${IDIOM_CATS.map(c => `<option value="${escapeHtmlSafe(c.key)}" ${c.key === idiomCat ? "selected" : ""}>${escapeHtmlSafe(c.key)} — ${escapeHtmlSafe(c.sub)}</option>`).join("")}
              </select>
            </div>
            ${subBar}
            <div class="text-xs font-black text-[#6E1F3F] flex items-center gap-1">${catObj ? zhWcImg(catObj.icon, "", "w-4 h-4 object-contain") : ""}<span>「${escapeHtmlSafe(idiomCat)}${idiomSubCat ? "・" + escapeHtmlSafe(idiomSubCat) : ""}」共 ${list.length} 句：</span></div>
            <div class="grid grid-cols-2 gap-1.5">
              ${list.slice(0, 80).map(it => `
                <button type="button" data-pick-idiom="${escapeHtmlSafe(it[0])}" class="btn-pick-idiom sanrio-btn p-2.5 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFF5F8] border-2 border-[#F2DCE4] text-left space-y-0.5">
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-sm font-black text-stone-800">${escapeHtmlSafe(it[0])}</span>
                    <span class="text-[9.5px] font-black px-1.5 py-0.5 rounded-full ${it[8]===3 ? "bg-[#EAE4FA] text-[#4A2E7A]" : (it[8]===2 ? "bg-[#D7EFFA] text-[#1A5478]" : "bg-[#D3F1E5] text-[#154F3B]")}">${it[8]===3 ? "挑戰" : (it[8]===2 ? "作文" : "必學")}</span>
                  </div>
                  <div class="text-[10.5px] font-bold text-stone-500 line-clamp-1">${escapeHtmlSafe(it[3])}</div>
                </button>`).join("")}
            </div>
            ${list.length > 80 ? `<div class="text-center text-[11px] font-bold text-stone-400">點上面的小分類膠囊，或打字搜尋，就能快速找到另外 ${list.length - 80} 句喔！</div>` : ""}
          </div>`;
      } else {
        // 第 1 層：免打字 2×4 寫作情境按鈕陣列 + 最近查過 + 今日精選
        const scoped = getScopedIdioms();
        const catCounts = {};
        scoped.forEach(it => { catCounts[it[2]] = (catCounts[it[2]] || 0) + 1; });
        const recentList = getRecentIdioms().filter(x => idiomMap.has(x));
        const dailyPool = corePoolForDaily();
        const todayIt = dailyPool[dailyIdiomIdx % Math.max(1, dailyPool.length)];
        mainContent = `
          <div class="space-y-3">
            ${scopeToggleHtml}
            <div class="space-y-1.5">
              <button id="btn-toggle-idiom-cats" type="button" class="sanrio-btn w-full py-2 px-3 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFF5DC] border-2 border-[#E8CE96] flex items-center justify-between gap-2 text-left shadow-2xs">
                <span class="text-xs font-black text-[#7A4A0A] inline-flex items-center gap-1.5 min-w-0">${zhWcImg("icon_mode_scroll.webp", "", "w-4 h-4 object-contain shrink-0")}<span class="truncate">寫作文找成語（8 種情境免打字）</span></span>
                <span id="idiom-cats-chevron" class="text-[11px] font-black text-amber-700 shrink-0 whitespace-nowrap">${window._idiomCatsOpen ? "收起 ▴" : "展開 ▾"}</span>
              </button>
              <div id="idiom-cats-panel" class="${window._idiomCatsOpen ? "" : "hidden"} grid grid-cols-2 gap-2 pt-0.5">
                ${IDIOM_CATS.map(c => `
                  <button type="button" data-idiom-cat="${escapeHtmlSafe(c.key)}" class="btn-idiom-cat sanrio-btn p-2.5 rounded-2xl border-2 ${c.cardCls} text-left flex items-center gap-2 shadow-xs">
                    ${zhWcImg(c.icon, c.key, "w-8 h-8 object-contain shrink-0")}
                    <div class="min-w-0 flex-1">
                      <div class="text-xs sm:text-sm font-black leading-tight truncate">${escapeHtmlSafe(c.key)}</div>
                      <div class="text-[10px] font-bold opacity-75 truncate mt-0.5">${escapeHtmlSafe(c.sub)} · ${catCounts[c.key] || 0}</div>
                    </div>
                  </button>`).join("")}
              </div>
            </div>
            ${recentList.length ? `
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-[11px] font-black text-stone-500 shrink-0">最近查過：</span>
                ${recentList.map(rc => `<button type="button" data-pick-idiom="${escapeHtmlSafe(rc)}" class="btn-pick-idiom px-2.5 py-0.5 rounded-full bg-[#FFFDF9] hover:bg-[#FFF0C8] border border-[#E6DAC8] text-stone-700 text-xs font-black">${escapeHtmlSafe(rc)}</button>`).join("")}
              </div>` : ""}
            ${todayIt ? `
              <div class="space-y-1.5 pt-0.5">
                <div class="flex items-center justify-between px-1">
                  <span class="text-xs font-black text-[#7A4A0A] inline-flex items-center gap-1">${zhWcImg("icon_mode_scroll.webp", "")}<span>布丁狗今天推薦的成語</span></span>
                  <button id="btn-idiom-roll" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#FFFDF9] hover:bg-[#FFF0C8] border border-[#E5B05A] text-[#7A4A0A] text-[11px] font-black inline-flex items-center gap-1">${zhWcImg("icon_ui_refresh.webp", "", "w-3.5 h-3.5 object-contain")}<span>換一句</span></button>
                </div>
                ${renderOfflineIdiomCard(todayIt, false)}
              </div>` : ""}
          </div>`;
      }
    } else {
      // Tab 3: 翻課本
      const lesKeys = Object.keys(db.lessons || {})
        .filter(k => k.startsWith(`${selGrade}_${selSem}_`))
        .map(k => ({ num: Number(k.split("_")[2]), name: db.lessons[k] }))
        .sort((a, b) => a.num - b.num);
      if (!lesKeys.some(x => x.num === selLes) && lesKeys.length) selLes = lesKeys[0].num;
      const curLesIdx = lesKeys.findIndex(x => x.num === selLes);
      let lesChars = (db.chars || []).filter(c => c[0] === selGrade && c[1] === selSem && c[2] === selLes);
      if (onlyPoly) lesChars = lesChars.filter(c => !!(db.poly && db.poly[c[3]]));

      const gsOpts = [];
      for (let g = 1; g <= 6; g++) {
        gsOpts.push({ v: `${g}_1`, label: `${g}年級 上學期` });
        gsOpts.push({ v: `${g}_2`, label: `${g}年級 下學期` });
      }

      mainContent = `
        <div class="space-y-2.5">
          ${!pickedCharObj ? `
            <div class="flex items-center justify-between gap-2">
              <select id="sel-zh-gsem" class="flex-1 min-w-0 px-3 py-2 rounded-2xl border-2 border-[#ECD094] bg-[#FFFDF9] text-xs sm:text-sm font-black text-[#7A4A0A]">
                ${gsOpts.map(o => `<option value="${o.v}" ${o.v === `${selGrade}_${selSem}` ? "selected" : ""}>${o.label}</option>`).join("")}
              </select>
              <button id="btn-zh-only-poly" type="button" class="shrink-0 px-3 py-2 rounded-2xl text-xs font-black border-2 whitespace-nowrap inline-flex items-center gap-1 ${onlyPoly ? "bg-[#FAD9E6] text-[#6E1F3F] border-[#DF8EAA]" : "bg-[#FFFDF9] text-[#8A2E52] border-[#F0C6D6]"}">${zhWcImg("icon_mono_sparkle.webp", "", "w-3.5 h-3.5 object-contain")}<span>只看多音字</span></button>
            </div>
            <div class="flex items-center gap-1.5">
              <button id="btn-zh-les-prev" type="button" ${curLesIdx <= 0 ? "disabled" : ""} class="sanrio-btn w-9 h-9 rounded-xl bg-[#FFFDF9] border-2 border-[#B6DDF0] text-[#1A5478] text-xs font-black shrink-0 disabled:opacity-35">◀</button>
              <select id="sel-zh-les" class="flex-1 min-w-0 px-3 py-2 rounded-2xl border-2 border-[#B6DDF0] bg-[#FFFDF9] text-xs sm:text-sm font-black text-[#1A5478]">
                ${lesKeys.map(lk => `<option value="${lk.num}" ${lk.num === selLes ? "selected" : ""}>${lk.num}. ${escapeHtmlSafe(lk.name)}</option>`).join("")}
              </select>
              <button id="btn-zh-les-next" type="button" ${curLesIdx < 0 || curLesIdx >= lesKeys.length - 1 ? "disabled" : ""} class="sanrio-btn w-9 h-9 rounded-xl bg-[#FFFDF9] border-2 border-[#B6DDF0] text-[#1A5478] text-xs font-black shrink-0 disabled:opacity-35">▶</button>
            </div>` : ""}
          ${pickedCharObj ? `
            <button id="btn-zh-back-res" type="button" class="px-3 py-1 rounded-full bg-[#F5EFE6] hover:bg-[#ECE3D5] text-[#6E563B] text-xs font-black">← 回本課生字表</button>
            ${renderCharDetailCard(pickedCharObj.ch, pickedCharObj.entry)}
          ` : (lesChars.length ? `
            <div class="grid grid-cols-4 gap-2">
              ${lesChars.map(c => {
                const isP = !!(db.poly && db.poly[c[3]]);
                return `<button type="button" data-pick-zh="${escapeHtmlSafe(c[3])}" class="btn-zh-pick sanrio-btn py-2.5 px-1.5 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFFBF0] border-2 ${isP ? "border-[#F0C6D6] bg-[#FFF7FA]" : "border-[#ECD094]"} text-center space-y-1 relative">
                  ${isP ? `<span class="absolute top-1 right-1 text-[9px] font-black px-1 rounded-full bg-[#FCEAF1] text-[#8A2E52]">多</span>` : ""}
                  <div class="zh-grid-char font-black text-stone-800">${escapeHtmlSafe(c[3])}</div>
                  <div class="zh-grid-zy font-black text-[#8A2E52]">${escapeHtmlSafe(c[4])}</div>
                </button>`;
              }).join("")}
            </div>` : `<div class="p-4 text-center text-xs font-bold text-stone-500">這一課沒有符合條件的多音字喔！</div>`)}
        </div>`;
    }

    const searchBarHtml = (cardOnly || isIdiomDetail || isBrowseDetail || (mode === "search" && (pickedCharObj || pickedCommonWord || (onlineWordState && onlineWordState.term === q)))) ? "" : (mode === "search" ? `
      <div class="space-y-1">
        <div class="flex items-center gap-1.5">
          <input id="inp-zh-helper-q" type="text" value="${escapeHtmlSafe(queryTxt)}" placeholder="打字查國字、注音（像 ㄇㄚˇ）或詞語…" class="flex-1 min-w-0 px-3 py-2.5 rounded-2xl border-2 border-[#ECD094] bg-[#FFFDF9] text-sm font-black text-stone-800" />
          <button id="btn-zh-voice" type="button" title="用說的查字" class="sanrio-btn px-2.5 py-2.5 rounded-2xl bg-[#FFF5F8] hover:bg-[#FCE8F0] border-2 border-[#F0C6D6] text-[#6E1F3F] shrink-0 flex items-center justify-center">${zhWcImg("icon_ui_mic.webp", "語音", "w-5 h-5 object-contain")}</button>
          ${queryTxt ? `<button id="btn-zh-clear" type="button" class="px-2.5 py-2.5 rounded-2xl bg-[#F5EFE6] border border-[#DFD2C0] text-xs font-black text-stone-600 shrink-0">✕</button>` : ""}
          <button id="btn-zh-go" type="button" class="sanrio-btn px-3 py-2.5 rounded-2xl bg-[#FFF0C8] hover:bg-[#FFE3A3] border-2 border-[#E5B05A] text-[#7A4A0A] text-xs font-black shadow-xs shrink-0">查字詞</button>
        </div>
        <div class="text-[10.5px] font-bold text-stone-500 px-1">不會唸？點鍵盤左下切手寫輸入，或點麥克風用說的查喔！</div>
      </div>` : (mode === "idiom" ? `
      <div class="space-y-1">
        <div class="flex items-center gap-1.5">
          <input id="inp-idiom-q" type="text" value="${escapeHtmlSafe(idiomQuery)}" placeholder="打成語或口語（像：超緊張、霧煞煞、人擠人…）" class="flex-1 min-w-0 px-3 py-2.5 rounded-2xl border-2 border-[#F0C6D6] bg-[#FFFDF9] text-sm font-black text-stone-800" />
          <button id="btn-idiom-voice" type="button" title="用說的查成語" class="sanrio-btn px-2.5 py-2.5 rounded-2xl bg-[#FFFBF0] hover:bg-[#FFF0C8] border-2 border-[#ECD094] text-[#7A4A0A] shrink-0 flex items-center justify-center">${zhWcImg("icon_ui_mic.webp", "語音", "w-5 h-5 object-contain")}</button>
          ${idiomQuery ? `<button id="btn-idiom-clear" type="button" class="px-2.5 py-2.5 rounded-2xl bg-[#F5EFE6] border border-[#DFD2C0] text-xs font-black text-stone-600 shrink-0">✕</button>` : ""}
          <button id="btn-idiom-go" type="button" class="sanrio-btn px-3 py-2.5 rounded-2xl bg-[#FAD9E6] hover:bg-[#F5C5D9] border-2 border-[#DF8EAA] text-[#6E1F3F] text-xs font-black shadow-xs shrink-0">查成語</button>
        </div>
      </div>` : ""));

    const topChromeHtml = cardOnly ? "" : `
        ${collapseBanner ? "" : `
          <div class="p-2.5 rounded-2xl bg-gradient-to-r from-[#FFF7DF] via-[#FFFBF0] to-[#FFF5F8] border-2 border-[#ECD094] flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <div class="w-10 h-10 rounded-full bg-white border-2 border-[#E5B05A] overflow-hidden shrink-0"><img decoding="sync" src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></div>
              <div class="text-xs font-black text-[#7A4A0A] leading-snug">查生字筆順、看詞語造句，或逛 1,600 多句成語寶典都找我！</div>
            </div>
            <button id="btn-zh-open-chest" type="button" class="sanrio-btn shrink-0 px-2.5 py-1.5 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFF5F8] border-2 border-[#F0C6D6] text-[#6E1F3F] text-[11px] font-black flex items-center gap-1">
              <img decoding="sync" src="${ASSETS.iconMagicChest}" alt="寶箱" class="w-5 h-5 object-contain" />
              <span>寶箱</span>
            </button>
          </div>`}
        <div class="grid grid-cols-3 gap-1.5">
          <button id="btn-zh-tab-search" type="button" class="py-1.5 rounded-xl text-xs font-black border-2 inline-flex items-center justify-center gap-1 ${mode==="search" ? "bg-[#FFF0C8] text-[#7A4A0A] border-[#E5B05A]" : "bg-[#FFFDF9] text-stone-600 border-[#EFE3CC]"}">${zhWcImg("icon_ui_search.webp", "")}<span>查字詞</span></button>
          <button id="btn-zh-tab-idiom" type="button" class="py-1.5 rounded-xl text-xs font-black border-2 inline-flex items-center justify-center gap-1 ${mode==="idiom" ? "bg-[#FAD9E6] text-[#6E1F3F] border-[#DF8EAA]" : "bg-[#FFFDF9] text-stone-600 border-[#F2DCE4]"}">${zhWcImg("icon_mode_scroll.webp", "")}<span>查成語</span></button>
          <button id="btn-zh-tab-browse" type="button" class="py-1.5 rounded-xl text-xs font-black border-2 inline-flex items-center justify-center gap-1 ${mode==="browse" ? "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]" : "bg-[#FFFDF9] text-stone-600 border-[#D5E9F5]"}">${zhWcImg("icon_mode_book.webp", "")}<span>翻課本</span></button>
        </div>`;

    _mountZhContent(`
      <div data-zh-session="${_zhSessionId}" class="space-y-3">
        ${topChromeHtml}
        ${searchBarHtml}
        ${mainContent}
      </div>
    `);

    // Chest shortcut
    const btnChest = document.getElementById("btn-zh-open-chest");
    if (btnChest) btnChest.onclick = () => {
      SFX.click(); _cleanupZhHelper();
      if (typeof openMagicPocketModal === "function") openMagicPocketModal({ fromCottage, initialTab: "zh" });
    };

    // Tab bindings
    const tS = document.getElementById("btn-zh-tab-search");
    const tI = document.getElementById("btn-zh-tab-idiom");
    const tB = document.getElementById("btn-zh-tab-browse");
    if (tS) tS.onclick = () => { SFX.click(); mode = "search"; pickedCharObj = null; pickedCommonWord = null; onlineWordState = null; activeFilterPanel = null; idiomReturnOrigin = null; idiomHistoryStack = []; renderHelper(); };
    if (tI) tI.onclick = () => {
      SFX.click(); mode = "idiom"; pickedIdiom = null; onlineIdiomState = null; aiIdiomState = null; activeFilterPanel = null; idiomReturnOrigin = null; idiomHistoryStack = [];
      if (!extIdiomsLoaded && typeof loadZhIdiomsExtBank === "function") {
        loadZhIdiomsExtBank().then(() => { extIdiomsLoaded = true; rebuildIdiomIndex(); if (_isZhHelperAlive()) renderHelper(); });
      }
      renderHelper();
    };
    if (tB) tB.onclick = () => { SFX.click(); mode = "browse"; pickedCharObj = null; activeFilterPanel = null; idiomReturnOrigin = null; idiomHistoryStack = []; renderHelper(); };

    // Search tab bindings
    const inp = document.getElementById("inp-zh-helper-q");
    const runWordSearch = (val) => {
      const v = String(val || "").trim();
      queryTxt = v;
      pickedCharObj = null;
      pickedCommonWord = null;
      activeFilterPanel = null;
      showTeachFormFor = "";
      if (!v || v.length === 1 || ensureZhPocketState().customDict[v] || commonWordMap.has(v) || idiomMap.has(v)) {
        onlineWordState = null;
        renderHelper();
        return;
      }
      const isZy = /[ㄅ-ㄩˊˇˋ˙]/.test(v);
      const hasLocal = !isZy && (
        allCommonWords.some(cw => cw[0].includes(v) || cw[3].includes(v)) ||
        (db.words || []).some(w => w[3].includes(v) || w[4].includes(v)) ||
        (db.chars || []).some(c => v.includes(c[3]) || c[3].includes(v) || (c[5] && c[5].includes(v)))
      );
      if (!hasLocal && /^[\u4e00-\u9fff]{2,8}$/.test(v)) {
        triggerOnlineWordFetch(v);
      } else {
        onlineWordState = null;
        renderHelper();
      }
    };
    const btnGo = document.getElementById("btn-zh-go");
    if (btnGo) btnGo.onclick = () => { SFX.click(); if (inp) runWordSearch(inp.value); };
    if (inp) inp.addEventListener("keydown", (e) => { if (e.isComposing || e.keyCode === 229) return; if (e.key === "Enter") { e.preventDefault(); runWordSearch(inp.value); } });
    const btnClr = document.getElementById("btn-zh-clear");
    if (btnClr) btnClr.onclick = () => { SFX.click(); queryTxt = ""; pickedCharObj = null; pickedCommonWord = null; onlineWordState = null; activeFilterPanel = null; renderHelper(); };

    // Idiom tab bindings
    const inpI = document.getElementById("inp-idiom-q");
    const goIdiomSearch = (rawV) => {
      const v = String(rawV !== undefined ? rawV : (inpI ? inpI.value : "")).trim();
      idiomQuery = v;
      pickedIdiom = null;
      idiomCat = "";
      idiomSubCat = "";
      idiomHistoryStack = [];
      aiIdiomState = null;
      showTeachFormFor = "";
      if (!v) { onlineIdiomState = null; renderHelper(); return; }
      if (idiomMap.has(v)) { onlineIdiomState = null; renderHelper(); return; }
      const fuzzy = allIdioms.filter(it => it[0].includes(v) || it[3].includes(v) || it[2].includes(v) || String(it[7]||"").includes(v) || String(it[9]||"").includes(v));
      const colHits = matchColloquialIdioms(v);
      if (!fuzzy.length && !colHits.length && v.length >= 2) {
        onlineIdiomState = null;
        if (canUseAiIdiomHelper()) {
          triggerAiIdiomRecommend(v);
        } else {
          renderHelper();
        }
      } else {
        onlineIdiomState = null;
        renderHelper();
      }
    };
    const btnIGo = document.getElementById("btn-idiom-go");
    if (btnIGo) btnIGo.onclick = () => { SFX.click(); goIdiomSearch(); };
    if (inpI) inpI.addEventListener("keydown", (e) => { if (e.isComposing || e.keyCode === 229) return; if (e.key === "Enter") { e.preventDefault(); goIdiomSearch(); } });
    const btnIClr = document.getElementById("btn-idiom-clear");
    if (btnIClr) btnIClr.onclick = () => { SFX.click(); idiomQuery = ""; pickedIdiom = null; onlineIdiomState = null; aiIdiomState = null; idiomHistoryStack = []; renderHelper(); };

    // AI Idiom button
    document.querySelectorAll(".btn-ai-idiom").forEach(el => el.onclick = () => {
      SFX.click();
      const qVal = el.getAttribute("data-ai-idiom-q") || "";
      if (qVal) triggerAiIdiomRecommend(qVal);
    });

    // Scope toggle (國小精選 / 全部寶典)
    document.querySelectorAll(".btn-idiom-scope").forEach(el => el.onclick = () => {
      SFX.click();
      const sc = el.getAttribute("data-idiom-scope") || "core";
      idiomTierScope = sc;
      idiomSubCat = "";
      if (sc === "all" && !extIdiomsLoaded && typeof loadZhIdiomsExtBank === "function") {
        loadZhIdiomsExtBank().then(() => { extIdiomsLoaded = true; rebuildIdiomIndex(); if (_isZhHelperAlive()) renderHelper(); });
      }
      renderHelper();
    });

    // Category dropdown (collapsed mode)
    const selIdiomCat = document.getElementById("sel-idiom-cat");
    if (selIdiomCat) selIdiomCat.onchange = () => {
      SFX.click();
      idiomCat = selIdiomCat.value || "";
      idiomSubCat = "";
      pickedIdiom = null;
      renderHelper();
    };

    // Redirect from Idiom single-char to Word Search
    document.querySelectorAll(".btn-switch-to-word").forEach(el => el.onclick = () => {
      SFX.click();
      const sw = el.getAttribute("data-switch-word") || "";
      mode = "search";
      runWordSearch(sw);
    });

    // Teach Purin bindings
    document.querySelectorAll(".btn-open-teach").forEach(el => el.onclick = () => {
      SFX.click(); showTeachFormFor = el.getAttribute("data-teach-term") || ""; renderHelper();
    });
    const btnTeachCancel = document.getElementById("btn-teach-cancel");
    if (btnTeachCancel) btnTeachCancel.onclick = () => { SFX.click(); showTeachFormFor = ""; renderHelper(); };
    const btnTeachSave = document.getElementById("btn-teach-save");
    if (btnTeachSave) btnTeachSave.onclick = () => {
      SFX.click();
      const term = btnTeachSave.getAttribute("data-save-term") || "";
      const mInp = document.getElementById("inp-teach-meaning");
      const eInp = document.getElementById("inp-teach-example");
      const meaning = (mInp && mInp.value || "").trim();
      const example = (eInp && eInp.value || "").trim();
      if (!term || !meaning) {
        if (mInp) { mInp.placeholder = "請先寫下白話意思再送出喔！"; mInp.focus(); }
        return;
      }
      const st = ensureZhPocketState();
      st.customDict[term] = { term, meaning, example, savedAt: Date.now() };
      if (typeof saveState === "function") saveState();
      showTeachFormFor = "";
      mode = "search";
      queryTxt = term;
      onlineWordState = null;
      if (typeof confetti === "function") confetti({ particleCount: 40, spread: 55, origin: { y: 0.6 } });
      renderHelper();
    };
    document.querySelectorAll(".btn-del-custom").forEach(el => el.onclick = () => {
      SFX.click();
      const term = el.getAttribute("data-del-custom") || "";
      const st = ensureZhPocketState();
      delete st.customDict[term];
      if (typeof saveState === "function") saveState();
      queryTxt = "";
      renderHelper();
    });

    // Save to Magic Chest toggle
    document.querySelectorAll(".btn-save-zh-pocket").forEach(el => el.onclick = () => {
      SFX.click();
      const type = el.getAttribute("data-save-pocket-type") || "char";
      const key = el.getAttribute("data-save-pocket-key") || "";
      const zy = el.getAttribute("data-save-pocket-zy") || "";
      const sub = el.getAttribute("data-save-pocket-sub") || "";
      const isPoly = el.getAttribute("data-save-pocket-poly") === "1";
      const added = toggleZhPocketItem({ type, key, title: key, zy, sub, isPoly });
      if (added && typeof confetti === "function") confetti({ particleCount: 25, spread: 45, origin: { y: 0.6 } });
      renderHelper();
    });

    // Browse tab bindings
    const selGsem = document.getElementById("sel-zh-gsem");
    if (selGsem) selGsem.onchange = () => {
      SFX.click();
      const parts = String(selGsem.value || "4_1").split("_");
      selGrade = Number(parts[0]) || 4; selSem = Number(parts[1]) || 1; selLes = 1;
      pickedCharObj = null; activeFilterPanel = null; persistBrowsePos(); renderHelper();
    };
    const selLesEl = document.getElementById("sel-zh-les");
    if (selLesEl) selLesEl.onchange = () => {
      SFX.click(); selLes = Number(selLesEl.value) || 1;
      pickedCharObj = null; activeFilterPanel = null; persistBrowsePos(); renderHelper();
    };
    const btnPrevLes = document.getElementById("btn-zh-les-prev");
    const btnNextLes = document.getElementById("btn-zh-les-next");
    if (btnPrevLes || btnNextLes) {
      const lesKeysNow = Object.keys(db.lessons || {})
        .filter(k => k.startsWith(`${selGrade}_${selSem}_`))
        .map(k => Number(k.split("_")[2]))
        .sort((a, b) => a - b);
      const ci = lesKeysNow.indexOf(selLes);
      if (btnPrevLes) btnPrevLes.onclick = () => {
        if (ci > 0) { SFX.click(); selLes = lesKeysNow[ci - 1]; pickedCharObj = null; persistBrowsePos(); renderHelper(); }
      };
      if (btnNextLes) btnNextLes.onclick = () => {
        if (ci >= 0 && ci < lesKeysNow.length - 1) { SFX.click(); selLes = lesKeysNow[ci + 1]; pickedCharObj = null; persistBrowsePos(); renderHelper(); }
      };
    }
    const btnOnlyP = document.getElementById("btn-zh-only-poly");
    if (btnOnlyP) btnOnlyP.onclick = () => { SFX.click(); onlyPoly = !onlyPoly; pickedCharObj = null; renderHelper(); };

    // Idiom & common word pickers + History stack pop
    const btnToggleIdiomCats = document.getElementById("btn-toggle-idiom-cats");
    if (btnToggleIdiomCats) btnToggleIdiomCats.onclick = () => {
      SFX.click();
      window._idiomCatsOpen = !window._idiomCatsOpen;
      const pnl = document.getElementById("idiom-cats-panel");
      const chv = document.getElementById("idiom-cats-chevron");
      if (pnl) pnl.classList.toggle("hidden", !window._idiomCatsOpen);
      if (chv) chv.textContent = window._idiomCatsOpen ? "收起 ▴" : "展開 ▾";
    };
    const btnIdiomRoll = document.getElementById("btn-idiom-roll");
    if (btnIdiomRoll) btnIdiomRoll.onclick = () => { SFX.click(); const _n = Math.max(1, corePoolForDaily().length); let _nx = Math.floor(Math.random() * _n); if (_n > 1 && _nx === dailyIdiomIdx % _n) _nx = (_nx + 1) % _n; dailyIdiomIdx = _nx; renderHelper(); };
    const btnIdiomPop = document.getElementById("btn-idiom-pop");
    if (btnIdiomPop) btnIdiomPop.onclick = () => {
      SFX.click();
      const prev = idiomHistoryStack.pop();
      if (prev && idiomMap.has(prev)) {
        pickedIdiom = idiomMap.get(prev);
        onlineIdiomState = null;
        renderHelper();
      } else {
        pickedIdiom = null;
        onlineIdiomState = null;
        renderHelper();
      }
    };
    const btnIdiomBack = document.getElementById("btn-idiom-back");
    if (btnIdiomBack) btnIdiomBack.onclick = () => {
      SFX.click();
      const curTitle = Array.isArray(pickedIdiom) ? pickedIdiom[0] : (pickedIdiom && pickedIdiom.onlineTerm ? pickedIdiom.onlineTerm : "");
      if (curTitle && idiomQuery.trim() === curTitle) idiomQuery = "";
      pickedIdiom = null;
      onlineIdiomState = null;
      idiomReturnOrigin = null;
      idiomHistoryStack = [];
      renderHelper();
    };
    const btnIdiomBackOrigin = document.getElementById("btn-idiom-back-origin");
    if (btnIdiomBackOrigin) btnIdiomBackOrigin.onclick = () => {
      SFX.click();
      if (!idiomReturnOrigin) return;
      const orig = idiomReturnOrigin;
      idiomReturnOrigin = null;
      idiomHistoryStack = [];
      pickedIdiom = null;
      onlineIdiomState = null;
      mode = orig.mode || "search";
      queryTxt = orig.queryTxt || "";
      pickedCharObj = orig.pickedCharObj || null;
      pickedCommonWord = orig.pickedCommonWord || null;
      renderHelper();
    };

    document.querySelectorAll(".btn-idiom-sub").forEach(el => el.onclick = () => {
      SFX.click(); idiomSubCat = el.getAttribute("data-idiom-sub") || ""; pickedIdiom = null; renderHelper();
    });
    document.querySelectorAll(".btn-idiom-cat").forEach(el => el.onclick = () => {
      idiomSubCat = "";
      idiomHistoryStack = [];
      if (!extIdiomsLoaded && typeof loadZhIdiomsExtBank === "function") {
        loadZhIdiomsExtBank().then(() => { extIdiomsLoaded = true; rebuildIdiomIndex(); if (_isZhHelperAlive()) renderHelper(); });
      }
      SFX.click(); idiomCat = el.getAttribute("data-idiom-cat") || ""; idiomQuery = ""; pickedIdiom = null; onlineIdiomState = null; aiIdiomState = null; renderHelper();
    });
    document.querySelectorAll(".btn-pick-idiom").forEach(el => el.onclick = () => {
      SFX.click();
      const k = el.getAttribute("data-pick-idiom") || "";
      const found = idiomMap.get(k);
      if (found) {
        idiomHistoryStack = [];
        pickedIdiom = found;
        recordRecentIdiom(found[0]);
        renderHelper();
      }
    });
    document.querySelectorAll(".btn-pick-cw").forEach(el => el.onclick = () => {
      SFX.click(); const k = el.getAttribute("data-pick-cw") || ""; const found = commonWordMap.get(k); if (found) { mode = "search"; pickedCharObj = null; pickedCommonWord = found; renderHelper(); }
    });
    document.querySelectorAll(".btn-jump-idiom").forEach(el => el.onclick = () => {
      SFX.click();
      const k = el.getAttribute("data-jump-idiom") || "";
      const pushH = el.getAttribute("data-push-hist") === "1";
      if (k) jumpToIdiom(k, pushH);
    });
    document.querySelectorAll(".btn-online-idiom").forEach(el => el.onclick = () => {
      SFX.click(); const k = el.getAttribute("data-online-idiom") || ""; if (k) { pickedIdiom = { onlineTerm: k }; triggerOnlineIdiomFetch(k); }
    });
    document.querySelectorAll(".btn-online-word").forEach(el => el.onclick = () => {
      SFX.click(); const k = el.getAttribute("data-online-word") || ""; if (k) triggerOnlineWordFetch(k);
    });
    document.querySelectorAll(".btn-jump-word").forEach(el => el.onclick = () => {
      SFX.click();
      const k = el.getAttribute("data-jump-word") || "";
      if (!k) return;
      mode = "search";
      pickedCharObj = null;
      activeFilterPanel = null;
      const cwHit = commonWordMap.get(k);
      if (cwHit) {
        pickedCommonWord = cwHit;
        onlineWordState = null;
        renderHelper();
      } else {
        queryTxt = k;
        pickedCommonWord = null;
        triggerOnlineWordFetch(k);
      }
    });

    // Voice binding helper
    const bindVoiceBtn = (btnId, targetInp, onSpoken) => {
      const bv = document.getElementById(btnId);
      if (!bv) return;
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const origHtml = bv.innerHTML;
      if (!SR) {
        bv.classList.add("opacity-45");
        bv.onclick = () => { if (targetInp) { targetInp.placeholder = "此瀏覽器不支援語音，請直接打字或手寫喔！"; targetInp.focus(); } };
      } else {
        bv.onclick = () => {
          SFX.click();
          try {
            const rec = new SR();
            rec.lang = "zh-TW";
            rec.interimResults = false;
            rec.maxAlternatives = 1;
            bv.innerHTML = `<span class="text-xs font-black text-rose-600">聆聽中</span>`;
            bv.classList.add("animate-pulse");
            rec.onresult = (ev) => {
              const spoken = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || "";
              const cleanSp = String(spoken).replace(/[。，！？、\s]/g, "").trim();
              if (cleanSp) onSpoken(cleanSp);
            };
            rec.onend = () => { bv.innerHTML = origHtml; bv.classList.remove("animate-pulse"); };
            rec.onerror = () => { bv.innerHTML = origHtml; bv.classList.remove("animate-pulse"); };
            rec.start();
          } catch (e) { bv.innerHTML = origHtml; bv.classList.remove("animate-pulse"); }
        };
      }
    };
    bindVoiceBtn("btn-zh-voice", inp, (sp) => runWordSearch(sp));
    bindVoiceBtn("btn-idiom-voice", inpI, (sp) => goIdiomSearch(sp));
    document.querySelectorAll(".zh-sentence-coach-slot").forEach(el => _zhBindSentenceCoachSlot(el));

    const btnRoll = document.getElementById("btn-zh-roll-egg");
    if (btnRoll) btnRoll.onclick = () => { SFX.click(); const _n = Math.max(1, polyKeys.length); let _nx = Math.floor(Math.random() * _n); if (_n > 1 && _nx === surpriseIdx % _n) _nx = (_nx + 1) % _n; surpriseIdx = _nx; renderHelper(); };
    const btnBack = document.getElementById("btn-zh-back-res");
    if (btnBack) btnBack.onclick = () => { SFX.click(); pickedCharObj = null; pickedCommonWord = null; onlineWordState = null; activeFilterPanel = null; renderHelper(); };

    document.querySelectorAll(".btn-zh-pick").forEach(el => el.onclick = () => {
      SFX.click();
      const ch = el.getAttribute("data-pick-zh") || "";
      if (!ch) return;
      activeFilterPanel = null;
      pickedCommonWord = null;
      pickedCharObj = { ch, entry: findCharEntries(ch)[0] || null };
      if (SPECIAL_CHAR_EGGS[ch] && typeof confetti === "function") {
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.5 } });
      }
      renderHelper();
    });
    document.querySelectorAll(".btn-zh-say").forEach(el => el.onclick = () => {
      const rawS = el.getAttribute("data-zh-say") || "";
      const zy = el.getAttribute("data-zh-zy") || "";
      const s = (window.SANRIO_TTS_FIX && typeof window.SANRIO_TTS_FIX.sanitizeForTTS === "function")
        ? window.SANRIO_TTS_FIX.sanitizeForTTS(rawS, zy)
        : rawS;
      if (s && typeof speakText === "function") speakText(s, "zh-TW", 0.90);
    });

    // Homophone & Radical lookup clicks
    const btnCloseFP = document.getElementById("btn-close-filter-panel");
    if (btnCloseFP) btnCloseFP.onclick = () => { SFX.click(); activeFilterPanel = null; renderHelper(); };
    document.querySelectorAll(".btn-find-homophone").forEach(el => el.onclick = () => {
      const zy = (el.getAttribute("data-find-zy") || el.textContent || "").trim();
      if (!zy || zy === "—") return;
      SFX.click();
      const set = new Set();
      (db.chars || []).forEach(c => { if (c[4] === zy) set.add(c[3]); });
      Object.keys(db.poly || {}).forEach(k => {
        if (getNormalizedPolyList(db, k).some(p => p.zy === zy)) set.add(k);
      });
      activeFilterPanel = { kind: "homophone", label: `唸「${zy}」的同音字`, chars: Array.from(set) };
      renderHelper();
    });

    // Stroke order animation player
    const btnStroke = document.getElementById("btn-zh-stroke-play");
    if (btnStroke) {
      btnStroke.onclick = () => {
        SFX.click();
        const sCh = btnStroke.getAttribute("data-stroke-ch") || "";
        const stEl = document.getElementById("zh-stroke-status");
        const boxEl = document.getElementById("zh-tianzige-box");
        if (!sCh || !boxEl) return;
        stopStrokeAnim();
        if (stEl) { stEl.classList.remove("hidden"); stEl.textContent = "正在載入筆順動畫…"; }
        fetchHanziStrokeData(sCh).then(res => {
          const curBox = document.getElementById("zh-tianzige-box");
          const curSt = document.getElementById("zh-stroke-status");
          if (!curBox) return;
          if (res.status === "offline") {
            if (curSt) curSt.textContent = "這個字的筆順動畫需要連上網才能播放喔，連上網路看過一次就會自動存起來！";
            return;
          }
          if (res.status !== "ok" || !res.data || !res.data.strokes) {
            if (curSt) curSt.textContent = "這個字暫時沒有開源筆順動畫喔！";
            return;
          }
          const strokes = res.data.strokes;
          let step = 0;
          const drawFrame = () => {
            const bgPaths = strokes.map(d => `<path d="${d}" fill="#e7e5e4" />`).join("");
            const donePaths = strokes.slice(0, step).map((d, i) => `<path d="${d}" fill="${i === step - 1 ? "#ec4899" : "#292524"}" />`).join("");
            curBox.innerHTML = `<svg viewBox="0 0 1024 1024" class="w-full h-full"><g transform="scale(1, -1) translate(0, -900)">${bgPaths}${donePaths}</g></svg>`;
            if (curSt) curSt.textContent = `筆順播放中：第 ${Math.min(step, strokes.length)} / ${strokes.length} 畫（參考開源字庫，細部以課本為準）`;
          };
          step = 1;
          drawFrame();
          strokeAnimTimer = setInterval(() => {
            if (!document.getElementById("zh-tianzige-box")) { stopStrokeAnim(); return; }
            step += 1;
            if (step > strokes.length) {
              stopStrokeAnim();
              if (curSt) curSt.textContent = `播完囉（共 ${strokes.length} 畫）！再點「看筆順動畫」可重播`;
              return;
            }
            drawFrame();
          }, 680);
        });
      };
    }

    // Hydrate MOE radical, non-radical strokes & total strokes
    const strokeBar = document.getElementById("zh-moe-stroke-bar");
    if (strokeBar) {
      const mCh = strokeBar.getAttribute("data-moe-ch") || "";
      const isOut = strokeBar.getAttribute("data-moe-out") === "1";
      fetchMoedictCharInfo(mCh, { needDefs: isOut }).then(res => {
        const barNow = document.getElementById("zh-moe-stroke-bar");
        if (!barNow || barNow.getAttribute("data-moe-ch") !== mCh) return;
        const rEl = barNow.querySelector("[data-moe-r]");
        const nEl = barNow.querySelector("[data-moe-n]");
        const cEl = barNow.querySelector("[data-moe-c]");
        const extraDefs = document.getElementById("zh-moe-extra-defs");

        if (res && res.status === "ok" && res.info) {
          const info = res.info;
          if (rEl) rEl.textContent = info.r ? (info.r + " 部") : "—";
          if (nEl) nEl.textContent = (info.n !== null && info.n !== undefined) ? (info.n + " 畫") : "—";
          if (cEl) cEl.textContent = (info.c !== null && info.c !== undefined) ? (info.c + " 畫") : "—";
          const btnRad = document.getElementById("btn-find-radical");
          if (btnRad && info.r) {
            btnRad.onclick = () => {
              SFX.click();
              const rad = info.r;
              const set = new Set();
              const rsMap = (db && db.rs) || {};
              Object.keys(rsMap).forEach(k => { if (rsMap[k] && rsMap[k][0] === rad) set.add(k); });
              const mc = getMoedictCache();
              Object.keys(mc).forEach(k => { if (mc[k] && mc[k].r === rad) set.add(k); });
              const tbGradeMap = {};
              (db && Array.isArray(db.chars) ? db.chars : []).forEach(c => {
                if (c && c[3] && (tbGradeMap[c[3]] === undefined || c[0] < tbGradeMap[c[3]])) tbGradeMap[c[3]] = c[0];
              });
              const sortedRadChars = Array.from(set).sort((a, b) => {
                const ga = tbGradeMap[a] !== undefined ? tbGradeMap[a] : 99;
                const gb = tbGradeMap[b] !== undefined ? tbGradeMap[b] : 99;
                return ga - gb;
              });
              activeFilterPanel = { kind: "radical", radName: rad, label: `「${rad}部」的同部首生字`, chars: sortedRadChars };
              renderHelper();
            };
          }
          const zyBadge = document.getElementById("zh-char-zy-badge");
          if (zyBadge && zyBadge.textContent.trim() === "—" && info.bops && info.bops.length) {
            zyBadge.textContent = info.bops[0];
            zyBadge.setAttribute("data-find-zy", info.bops[0]);
          }
          if (extraDefs && info.defs && info.defs.length && !barNow.parentElement.textContent.includes("課本相關語詞")) {
            extraDefs.classList.remove("hidden");
            extraDefs.innerHTML = '<div class="text-xs font-black text-[#1A5478]">教育部辭典釋義（兒童安心版）：</div>' +
              info.defs.map((df, i) => '<div class="p-2.5 rounded-xl bg-[#FFFDF9] border border-[#C4E4F5] text-xs font-bold text-stone-700 leading-relaxed">' + (i + 1) + '. ' + escapeHtmlSafe(cleanDictDefForKids(df)) + '</div>').join("");
          }
        } else if (res && res.status === "filtered") {
          if (rEl) rEl.textContent = "—";
          if (nEl) nEl.textContent = "—";
          if (cEl) cEl.textContent = "—";
          if (extraDefs) {
            extraDefs.classList.remove("hidden");
            extraDefs.innerHTML = '<div class="p-3 rounded-2xl bg-[#FFF5F8] border-2 border-[#F0C6D6] text-xs font-black text-[#6E1F3F] text-center leading-relaxed">' + escapeHtmlSafe(KID_SAFE_REFERRAL_MSG) + '</div>';
          }
        } else if (res && res.status === "offline") {
          if (rEl) rEl.textContent = "需連線";
          if (nEl) nEl.textContent = "—";
          if (cEl) cEl.textContent = "—";
          if (extraDefs) {
            extraDefs.classList.remove("hidden");
            if (isOut) {
              extraDefs.innerHTML = '<div class="p-3 rounded-2xl bg-[#F2FAFE] border-2 border-[#B6DDF0] text-xs font-black text-[#1A5478] text-center leading-relaxed">' + escapeHtmlSafe(ZH_OFFLINE_CHAR_MSG) + '</div>';
            } else {
              extraDefs.innerHTML = '<div class="text-[11px] font-bold text-[#1A5478] text-center">目前沒有連上網路，連上網路就能查詢部首與筆畫喔！</div>';
            }
          }
        } else {
          if (rEl) rEl.textContent = "查無資料";
          if (nEl) nEl.textContent = "—";
          if (cEl) cEl.textContent = "—";
          if (extraDefs && isOut) {
            extraDefs.classList.remove("hidden");
            extraDefs.innerHTML = '<div class="p-3 rounded-2xl bg-[#FFFBF0] border border-[#ECD094] text-xs font-black text-[#7A4A0A] text-center">教育部萌典找不到這個字喔，檢查看看有沒有寫錯字吧！</div>';
          }
        }
      });
    }
  };

  if (pickedIdiom && pickedIdiom.onlineTerm) {
    triggerOnlineIdiomFetch(pickedIdiom.onlineTerm);
  } else if (needInitialOnlineWord) {
    triggerOnlineWordFetch(needInitialOnlineWord);
  } else {
    renderHelper();
  }
}

// ====== 🎒 v6.5.6 魔法生字口袋 ＋ 布丁狗一起玩 ＋ 小屋活背景伴讀引擎 ======
const EN_CORE_FALLBACK_POOL = [
  { en: "apple", zh: "蘋果", icon: "🍎" }, { en: "banana", zh: "香蕉", icon: "🍌" },
  { en: "cat", zh: "貓咪", icon: "🐱" }, { en: "dog", zh: "小狗", icon: "🐶" },
  { en: "book", zh: "書本", icon: "📖" }, { en: "pen", zh: "原子筆", icon: "🖊️" },
  { en: "sun", zh: "太陽", icon: "☀️" }, { en: "moon", zh: "月亮", icon: "🌙" },
  { en: "star", zh: "星星", icon: "⭐" }, { en: "cloud", zh: "白雲", icon: "☁️" },
  { en: "rain", zh: "下雨", icon: "🌧️" }, { en: "wind", zh: "微風", icon: "💨" },
  { en: "red", zh: "紅色", icon: "🔴" }, { en: "blue", zh: "藍色", icon: "🔵" },
  { en: "green", zh: "綠色", icon: "🟢" }, { en: "yellow", zh: "黃色", icon: "🟡" },
  { en: "happy", zh: "開心的", icon: "😊" }, { en: "sad", zh: "難過的", icon: "😢" },
  { en: "big", zh: "大的", icon: "🐘" }, { en: "small", zh: "小的", icon: "🐭" },
  { en: "run", zh: "跑步", icon: "🏃" }, { en: "jump", zh: "跳躍", icon: "🦘" },
  { en: "swim", zh: "游泳", icon: "🏊" }, { en: "sing", zh: "唱歌", icon: "🎤" },
  { en: "school", zh: "學校", icon: "🏫" }, { en: "park", zh: "公園", icon: "🌳" },
  { en: "home", zh: "家", icon: "🏠" }, { en: "library", zh: "圖書館", icon: "📚" },
  { en: "teacher", zh: "老師", icon: "👩‍🏫" }, { en: "doctor", zh: "醫生", icon: "👨‍⚕️" },
  { en: "friend", zh: "朋友", icon: "🤝" }, { en: "family", zh: "家人", icon: "👨‍👩‍👧" },
  { en: "water", zh: "水", icon: "💧" }, { en: "milk", zh: "牛奶", icon: "🥛" },
  { en: "cake", zh: "蛋糕", icon: "🍰" }, { en: "bread", zh: "麵包", icon: "🍞" },
  { en: "flower", zh: "花朵", icon: "🌸" }, { en: "tree", zh: "大樹", icon: "🌲" },
  { en: "bird", zh: "小鳥", icon: "🐦" }, { en: "fish", zh: "小魚", icon: "🐟" }
];
function getAllDojoVocabIndex() {
  if (window._allDojoVocabIdxCache && window._allDojoVocabIdxHasZh) return window._allDojoVocabIdxCache;
  const map = new Map();
  const addList = (arr) => {
    if (!Array.isArray(arr)) return;
    arr.forEach(v => {
      if (!v || !v.en) return;
      const k = String(v.en).trim().toLowerCase();
      if (k && !map.has(k)) map.set(k, { en: String(v.en).trim(), zh: String(v.zh || "").trim(), icon: v.icon || "🔤", phonics: v.phonics || "" });
    });
  };
  if (typeof ENGLISH_DOJO_LESSONS === "object" && ENGLISH_DOJO_LESSONS) {
    Object.values(ENGLISH_DOJO_LESSONS).forEach(les => {
      if (!les) return;
      addList(les.vocab);
      addList(les.extraVocab);
    });
  }
  if (Array.isArray(STAGES)) {
    STAGES.forEach(st => {
      if (st && st.lesson) { addList(st.lesson.vocab); addList(st.lesson.extraVocab); }
    });
  }
  if (typeof PHONICS_DICT === "object" && PHONICS_DICT) {
    Object.keys(PHONICS_DICT).forEach(k => {
      const lw = k.toLowerCase();
      if (!map.has(lw)) map.set(lw, { en: lw, zh: "", icon: "🔤", phonics: (PHONICS_DICT[k] && PHONICS_DICT[k][0]) || "" });
    });
  }
  if (Array.isArray(window.SANRIO_EN_VOCAB_1000)) {
    window.SANRIO_EN_VOCAB_1000.forEach(row => {
      if (!Array.isArray(row) || !row[0] || !row[1]) return;
      const k = String(row[0]).trim().toLowerCase();
      if (k && (!map.has(k) || !map.get(k).zh)) {
        map.set(k, { en: String(row[0]).trim(), zh: String(row[1]).trim(), icon: row[4] || "🔤", phonics: "" });
      }
    });
  }
  let zhCnt = 0;
  map.forEach(v => { if (v && v.zh) zhCnt += 1; });
  if (zhCnt < 5) {
    EN_CORE_FALLBACK_POOL.forEach(v => {
      const k = v.en.toLowerCase();
      if (!map.has(k) || !map.get(k).zh) map.set(k, Object.assign({ phonics: "" }, v));
    });
  }
  window._allDojoVocabIdxCache = map;
  window._allDojoVocabIdxHasZh = zhCnt >= 5;
  return map;
}

function findEnglishPocketCandidate(q) {
  if (!q) return null;
  const idx = getAllDojoVocabIndex();
  const opts = Array.isArray(q.opts) ? q.opts : [];
  const ansText = (typeof q.ans === "number" && opts[q.ans] !== undefined) ? String(opts[q.ans]).trim() : "";
  const qStr = String(q.q || "");
  const tryMatch = (raw) => {
    const clean = String(raw || "").trim().replace(/^[A-D][.．、\s]+/, "").replace(/[?!.,'"]+$/g, "").trim();
    if (!clean || clean.length < 2 || clean.length > 26) return null;
    if (!/^[A-Za-z][A-Za-z\s'-]*$/.test(clean)) return null;
    const hit = idx.get(clean.toLowerCase());
    if (hit && hit.zh) return hit;
    return null;
  };
  // 1. Direct answer match against Dojo 576 vocab
  const h1 = tryMatch(ansText);
  if (h1) return h1;
  // 2. Quoted or English phrase inside question stem
  const enChunks = qStr.match(/[A-Za-z][A-Za-z\s'-]{1,24}/g) || [];
  for (const ch of enChunks) {
    const h2 = tryMatch(ch);
    if (h2) return h2;
  }
  // 3. Single words inside question stem (skip tiny grammar words)
  const skipW = new Set(["what","where","when","who","how","does","have","has","this","that","these","those","your","their","there","here","with","from","into","going","will","would","could","should","about","which","they","them","were","been","very","some","many","much","more","most","than","then","only","also","just","like","look","choose","answer","mean","word","english","chinese"]);
  const words = qStr.match(/[A-Za-z]{3,}/g) || [];
  for (const w of words) {
    if (skipW.has(w.toLowerCase())) continue;
    const h3 = tryMatch(w);
    if (h3) return h3;
  }
  return null;
}

function resolveAllStageCinPlaceholders() {
  if (typeof STAGES === "undefined" || !Array.isArray(STAGES)) return;
  const cinOk = !!(typeof state === "object" && state && state.cinnamonUnlocked);
  const rep = (s) => String(s || "")
    .replace(/\{\{CIN_EN\}\}/g, cinOk ? "Cinnamoroll" : "Momo")
    .replace(/\{\{CIN_ZH\}\}/g, cinOk ? "大耳狗" : "雲朵好友");
  STAGES.forEach(st => {
    if (!st || !Array.isArray(st.questions)) return;
    st.questions.forEach(q => {
      if (!q) return;
      if (q._rawQ === undefined && (String(q.q || "").includes("{{CIN_") || String(q.hint || "").includes("{{CIN_") || String(q.explain || "").includes("{{CIN_") || (Array.isArray(q.opts) && q.opts.some(o => String(o).includes("{{CIN_"))))) {
        q._rawQ = q.q; q._rawHint = q.hint; q._rawExplain = q.explain; q._rawOpts = Array.isArray(q.opts) ? [...q.opts] : null;
      }
      if (q._rawQ !== undefined) {
        q.q = rep(q._rawQ);
        if (q._rawHint !== undefined) q.hint = rep(q._rawHint);
        if (q._rawExplain !== undefined) q.explain = rep(q._rawExplain);
        if (Array.isArray(q._rawOpts)) q.opts = q._rawOpts.map(rep);
      }
    });
  });
}

function getPocketVocabObjects() {
  const dj = ensureEnglishDojoState();
  if (!dj.pocketMastery || typeof dj.pocketMastery !== "object") dj.pocketMastery = {};
  const idx = getAllDojoVocabIndex();
  return (dj.pocket || []).map(item => {
    const rawEn = (typeof item === "string") ? item : (item && item.en);
    const key = String(rawEn || "").trim();
    if (!key) return null;
    const found = idx.get(key.toLowerCase());
    const zh = (item && item.zh) || (found && found.zh) || "（自收生字）";
    const icon = (item && item.icon) || (found && found.icon) || "⭐";
    const phonics = (item && item.phonics) || (found && found.phonics) || "";
    return { en: key, zh, icon, phonics };
  }).filter(Boolean);
}

function buildClozeChallenge(wordObj) {
  const w = String(wordObj.en || "").trim();
  if (!w || w.includes(" ") || w.length < 4 || !/^[A-Za-z]+$/.test(w)) return null;
  const lw = w.toLowerCase();
  // Pick a 2-letter vowel/digraph chunk if possible, else middle 1-2 letters
  const patterns = ["ch","sh","th","ph","wh","ee","ea","oo","ai","ay","oa","ou","ow","ar","er","ir","or","ur","ck","ng","ing"];
  let pos = -1, len = 2;
  for (const p of patterns) {
    const i = lw.indexOf(p);
    if (i >= 0 && i + p.length <= lw.length) { pos = i; len = p.length; break; }
  }
  if (pos < 0) {
    pos = Math.max(1, Math.floor((lw.length - 1) / 2));
    len = lw.length >= 6 ? 2 : 1;
  }
  const targetChunk = lw.slice(pos, pos + len);
  const masked = w.slice(0, pos) + "_".repeat(len) + w.slice(pos + len);
  const pool2 = ["ch","sh","th","ee","ea","oo","ai","oa","ar","er","or","ck","al","en","et","el","an","in","un","it","at"];
  const pool1 = ["a","e","i","o","u","c","k","t","p","b","d","m","n","r","s","l"];
  const pool = len >= 2 ? pool2 : pool1;
  const dists = pool.filter(x => x !== targetChunk && x.length === len).sort(() => Math.random() - 0.5).slice(0, 2);
  const opts = [targetChunk, ...dists].sort(() => Math.random() - 0.5);
  return { masked, targetChunk, opts };
}

function pickCompanionQuizRoster() {
  const skinNow = (state && state.activeSkin) || "default";
  const purinBody = (typeof getHeroSkinImg === "function") ? getHeroSkinImg("purin", skinNow) : ASSETS.purin;
  const pochaBody = (typeof getHeroSkinImg === "function") ? getHeroSkinImg("pochacco", skinNow) : ASSETS.pochacco;
  const cinnaBody = (typeof getHeroSkinImg === "function") ? getHeroSkinImg("cinnamon", skinNow) : ASSETS.cinnamon;
  const dogs = [
    { id: "purin", name: "布丁狗", emoji: "🍮", img: ASSETS.avatarPurin, bodyImg: purinBody, ring: "border-amber-400", bg: "bg-amber-50" },
    { id: "pochacco", name: "帕恰狗", emoji: "🐾", img: ASSETS.avatarPochacco, bodyImg: pochaBody, ring: "border-emerald-400", bg: "bg-emerald-50" }
  ];
  if (state && state.cinnamonUnlocked) {
    dogs.push({ id: "cinnamon", name: "大耳狗", emoji: "☁️", img: ASSETS.avatarCinnamon, bodyImg: cinnaBody, ring: "border-sky-400", bg: "bg-sky-50" });
  }
  const pets = [];
  const ownedMiniObj = (state && state.ownedMiniPets && typeof state.ownedMiniPets === "object") ? state.ownedMiniPets : {};
  if (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) {
    MINI_PETS.forEach(p => {
      if (ownedMiniObj[p.id] && p.img) {
        const dName = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(p) : p.name;
        pets.push({
          id: "pet_" + p.id, petId: p.id, name: dName, emoji: "✨", img: p.img, bodyImg: p.img, ring: "border-pink-400", bg: "bg-pink-50", isPet: true,
          handover: `✨ ${dName}舉手：「換我當小老師陪你玩！」`
        });
      }
    });
  }
  return { dogs, pets };
}

function getPocketMiniSyllables(word, rawPhonics) {
  const rawEn = String(word || "").trim();
  if (!rawEn) return "";
  if (rawEn.includes(" ")) return "🎵 " + rawEn.split(/\s+/).join(" · ");
  const cleanW = rawEn.toLowerCase().replace(/[^a-z]/g, "");
  if (cleanW.length <= 4) return "";
  if (typeof PHONICS_DICT === "object" && PHONICS_DICT[cleanW.toUpperCase()]) {
    const p = String(PHONICS_DICT[cleanW.toUpperCase()][0] || "").split("-").filter(Boolean);
    if (p.length >= 2 && p.every(x => /[aeiouy]/i.test(x)) && p.join("").toLowerCase() === cleanW) return "👏 " + p.join(" · ");
  }
  const chunks = cleanW.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy](?=[^aeiouy]))?/gi);
  if (!chunks || chunks.length < 2) return "";
  const cLen = chunks.join("").length;
  if (cLen < cleanW.length) chunks[chunks.length - 1] += cleanW.slice(cLen);
  const merged = [];
  chunks.forEach(c => {
    if (merged.length > 0 && !/[aeiouy]/i.test(c)) merged[merged.length - 1] += c;
    else merged.push(c);
  });
  if (merged.length >= 2 && /^[^aeiouy]?e$/i.test(merged[merged.length - 1]) && !/le$/i.test(cleanW)) {
    const last = merged.pop();
    merged[merged.length - 1] += last;
  }
  if (merged.length >= 2 && merged.join("").toLowerCase() === cleanW) return "👏 " + merged.join(" · ");
  return "";
}

function showCottageHandoverToast(msg) {
  const el = document.getElementById("cottage-handover-toast");
  if (!el) return;
  if (window._cottageHandoverFadeTimer) { clearTimeout(window._cottageHandoverFadeTimer); window._cottageHandoverFadeTimer = null; }
  if (window._cottageHandoverHideTimer) { clearTimeout(window._cottageHandoverHideTimer); window._cottageHandoverHideTimer = null; }
  if (!msg) { el.classList.add("hidden"); el.style.opacity = "0"; return; }
  el.textContent = msg;
  el.classList.remove("hidden");
  el.style.opacity = "0";
  requestAnimationFrame(() => { el.style.opacity = "1"; });
  window._cottageHandoverFadeTimer = setTimeout(() => {
    el.style.opacity = "0";
    window._cottageHandoverHideTimer = setTimeout(() => { el.classList.add("hidden"); }, 720);
  }, 4500);
}

function syncCottageHoppingPartner(partnerObj) {
  document.querySelectorAll("#cottage-stage [data-hero-id], #cottage-stage [data-minipet-id]").forEach(el => {
    el.style.opacity = "";
    el.style.visibility = "";
  });
  if (!partnerObj) return;
  if (partnerObj.isPet && partnerObj.petId) {
    const mp = document.querySelector(`#cottage-stage [data-minipet-id="${partnerObj.petId}"]`);
    if (mp) mp.style.opacity = "0";
  } else if (partnerObj.id) {
    const hd = document.querySelector(`#cottage-stage [data-hero-id="${partnerObj.id}"]`);
    if (hd) hd.style.opacity = "0";
  }
}

function openPurinPlayQuizModal(opts = {}) {
  const words = Array.isArray(opts.words) ? opts.words.filter(v => v && v.en) : [];
  if (!words.length) return;
  const gradeNum = Number(opts.grade || ((typeof getGradeMeta === "function" && getGradeMeta(CLOUD_GRADE).num) || 4));
  const isPocket = opts.mode === "pocket";
  const inCottage = !!opts.inCottage;
  const dj = ensureEnglishDojoState();
  if (!dj.pocketMastery || typeof dj.pocketMastery !== "object") dj.pocketMastery = {};

  const roster = pickCompanionQuizRoster();
  let curPartner = inCottage
    ? roster.dogs[Math.floor(Math.random() * roster.dogs.length)]
    : roster.dogs[0]; // Purin in Dojo
  let solvedCount = 0;
  let streakCount = 0;
  let sinceSwap = 0;
  let handoverMsg = "";
  let lastWordEn = "";
  let livePool = [...words];
  let _pqSwapTimer = null;
  let _pqSlowTimer = null;
  const _clearPqTimers = () => {
    if (_pqSwapTimer) { clearTimeout(_pqSwapTimer); _pqSwapTimer = null; }
    if (_pqSlowTimer) { clearTimeout(_pqSlowTimer); _pqSlowTimer = null; }
  };

  const mountQuizInto = (container, closeFn) => {
    const renderQuestion = () => {
      _clearPqTimers();
      if (!livePool.length) {
        container.innerHTML = `
          <div class="p-5 rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-4 border-amber-300 shadow-xl text-center space-y-3">
            <img src="${ASSETS.badgePerfect}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />
            <div class="text-lg font-black text-amber-900">英語小口袋全清空！</div>
            <div class="text-sm font-bold text-stone-600">太神啦！你把口袋裡的難字全部收服畢業囉！</div>
            <button id="btn-pq-empty-close" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-[#D6F3E6] text-[#16543E] text-base font-black shadow border border-[#79C7A6]">✨ 開心收工</button>
          </div>`;
        const ec = container.querySelector("#btn-pq-empty-close");
        if (ec) ec.onclick = closeFn;
        return;
      }

      // Interlace supplement if pocket has <3 words so it never repeats back-to-back
      const globalZhPool = Array.from(getAllDojoVocabIndex().values()).filter(x => x && x.en && x.zh);
      let target = null;
      let isBonusQ = false;
      const unmasteredPocket = livePool.filter(x => (dj.pocketMastery[x.en] || 0) < 3);
      const pickFromPocket = livePool.length > 0 && (
        livePool.length >= 3 ||
        (solvedCount % 2 === 0 && livePool.some(x => x.en !== lastWordEn))
      );
      if (pickFromPocket) {
        const baseCands = unmasteredPocket.length ? unmasteredPocket : livePool;
        const cands = baseCands.length > 1 ? baseCands.filter(x => x.en !== lastWordEn) : baseCands;
        target = cands[Math.floor(Math.random() * cands.length)] || baseCands[0];
      } else {
        isBonusQ = true;
        const bonusPool = (globalZhPool.length ? globalZhPool : EN_CORE_FALLBACK_POOL).filter(x => x.en !== lastWordEn && !livePool.some(p => p.en === x.en));
        target = bonusPool[Math.floor(Math.random() * bonusPool.length)] || EN_CORE_FALLBACK_POOL[0];
      }
      lastWordEn = target.en;

      // Build 2 guaranteed unique distractors (unique en AND unique zh)
      const usedEn = new Set([target.en.toLowerCase()]);
      const usedZh = new Set([String(target.zh || "").trim()]);
      const others = [];
      const tryPushDist = (arr) => {
        for (const x of [...arr].sort(() => Math.random() - 0.5)) {
          if (others.length >= 2) break;
          if (!x || !x.en || !x.zh) continue;
          const ek = x.en.toLowerCase();
          const zk = String(x.zh).trim();
          if (!usedEn.has(ek) && !usedZh.has(zk)) {
            usedEn.add(ek); usedZh.add(zk); others.push(x);
          }
        }
      };
      tryPushDist(livePool);
      if (others.length < 2) tryPushDist(globalZhPool);
      if (others.length < 2) tryPushDist(EN_CORE_FALLBACK_POOL);

      // Choose question type by grade
      const types = ["listen_zh"];
      if (gradeNum >= 2 && target.zh && target.zh !== "（自收生字）") types.push("zh_to_en");
      const cloze = (gradeNum >= 3) ? buildClozeChallenge(target) : null;
      if (cloze) types.push("cloze");
      const qType = types[Math.floor(Math.random() * types.length)];

      let promptHtml = "";
      let optsHtml = "";
      if (qType === "listen_zh") {
        const qOpts = [target, ...others].sort(() => Math.random() - 0.5);
        promptHtml = `<div class="text-sm font-bold text-stone-700">點下方喇叭聽${curPartner.name}唸，是什麼意思？</div>`;
        optsHtml = qOpts.map(o => `<button type="button" data-ok="${o.en === target.en ? "1" : "0"}" class="btn-play-opt sanrio-btn py-3 px-4 rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-300 text-base font-black text-stone-800 shadow-xs">${escapeHtmlSafe(o.zh || o.en)}</button>`).join("");
      } else if (qType === "zh_to_en") {
        const qOpts = [target, ...others].sort(() => Math.random() - 0.5);
        promptHtml = `
          <div class="text-sm font-bold text-stone-700">幫${curPartner.name}找出這張英文小卡片吧！</div>
          <div class="inline-block px-4 py-1.5 rounded-2xl bg-amber-100 border-2 border-amber-300 text-lg font-black text-amber-950">${target.icon || "✨"} ${escapeHtmlSafe(target.zh)}</div>`;
        optsHtml = qOpts.map(o => `<button type="button" data-ok="${o.en === target.en ? "1" : "0"}" class="btn-play-opt sanrio-btn py-3 px-4 rounded-2xl bg-white hover:bg-sky-50 border-2 border-sky-300 text-base font-black text-sky-950 shadow-xs">${escapeHtmlSafe(o.en)}</button>`).join("");
      } else {
        promptHtml = `
          <div class="text-sm font-bold text-stone-700">哎呀！幫${curPartner.name}把缺的拼圖拼回去！</div>
          <div class="space-y-1">
            <div class="text-xs font-black text-stone-500">${target.icon || "🔤"} ${escapeHtmlSafe(target.zh)}</div>
            <div class="inline-block px-4 py-1 rounded-2xl bg-violet-100 border-2 border-violet-300 text-xl font-black tracking-widest text-violet-950">${escapeHtmlSafe(cloze.masked)}</div>
          </div>`;
        optsHtml = `<div class="grid grid-cols-3 gap-2">${cloze.opts.map(ch => `<button type="button" data-ok="${ch === cloze.targetChunk ? "1" : "0"}" class="btn-play-opt sanrio-btn py-3 px-2 rounded-2xl bg-white hover:bg-violet-50 border-2 border-violet-300 text-lg font-black text-violet-950 shadow-xs">${escapeHtmlSafe(ch)}</button>`).join("")}</div>`;
      }

      const curStars = isPocket ? Math.min(3, dj.pocketMastery[target.en] || 0) : 0;
      const masteryPill = isBonusQ ? `<span class="px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-[11px] font-black text-sky-900">✨ 小夥伴加碼題</span>` : (isPocket ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[11px] font-black text-amber-900">★ 口袋收服中 ${"⭐".repeat(curStars)}${"☆".repeat(3 - curStars)}</span>` : "");

      if (inCottage) {
        syncCottageHoppingPartner(curPartner);
        showCottageHandoverToast(handoverMsg);
      }
      const popCls = handoverMsg ? "anim-partner-pop" : "";
      const partnerVisualHtml = inCottage
        ? `<div id="play-partner-stage" class="w-16 h-16 rounded-2xl ${curPartner.bg || "bg-amber-50"} border-2 ${curPartner.ring} p-1 shadow-sm flex items-center justify-center shrink-0 ${popCls}"><img decoding="sync" src="${curPartner.bodyImg || curPartner.img}" alt="${escapeHtmlSafe(curPartner.name)}" class="w-full h-full object-contain sprite-cutout" /></div>`
        : `<div id="play-partner-stage" class="w-12 h-12 rounded-full bg-white border-2 ${curPartner.ring} overflow-hidden shadow-sm shrink-0 ${popCls}"><img decoding="sync" src="${curPartner.img}" alt="${escapeHtmlSafe(curPartner.name)}" class="w-full h-full object-cover" /></div>`;
      const cardShellCls = inCottage
        ? "min-h-[62dvh] flex flex-col justify-between rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-4 border-amber-300 shadow-xl p-3.5 text-center"
        : "rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-4 border-amber-300 shadow-xl p-4 space-y-3 text-center";
      const actionBtnsHtml = inCottage
        ? `<div id="play-q-actions" class="hidden pt-2">
            <button id="btn-play-next" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-amber-400 text-[#7A1F42] text-base font-black shadow-md border border-[#E49BB2]">🎲 再玩一題！</button>
          </div>`
        : `<div id="play-q-actions" class="hidden grid grid-cols-2 gap-2 pt-2">
            <button id="btn-play-next" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-amber-400 text-[#7A1F42] text-sm font-black shadow border border-[#E49BB2]">🎲 再玩一題！</button>
            <button id="btn-play-done" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-stone-100 hover:bg-stone-200 border-2 border-stone-300 text-stone-700 text-sm font-black">${isPocket ? "🎒 先收起口袋" : "🐾 玩夠囉，先休息"}</button>
          </div>`;

      container.innerHTML = `
        <div class="${cardShellCls}">
          <div class="space-y-2.5">
            <div class="flex items-center justify-between gap-2 pb-2 border-b-2 border-dashed border-amber-200">
              <div class="flex items-center gap-2.5 min-w-0">
                ${partnerVisualHtml}
                <div class="text-left min-w-0">
                  <div class="text-base font-black text-amber-900 truncate">${curPartner.emoji || "🍮"} 跟${escapeHtmlSafe(curPartner.name)}一起玩！</div>
                  <div class="flex items-center gap-1.5 flex-wrap mt-0.5">
                    <span class="text-xs font-bold text-stone-500">已玩 ${solvedCount} 題</span>
                    ${masteryPill}
                  </div>
                </div>
              </div>
              <button id="btn-play-exit-top" type="button" class="px-3 py-1.5 rounded-full bg-white hover:bg-amber-50 border-2 border-amber-300 text-xs font-black text-amber-900 shrink-0 shadow-2xs">${inCottage ? "🏡 回小屋" : "🐾 休息"}</button>
            </div>
            <div class="space-y-1.5">${promptHtml}</div>
            <div class="flex items-center justify-center gap-2">
              <button id="btn-play-say" type="button" class="sanrio-btn px-3.5 py-1.5 rounded-full bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-900 text-xs font-black">🔊 聽發音</button>
              <button id="btn-play-slow" type="button" class="sanrio-btn px-3.5 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-900 text-xs font-black">🐢 慢速聽</button>
            </div>
            <div class="grid grid-cols-1 gap-2">${optsHtml}</div>
            <div id="play-q-fb" class="text-sm font-black text-amber-900 min-h-[20px]"></div>
            <div id="play-q-grad" class="hidden p-2 rounded-2xl bg-emerald-50 border-2 border-emerald-300 space-y-1.5">
              <div class="text-xs font-black text-emerald-900">🏆 集滿 ⭐⭐⭐ 收服成功！要讓「${escapeHtmlSafe(target.en)}」光榮畢業移出口袋嗎？</div>
              <div class="grid grid-cols-2 gap-1.5">
                <button id="btn-play-grad-yes" type="button" class="sanrio-btn py-1.5 rounded-xl bg-[#D6F3E6] text-[#16543E] text-xs font-black border border-[#79C7A6]">🎓 畢業移出！</button>
                <button id="btn-play-grad-keep" type="button" class="sanrio-btn py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-xs font-black">留在口袋</button>
              </div>
            </div>
          </div>
          ${actionBtnsHtml}
        </div>`;

      container.querySelector("#btn-play-exit-top").onclick = closeFn;
      container.querySelector("#btn-play-say").onclick = () => { if (typeof speakText === "function") speakText(target.en, "en-US", 0.88); };
      container.querySelector("#btn-play-slow").onclick = () => {
        if (typeof speakSlow === "function") speakSlow(target.en);
        else if (typeof speakText === "function") speakText(target.en, "en-US", 0.48);
      };

      let solved = false;
      const pIcon = curPartner.emoji || "✨";
      const cheers = [
        `${pIcon} 哇！你跟${curPartner.name}超有默契！`,
        `${pIcon} 好耶！${curPartner.name}開心得轉圈圈啦！`,
        `${pIcon} 太厲害了！${curPartner.name}給你超級擊掌！`
      ];
      container.querySelectorAll(".btn-play-opt").forEach(btn => btn.onclick = () => {
        if (solved) return;
        const fb = container.querySelector("#play-q-fb");
        if (btn.getAttribute("data-ok") === "1") {
          solved = true;
          solvedCount += 1;
          streakCount += 1;
          sinceSwap += 1;
          SFX.win();
          const psEl = container.querySelector("#play-partner-stage");
          if (psEl) { psEl.classList.add("animate-bounce"); setTimeout(() => { if (document.body.contains(psEl)) psEl.classList.remove("animate-bounce"); }, 950); }
          if (typeof confetti === "function") confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
          btn.classList.add("bg-emerald-100", "border-emerald-500", "text-emerald-900");
          let fbHeadline = cheers[Math.floor(Math.random() * cheers.length)];
          if (qType === "zh_to_en" && typeof speakText === "function") speakText(target.en, "en-US", 0.88);

          // Pocket mastery +1 star (only prompt graduation ONCE when reaching 3 stars for the first time!)
          if (isPocket && !isBonusQ) {
            const prevSt = dj.pocketMastery[target.en] || 0;
            const newSt = Math.min(3, prevSt + 1);
            dj.pocketMastery[target.en] = newSt;
            if (inCottage && prevSt < 3 && newSt === 3) {
              state.bondExp = (state.bondExp || 0) + 1;
            }
            saveState();
            if (prevSt < 3 && newSt === 3) {
              const gradBox = container.querySelector("#play-q-grad");
              if (gradBox) gradBox.classList.remove("hidden");
              const gYes = container.querySelector("#btn-play-grad-yes");
              const gKeep = container.querySelector("#btn-play-grad-keep");
              if (gYes) gYes.onclick = () => {
                SFX.win();
                dj.pocket = (dj.pocket || []).filter(x => x && x.en !== target.en);
                delete dj.pocketMastery[target.en];
                livePool = livePool.filter(x => x.en !== target.en);
                saveState();
                if (typeof updateMagicChestBadge === "function") updateMagicChestBadge();
                if (gradBox) gradBox.innerHTML = `<div class="text-xs font-black text-emerald-700">🎓 「${escapeHtmlSafe(target.en)}」已光榮畢業！${inCottage ? "（星光友誼 +1 💗）" : ""}</div>`;
                if (livePool.length === 0 && typeof confetti === "function") {
                  confetti({ particleCount: 90, spread: 85, origin: { y: 0.5 } });
                }
              };
              if (gKeep) gKeep.onclick = () => { if (gradBox) gradBox.classList.add("hidden"); };
            }
          }

          // Easter Egg 1: Cottage Companion 5-streak celebration (max 2/day bond bonus)
          if (inCottage && streakCount > 0 && streakCount % 5 === 0) {
            const todayK = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
            if (!dj.cottageBonusDate || dj.cottageBonusDate !== todayK) { dj.cottageBonusDate = todayK; dj.cottageBonusCnt = 0; }
            let eggNote = "✨ 哇！連對 5 題！小屋小夥伴幫你開慶功派對！";
            if ((dj.cottageBonusCnt || 0) < 2) {
              dj.cottageBonusCnt = (dj.cottageBonusCnt || 0) + 1;
              state.bondExp = (state.bondExp || 0) + 1;
              saveState();
              eggNote = "✨ 連對 5 題慶功派對！小夥伴歡呼送你 +1 星光友誼💗！";
            }
            fbHeadline = eggNote;
            if (typeof confetti === "function") confetti({ particleCount: 75, spread: 80, origin: { y: 0.35 } });
            ["cottage-pet-lead", "cottage-pet-partner", "cottage-pet-third"].forEach(pid => {
              const pEl = document.getElementById(pid);
              if (pEl && typeof spawnFloatingCottageFx === "function") spawnFloatingCottageFx(pEl, "heartPink");
            });
          }

          if (fb) {
            fb.innerHTML = `<div>${escapeHtmlSafe(fbHeadline)}</div><div class="mt-1"><span class="inline-block px-3 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-xs font-black text-amber-900">${escapeHtmlSafe(target.en)} ＝ ${escapeHtmlSafe(target.zh)}</span></div>`;
          }
          const acts = container.querySelector("#play-q-actions");
          if (acts) acts.classList.remove("hidden");
          const doneBtnEl = container.querySelector("#btn-play-done"); if (doneBtnEl) doneBtnEl.onclick = closeFn;
          const nextBtnEl = container.querySelector("#btn-play-next");
          let nextClicked = false;
          nextBtnEl.onclick = () => {
            if (nextClicked) return;
            nextClicked = true;
            SFX.click();
            handoverMsg = "";
            // Golden Companion Swap Rhythm: min 2 full Qs with current partner; after Q3=35%, Q4=65%, Q5+=100%
            let willSwap = false;
            if (inCottage && sinceSwap >= 3) {
              const swapChance = sinceSwap >= 5 ? 1.0 : (sinceSwap === 4 ? 0.65 : 0.35);
              if (Math.random() < swapChance) {
                const usePet = roster.pets.length > 0 && Math.random() < 0.28;
                const pool = usePet ? roster.pets : roster.dogs.filter(d => d.id !== curPartner.id);
                if (pool.length) {
                  const prev = curPartner;
                  curPartner = pool[Math.floor(Math.random() * pool.length)];
                  sinceSwap = 0;
                  willSwap = true;
                  if (curPartner.isPet) {
                    handoverMsg = curPartner.handover;
                  } else if (prev.id === "purin" && curPartner.id === "pochacco") {
                    handoverMsg = "🍮 布丁狗吃布丁去啦～🐾 帕恰狗來接班！";
                  } else if (prev.id === "pochacco" && curPartner.id === "purin") {
                    handoverMsg = "🐾 帕恰狗去跑步囉！🍮 布丁狗滾下來陪玩～";
                  } else if (curPartner.id === "cinnamon") {
                    handoverMsg = "☁️ 大耳狗飛下來囉：「換我聽你唸英文！」";
                  } else {
                    handoverMsg = `✨ ${prev.name}休息一下，換${curPartner.name}下來陪你玩！`;
                  }
                }
              }
            }
            if (willSwap) {
              // Beat 1 (0..440ms): outgoing partner hops away smoothly + room cross-fade + bottom toast appears
              const psNow = container.querySelector("#play-partner-stage");
              if (psNow) psNow.classList.add("anim-partner-exit");
              nextBtnEl.disabled = true;
              nextBtnEl.textContent = "✨ 小夥伴換班中…";
              syncCottageHoppingPartner(curPartner);
              showCottageHandoverToast(handoverMsg);
              if (_pqSwapTimer) clearTimeout(_pqSwapTimer);
              _pqSwapTimer = setTimeout(() => {
                _pqSwapTimer = null;
                if (!document.body.contains(container)) return;
                if (inCottage && !window._cottageCompanionQuizActive) return;
                renderQuestion();
              }, 440);
            } else {
              renderQuestion();
            }
          };
        } else {
          streakCount = 0;
          if (typeof SFX.petBoop === "function") SFX.petBoop();
          btn.classList.add("bg-rose-50", "border-rose-300", "text-rose-400", "opacity-75");
          if (fb) fb.textContent = `💡 差一點！${curPartner.name}再唸慢一點給你聽喔～`;
          if (_pqSlowTimer) clearTimeout(_pqSlowTimer);
          _pqSlowTimer = setTimeout(() => {
            _pqSlowTimer = null;
            if (!document.body.contains(container)) return;
            if (inCottage && !window._cottageCompanionQuizActive) return;
            if (typeof speakSlow === "function") speakSlow(target.en);
            else if (typeof speakText === "function") speakText(target.en, "en-US", 0.48);
          }, 250);
        }
      });
    };
    renderQuestion();
  };

  if (inCottage) {
    const stageEl = document.getElementById("cottage-stage");
    const lowerWrap = document.getElementById("cottage-lower-wrap");
    const hostEl = document.getElementById("cottage-companion-quiz-host");
    const modalHdr = document.getElementById("modal-card-header");
    const modalBodyEl = document.getElementById("modal-body");
    const roomTabs = document.getElementById("cottage-room-tabs-wrap");
    const homeHub = document.getElementById("home-hub-switcher-bar");
    if (stageEl && lowerWrap && hostEl) {
      window._cottageCompanionQuizActive = true;
      const bub = document.getElementById("cottage-pet-bubble");
      if (bub) bub.classList.add("hidden");
      showCottageHandoverToast("");
      if (modalHdr) modalHdr.classList.add("hidden");
      if (roomTabs) roomTabs.classList.add("hidden");
      if (homeHub) homeHub.classList.add("hidden");
      if (modalBodyEl) { modalBodyEl.dataset.prevPad = modalBodyEl.style.padding || ""; modalBodyEl.style.padding = "6px 8px 10px 8px"; }
      ["btn-cottage-chalkboard", "btn-cottage-weather", "btn-cottage-polaroid", "btn-cottage-pocket"].forEach(id => {
        const b = document.getElementById(id); if (b) b.classList.add("hidden");
      });
      stageEl.dataset.prevHeight = stageEl.style.height || "";
      stageEl.style.height = "clamp(165px, 27dvh, 215px)";
      stageEl.classList.add("pointer-events-none");
      lowerWrap.classList.add("hidden");
      hostEl.classList.remove("hidden");
      const exitCottageQuiz = () => {
        _clearPqTimers();
        if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
        window._cottageCompanionQuizActive = false;
        syncCottageHoppingPartner(null);
        showCottageHandoverToast("");
        stageEl.style.height = stageEl.dataset.prevHeight || "";
        stageEl.classList.remove("pointer-events-none");
        if (modalHdr) modalHdr.classList.remove("hidden");
        if (roomTabs) roomTabs.classList.remove("hidden");
        if (homeHub) homeHub.classList.remove("hidden");
        if (modalBodyEl) modalBodyEl.style.padding = modalBodyEl.dataset.prevPad || "";
        ["btn-cottage-chalkboard", "btn-cottage-weather", "btn-cottage-polaroid", "btn-cottage-pocket"].forEach(id => {
          const b = document.getElementById(id); if (b) b.classList.remove("hidden");
        });
        hostEl.classList.add("hidden");
        hostEl.innerHTML = "";
        lowerWrap.classList.remove("hidden");
        if (typeof updateMagicChestBadge === "function") updateMagicChestBadge();
      };
      mountQuizInto(hostEl, exitCottageQuiz);
      return;
    }
  }

  // Standard enlarged popup modal (Dojo / Special Challenge) with soft 35% anti-cheat dim
  const oldOv = document.getElementById("dojo-play-quiz-overlay");
  if (oldOv) oldOv.remove();
  const ov = document.createElement("div");
  ov.id = "dojo-play-quiz-overlay";
  ov.className = "fixed inset-0 bg-black/35 flex items-center justify-center p-3 overscroll-none";
  ov.style.zIndex = "9999";
  ov.style.touchAction = "none";
  const box = document.createElement("div");
  box.className = "w-[94vw] max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain";
  box.style.touchAction = "pan-y";
  ov.appendChild(box);
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  const closeOv = () => {
    _clearPqTimers();
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (typeof opts.onClose === "function") opts.onClose();
  };
  mountQuizInto(box, closeOv);
}

// ====== 🍮 v6.6.10 國語小夥伴沉浸陪玩舞台（比照英語小屋活背景＋輕鬆自由節奏＋三層自動補足＋即時畢業） ======
async function openZhCompanionPlayModal(opts = {}) {
  const fromCottage = !!opts.fromCottage;
  const inCottage = fromCottage && !!document.getElementById("cottage-stage") && !!document.getElementById("cottage-companion-quiz-host");
  const onBackToChest = typeof opts.onBackToChest === "function" ? opts.onBackToChest : null;
  let db = window.SANRIO_ZH_HELPER || null;
  if (!db && typeof loadZhHelperBank === "function") {
    try { db = await loadZhHelperBank(); } catch (e) { db = null; }
  }
  const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
  const allIdioms = (db && Array.isArray(db.idioms)) ? db.idioms : [];
  const allChars = (db && Array.isArray(db.chars)) ? db.chars : [];
  const polyKeys = (db && db.poly) ? Object.keys(db.poly) : [];
  const curGradeNum = (typeof getGradeMeta === "function" && getGradeMeta(CLOUD_GRADE).num) || 4;
  const gradeChars = allChars.filter(c => c[0] === curGradeNum);
  const roster = pickCompanionQuizRoster();
  let curPartner = inCottage
    ? roster.dogs[Math.floor(Math.random() * roster.dogs.length)]
    : roster.dogs[0];
  let solvedCount = 0;
  let streakCount = 0;
  let sinceSwap = 0;
  let handoverMsg = "";
  let lastKey = "";

  const resolveCin = (s) => {
    const cinOk = !!(typeof state === "object" && state && state.cinnamonUnlocked);
    return String(s || "").replace(/\{\{CIN_ZH\}\}/g, cinOk ? "大耳狗" : "雲朵好友");
  };

  const makeSmartZyDistractors = (targetZy, extraRealZys = []) => {
    const base = String(targetZy || "").replace(/[ˊˇˋ˙]/g, "");
    const tones = ["", "ˊ", "ˇ", "ˋ"];
    const sameBase = base ? tones.map(t => base + t).filter(z => z && z !== targetZy) : [];
    const pool = [];
    extraRealZys.forEach(z => { if (z && z !== targetZy && !pool.includes(z)) pool.push(z); });
    shuffle(sameBase).forEach(z => { if (!pool.includes(z)) pool.push(z); });
    const fallbackZys = ["ㄅㄚ", "ㄇㄚ", "ㄉㄜ", "ㄌㄜ", "ㄕˋ", "ㄓㄨㄥ", "ㄏㄠˇ", "ㄒㄧㄣ"];
    for (const fz of shuffle(fallbackZys)) {
      if (pool.length >= 3) break;
      if (fz !== targetZy && !pool.includes(fz)) pool.push(fz);
    }
    return pool.slice(0, 3);
  };

  const buildQuestionFromPocketItem = (item) => {
    if (!item || !item.key) return null;
    if (item.type === "char") {
      const plist = db ? getNormalizedPolyList(db, item.key) : [];
      if (plist.length >= 2) {
        const target = plist[Math.floor(Math.random() * plist.length)];
        const firstWord = String(target.ex || "").split(/[、,，\s]/)[0] || item.key;
        const wrong = makeSmartZyDistractors(target.zy, plist.filter(x => x.zy !== target.zy).map(x => x.zy));
        return {
          tag: "⚡ 多音字挑戰",
          prompt: `「${firstWord}」裡面的「${item.key}」要怎麼唸？`,
          afterSpeak: `${firstWord}，裡面的${item.key}唸作${target.zy}`,
          isGrid2x2: true,
          options: shuffle([target.zy, ...wrong].slice(0, 4)),
          answer: target.zy,
          hint: `想想看「${firstWord}」平常怎麼唸喔！`,
          explain: plist.map(p => `${p.zy}（${p.ex}）`).join(" ／ "),
          pocketType: "char",
          pocketKey: item.key,
          isBonus: false
        };
      }
      const chEntry = allChars.find(c => c[3] === item.key);
      const zy = item.zy || (chEntry && chEntry[4]) || "";
      const exWord = (item.sub && item.sub.includes(item.key) && item.sub.length <= 6) ? item.sub : ((chEntry && chEntry[5]) || "");
      const useCloze = exWord && exWord.includes(item.key) && exWord.length >= 2 && (Math.random() < 0.5 || !zy);
      if (useCloze) {
        const blanked = exWord.replace(item.key, "＿＿");
        const simGrp = (db && Array.isArray(db.similar) ? db.similar.find(g => g.some(x => x[0] === item.key)) : null) || [];
        const simChars = simGrp.map(x => x[0]).filter(c => c !== item.key);
        const randChars = shuffle(allChars.map(c => c[3]).filter(c => c !== item.key && !simChars.includes(c)));
        const wrong = [...simChars, ...randChars].slice(0, 3);
        return {
          tag: "✏️ 生字例詞填空",
          prompt: `「${blanked}」裡面應該填入哪一個國字？`,
          afterSpeak: exWord,
          isGrid2x2: true,
          options: shuffle([item.key, ...wrong]),
          answer: item.key,
          hint: zy ? `這個字的注音是「${zy}」喔！` : `唸唸看詞語「${blanked}」想想看！`,
          explain: `${exWord}（${item.key}：${zy || "常用生字"}）`,
          pocketType: "char",
          pocketKey: item.key,
          isBonus: false
        };
      } else if (zy) {
        const wrong = makeSmartZyDistractors(zy, []);
        return {
          tag: "🔤 生字讀音挑戰",
          prompt: `請問國字「${item.key}」的正確注音是哪一個？`,
          afterSpeak: exWord || item.key,
          isGrid2x2: true,
          options: shuffle([zy, ...wrong].slice(0, 4)),
          answer: zy,
          hint: exWord ? `提示例詞：「${exWord}」` : `仔細分辨聲調喔！`,
          explain: `${item.key}（${zy}）${exWord ? "・例詞：" + exWord : ""}`,
          pocketType: "char",
          pocketKey: item.key,
          isBonus: false
        };
      }
      return null;
    } else {
      const cleanDef = getFirstCleanSentence(item.sub || "");
      if (!cleanDef || allIdioms.length < 3) return null;
      const is4 = item.key.length === 4;
      const pool = is4
        ? allIdioms.map(x => x[0]).filter(k => k !== item.key)
        : [...(db && db.commonWords ? db.commonWords.map(x => x[0]) : []), ...allIdioms.map(x => x[0])].filter(k => k !== item.key);
      const dists = shuffle(pool).slice(0, 2);
      return {
        tag: item.type === "idiom" ? "📜 成語挑戰" : "✨ 詞語挑戰",
        prompt: `哪一個詞語的意思是：「${cleanDef}」？`,
        afterSpeak: `${item.key}。意思是：${cleanDef}`,
        isGrid2x2: false,
        options: shuffle([item.key, ...dists]),
        answer: item.key,
        hint: `仔細讀一次白話意思，找最貼切的詞語！`,
        explain: `${item.key}${item.zy ? "（" + item.zy + "）" : ""}：${cleanDef}`,
        pocketType: item.type,
        pocketKey: item.key,
        isBonus: false
      };
    }
  };

  const buildBonusQuestion = () => {
    const roll = Math.random();
    if (roll < 0.4 && polyKeys.length) {
      const ch = shuffle(polyKeys.filter(k => k !== lastKey))[0] || polyKeys[0];
      const plist = getNormalizedPolyList(db, ch);
      if (plist.length >= 2) {
        const target = plist[Math.floor(Math.random() * plist.length)];
        const firstWord = String(target.ex || "").split(/[、,，\s]/)[0] || ch;
        const wrong = makeSmartZyDistractors(target.zy, plist.filter(x => x.zy !== target.zy).map(x => x.zy));
        return {
          tag: "⚡ 多音字加碼",
          prompt: `「${firstWord}」裡面的「${ch}」要怎麼唸？`,
          afterSpeak: `${firstWord}，裡面的${ch}唸作${target.zy}`,
          isGrid2x2: true,
          options: shuffle([target.zy, ...wrong].slice(0, 4)),
          answer: target.zy,
          hint: `唸唸看「${firstWord}」喔！`,
          explain: plist.map(p => `${p.zy}（${p.ex}）`).join(" ／ "),
          pocketType: "char",
          pocketKey: ch,
          isBonus: true
        };
      }
    }
    if (roll < 0.7 && gradeChars.length) {
      const chObj = shuffle(gradeChars.filter(c => c[3] !== lastKey))[0] || gradeChars[0];
      const ch = chObj[3], zy = chObj[4], exWord = chObj[5] || "";
      const wrong = makeSmartZyDistractors(zy, []);
      return {
        tag: "🔤 課本生字加碼",
        prompt: `請問國字「${ch}」的正確注音是哪一個？`,
        afterSpeak: exWord || ch,
        isGrid2x2: true,
        options: shuffle([zy, ...wrong].slice(0, 4)),
        answer: zy,
        hint: exWord ? `提示例詞：「${exWord}」` : `仔細分辨聲調喔！`,
        explain: `${ch}（${zy}）${exWord ? "・例詞：" + exWord : ""}`,
        pocketType: "char",
        pocketKey: ch,
        isBonus: true
      };
    }
    const coreIdioms = allIdioms.filter(x => x[0] !== lastKey);
    const it = coreIdioms[Math.floor(Math.random() * coreIdioms.length)] || allIdioms[0];
    if (!it) return null;
    const dists = shuffle(allIdioms.filter(x => x[0] !== it[0])).slice(0, 2).map(x => x[0]);
    return {
      tag: "📜 核心成語加碼",
      prompt: `哪一句成語的意思是：「${it[3]}」？`,
      afterSpeak: `${it[0]}。${it[3]}`,
      isGrid2x2: false,
      options: shuffle([it[0], ...dists]),
      answer: it[0],
      hint: `想想看這句話在形容什麼情境喔！`,
      explain: `${it[0]}：${resolveCin(it[4] || it[3])}`,
      pocketType: "idiom",
      pocketKey: it[0],
      isBonus: true
    };
  };

  const pickNextQuestion = () => {
    const zhList = ensureZhPocketState().list || [];
    const unmastered = zhList.filter(x => x && x.key && (x.mastery || 0) < 3);
    const mastered = zhList.filter(x => x && x.key && (x.mastery || 0) >= 3);
    const usePocket = zhList.length > 0 && (
      unmastered.length >= 2 ||
      (solvedCount % 2 === 0 && zhList.some(x => x.key !== lastKey))
    );
    if (usePocket) {
      const pool = unmastered.length ? unmastered : mastered;
      const cands = pool.length > 1 ? pool.filter(x => x.key !== lastKey) : pool;
      for (const it of shuffle(cands)) {
        const q = buildQuestionFromPocketItem(it);
        if (q) { lastKey = q.pocketKey; return q; }
      }
    }
    const bq = buildBonusQuestion();
    if (bq) lastKey = bq.pocketKey;
    return bq;
  };

  const mountZhQuizInto = (container, closeFn) => {
    const renderQ = () => {
      const q = pickNextQuestion();
      if (!q) { closeFn(); return; }
      const zhList = ensureZhPocketState().list || [];
      const pItem = !q.isBonus ? zhList.find(x => x && x.type === q.pocketType && x.key === q.pocketKey) : null;
      const curStars = pItem ? Math.min(3, pItem.mastery || 0) : 0;
      const masteryPill = q.isBonus
        ? `<span class="px-2.5 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-xs font-black text-sky-900">✨ 小夥伴加碼題</span>`
        : `<span class="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-xs font-black text-amber-900">★ 詞本收服中 ${"⭐".repeat(curStars)}${"☆".repeat(3 - curStars)}</span>`;

      if (inCottage) {
        syncCottageHoppingPartner(curPartner);
        showCottageHandoverToast(handoverMsg);
        const stageEl = document.getElementById("cottage-stage");
        if (stageEl) stageEl.style.height = q.isGrid2x2 ? "clamp(165px, 27dvh, 215px)" : "clamp(135px, 22dvh, 180px)";
      }
      const popCls = handoverMsg ? "anim-partner-pop" : "";
      const partnerVisualHtml = inCottage
        ? `<div id="zhp-partner-stage" class="w-16 h-16 rounded-2xl ${curPartner.bg || "bg-amber-50"} border-2 ${curPartner.ring} p-1 shadow-sm flex items-center justify-center shrink-0 ${popCls}"><img decoding="sync" src="${curPartner.bodyImg || curPartner.img}" alt="${escapeHtmlSafe(curPartner.name)}" class="w-full h-full object-contain sprite-cutout" /></div>`
        : `<div id="zhp-partner-stage" class="w-12 h-12 rounded-full bg-white border-2 ${curPartner.ring} overflow-hidden shadow-sm shrink-0 ${popCls}"><img decoding="sync" src="${curPartner.img}" alt="${escapeHtmlSafe(curPartner.name)}" class="w-full h-full object-cover" /></div>`;
      const cardShellCls = inCottage
        ? "min-h-[62dvh] flex flex-col justify-between rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-4 border-amber-300 shadow-xl p-3.5 text-center"
        : "rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-4 border-amber-300 shadow-xl p-4 space-y-3 text-center";
      const optsGridCls = q.isGrid2x2 ? "grid grid-cols-2 gap-2" : "grid grid-cols-1 gap-2";

      container.innerHTML = `
        <div class="${cardShellCls}">
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2 pb-2 border-b-2 border-dashed border-amber-200">
              <div class="flex items-center gap-2.5 min-w-0">
                ${partnerVisualHtml}
                <div class="text-left min-w-0">
                  <div class="text-lg sm:text-xl font-black text-amber-900 truncate">${curPartner.emoji || "🍮"} 跟${escapeHtmlSafe(curPartner.name)}玩國語！</div>
                  <div class="flex items-center gap-1.5 flex-wrap mt-0.5">
                    <span class="text-xs sm:text-sm font-bold text-stone-600">已玩 ${solvedCount} 題</span>
                    ${masteryPill}
                  </div>
                </div>
              </div>
              <button id="btn-zhp-exit-top" type="button" class="px-3.5 py-1.5 rounded-full bg-white hover:bg-amber-50 border-2 border-amber-300 text-xs sm:text-sm font-black text-amber-900 shrink-0 shadow-2xs">${inCottage ? "🏡 回小屋" : "← 回寶箱"}</button>
            </div>
            <div class="space-y-1.5">
              <span class="inline-block px-3 py-1 rounded-full bg-pink-100 text-pink-800 text-xs sm:text-sm font-black">${escapeHtmlSafe(q.tag)}</span>
              <div class="zhp-prompt text-xl sm:text-2xl font-black text-stone-800 leading-relaxed px-1">${escapeHtmlSafe(q.prompt)}</div>
            </div>
            <div class="${optsGridCls}">
              ${q.options.map(opt => `<button type="button" data-opt="${escapeHtmlSafe(opt)}" class="btn-zhp-opt sanrio-btn ${q.isGrid2x2 ? "py-4 px-2.5 text-xl sm:text-2xl" : "py-3.5 px-4 text-lg sm:text-xl"} rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-300 font-black text-stone-800 shadow-xs leading-snug">${escapeHtmlSafe(opt)}</button>`).join("")}
            </div>
            <div id="zhp-fb" class="text-base sm:text-lg font-black text-amber-900 min-h-[24px]"></div>
            <div id="zhp-grad" class="hidden p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-300 space-y-2">
              <div class="text-sm sm:text-base font-black text-emerald-900">🏆 集滿 ⭐⭐⭐ 收服成功！要讓「${escapeHtmlSafe(q.pocketKey)}」光榮畢業移出詞本嗎？</div>
              <div class="grid grid-cols-2 gap-2">
                <button id="btn-zhp-grad-yes" type="button" class="sanrio-btn py-2 rounded-xl bg-[#D6F3E6] text-[#16543E] text-sm font-black border border-[#79C7A6]">🎓 畢業移出！</button>
                <button id="btn-zhp-grad-keep" type="button" class="sanrio-btn py-2 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-sm font-black">📌 留在詞本</button>
              </div>
            </div>
          </div>
          <div id="zhp-actions" class="hidden pt-2.5">
            <button id="btn-zhp-next" type="button" class="sanrio-btn w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-amber-400 text-[#7A1F42] text-lg sm:text-xl font-black shadow-md border border-[#E49BB2]">🎲 再玩一題！</button>
          </div>
        </div>`;

      container.querySelector("#btn-zhp-exit-top").onclick = () => {
        if (window._zhpSwapTimer) { clearTimeout(window._zhpSwapTimer); window._zhpSwapTimer = null; }
        closeFn();
      };
      let solved = false;
      let hadMistake = false;
      const pIcon = curPartner.emoji || "✨";
      const cheers = [
        `${pIcon} 哇！你跟${curPartner.name}超有默契！`,
        `${pIcon} 好耶！${curPartner.name}開心得轉圈圈啦！`,
        `${pIcon} 太厲害了！你越來越像國語小博士了！`
      ];

      container.querySelectorAll(".btn-zhp-opt").forEach(btn => btn.onclick = () => {
        if (solved) return;
        const picked = btn.getAttribute("data-opt");
        const fb = container.querySelector("#zhp-fb");
        if (picked === q.answer) {
          solved = true;
          solvedCount += 1;
          sinceSwap += 1;
          if (!hadMistake) streakCount += 1;
          SFX.win();
          const psEl = container.querySelector("#zhp-partner-stage");
          if (psEl) { psEl.classList.add("animate-bounce"); setTimeout(() => { if (document.body.contains(psEl)) psEl.classList.remove("animate-bounce"); }, 950); }
          if (typeof confetti === "function") confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
          btn.classList.add("bg-emerald-100", "border-emerald-500", "text-emerald-900");
          if (q.afterSpeak && typeof speakText === "function") speakText(q.afterSpeak, "zh-TW", 0.92);

          let headline = cheers[Math.floor(Math.random() * cheers.length)];
          if (!q.isBonus && pItem) {
            const prevSt = pItem.mastery || 0;
            const newSt = Math.min(3, prevSt + 1);
            pItem.mastery = newSt;
            if (inCottage && prevSt < 3 && newSt === 3) {
              state.bondExp = (state.bondExp || 0) + 1;
            }
            saveState();
            if (prevSt < 3 && newSt === 3) {
              const gradBox = container.querySelector("#zhp-grad");
              if (gradBox) gradBox.classList.remove("hidden");
              const gYes = container.querySelector("#btn-zhp-grad-yes");
              const gKeep = container.querySelector("#btn-zhp-grad-keep");
              if (gYes) gYes.onclick = () => {
                SFX.win();
                state.zhPocket = (state.zhPocket || []).filter(x => !(x && x.type === q.pocketType && x.key === q.pocketKey));
                saveState();
                updateMagicChestBadge();
                if (gradBox) gradBox.innerHTML = `<div class="text-xs font-black text-emerald-700">🎓 「${escapeHtmlSafe(q.pocketKey)}」已光榮畢業！${inCottage ? "（星光友誼 +1 💗）" : ""}</div>`;
              };
              if (gKeep) gKeep.onclick = () => { if (gradBox) gradBox.classList.add("hidden"); };
            }
          }

          if (inCottage && !hadMistake && streakCount > 0 && streakCount % 5 === 0) {
            const dj = ensureEnglishDojoState();
            const todayK = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
            if (!dj.cottageBonusDate || dj.cottageBonusDate !== todayK) { dj.cottageBonusDate = todayK; dj.cottageBonusCnt = 0; }
            let eggNote = "✨ 哇！連對 5 題！小屋小夥伴幫你開慶功派對！";
            if ((dj.cottageBonusCnt || 0) < 2) {
              dj.cottageBonusCnt = (dj.cottageBonusCnt || 0) + 1;
              state.bondExp = (state.bondExp || 0) + 1;
              saveState();
              eggNote = "✨ 連對 5 題慶功派對！小夥伴歡呼送你 +1 星光友誼💗！";
            }
            headline = eggNote;
            if (typeof confetti === "function") confetti({ particleCount: 75, spread: 80, origin: { y: 0.35 } });
          }

          if (fb) {
            fb.innerHTML = `<div>${escapeHtmlSafe(headline)}</div><div class="mt-1.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm sm:text-base font-bold text-stone-700 leading-relaxed">💡 ${escapeHtmlSafe(q.explain)}</div>`;
          }
          const acts = container.querySelector("#zhp-actions");
          if (acts) acts.classList.remove("hidden");
          const nextBtn = container.querySelector("#btn-zhp-next");
          let nextClicked = false;
          if (nextBtn) nextBtn.onclick = () => {
            if (nextClicked) return;
            nextClicked = true;
            SFX.click();
            handoverMsg = "";
            let willSwap = false;
            if (inCottage && sinceSwap >= 3) {
              const swapChance = sinceSwap >= 5 ? 1.0 : (sinceSwap === 4 ? 0.65 : 0.35);
              if (Math.random() < swapChance) {
                const usePet = roster.pets.length > 0 && Math.random() < 0.28;
                const pool = usePet ? roster.pets : roster.dogs.filter(d => d.id !== curPartner.id);
                if (pool.length) {
                  const prev = curPartner;
                  curPartner = pool[Math.floor(Math.random() * pool.length)];
                  sinceSwap = 0;
                  willSwap = true;
                  handoverMsg = curPartner.isPet ? curPartner.handover : `✨ ${prev.name}休息一下，換${curPartner.name}下來陪你玩國語！`;
                }
              }
            }
            if (willSwap) {
              const psNow = container.querySelector("#zhp-partner-stage");
              if (psNow) psNow.classList.add("anim-partner-exit");
              nextBtn.disabled = true;
              nextBtn.textContent = "✨ 小夥伴換班中…";
              syncCottageHoppingPartner(curPartner);
              showCottageHandoverToast(handoverMsg);
              if (window._zhpSwapTimer) clearTimeout(window._zhpSwapTimer);
              window._zhpSwapTimer = setTimeout(() => {
                window._zhpSwapTimer = null;
                if (!document.body.contains(container)) return;
                if (inCottage && !window._cottageCompanionQuizActive) return;
                renderQ();
              }, 440);
            } else {
              renderQ();
            }
          };
        } else {
          hadMistake = true;
          streakCount = 0;
          if (typeof SFX.petBoop === "function") SFX.petBoop();
          btn.disabled = true;
          btn.classList.add("bg-rose-50", "border-rose-200", "text-rose-300", "opacity-55");
          if (fb) fb.textContent = `💡 差一點！${q.hint || "再試試別的選項喔～"}`;
        }
      });
    };
    renderQ();
  };

  if (inCottage) {
    const stageEl = document.getElementById("cottage-stage");
    const lowerWrap = document.getElementById("cottage-lower-wrap");
    const hostEl = document.getElementById("cottage-companion-quiz-host");
    const modalHdr = document.getElementById("modal-card-header");
    const modalBodyEl = document.getElementById("modal-body");
    const roomTabs = document.getElementById("cottage-room-tabs-wrap");
    const homeHub = document.getElementById("home-hub-switcher-bar");
    window._cottageCompanionQuizActive = true;
    const bub = document.getElementById("cottage-pet-bubble");
    if (bub) bub.classList.add("hidden");
    showCottageHandoverToast("");
    if (modalHdr) modalHdr.classList.add("hidden");
    if (roomTabs) roomTabs.classList.add("hidden");
    if (homeHub) homeHub.classList.add("hidden");
    if (modalBodyEl) { modalBodyEl.dataset.prevPad = modalBodyEl.style.padding || ""; modalBodyEl.style.padding = "6px 8px 10px 8px"; }
    ["btn-cottage-chalkboard", "btn-cottage-weather", "btn-cottage-polaroid", "btn-cottage-pocket"].forEach(id => {
      const b = document.getElementById(id); if (b) b.classList.add("hidden");
    });
    stageEl.dataset.prevHeight = stageEl.style.height || "";
    stageEl.style.height = "clamp(165px, 27dvh, 215px)";
    stageEl.classList.add("pointer-events-none");
    lowerWrap.classList.add("hidden");
    hostEl.classList.remove("hidden");
    const exitCottageZhQuiz = () => {
      if (window._zhpSwapTimer) { clearTimeout(window._zhpSwapTimer); window._zhpSwapTimer = null; }
      if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
      window._cottageCompanionQuizActive = false;
      syncCottageHoppingPartner(null);
      showCottageHandoverToast("");
      stageEl.style.height = stageEl.dataset.prevHeight || "";
      stageEl.classList.remove("pointer-events-none");
      if (modalHdr) modalHdr.classList.remove("hidden");
      if (roomTabs) roomTabs.classList.remove("hidden");
      if (homeHub) homeHub.classList.remove("hidden");
      if (modalBodyEl) modalBodyEl.style.padding = modalBodyEl.dataset.prevPad || "";
      ["btn-cottage-chalkboard", "btn-cottage-weather", "btn-cottage-polaroid", "btn-cottage-pocket"].forEach(id => {
        const b = document.getElementById(id); if (b) b.classList.remove("hidden");
      });
      hostEl.classList.add("hidden");
      hostEl.innerHTML = "";
      lowerWrap.classList.remove("hidden");
      updateMagicChestBadge();
    };
    mountZhQuizInto(hostEl, exitCottageZhQuiz);
    return;
  }

  const old = document.getElementById("zh-companion-play-overlay");
  if (old) old.remove();
  const ov = document.createElement("div");
  ov.id = "zh-companion-play-overlay";
  ov.className = "fixed inset-0 bg-black/45 flex items-center justify-center p-3 overscroll-none";
  ov.style.zIndex = "9999";
  ov.style.touchAction = "none";
  const box = document.createElement("div");
  box.className = "w-[95vw] max-w-lg max-h-[90dvh] overflow-y-auto overscroll-contain my-auto";
  box.style.touchAction = "pan-y";
  ov.appendChild(box);
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  const closePlay = () => {
    if (window._zhpSwapTimer) { clearTimeout(window._zhpSwapTimer); window._zhpSwapTimer = null; }
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    updateMagicChestBadge();
    if (onBackToChest) onBackToChest();
  };
  mountZhQuizInto(box, closePlay);
}

// ====== 🎁 v6.6.5 魔法寶箱（居中大畫面、2行清晰釋義、乾淨全唸、純淨詳解卡跳轉、專屬陪玩舞台） ======
function openMagicPocketModal(opts = {}) {
  const fromCottage = !!opts.fromCottage;
  const dj = ensureEnglishDojoState();
  if (!dj.pocketMastery || typeof dj.pocketMastery !== "object") dj.pocketMastery = {};
  const oldOv = document.getElementById("magic-pocket-overlay");
  if (oldOv) oldOv.remove();

  let pocketRadioTimer = null;
  const stopPocketRadio = () => {
    if (pocketRadioTimer) { clearTimeout(pocketRadioTimer); pocketRadioTimer = null; }
  };

  let savedTab = "en";
  try { const t = localStorage.getItem(CHEST_LAST_TAB_KEY); if (t === "en" || t === "zh") savedTab = t; } catch (e) {}
  let activeTab = (opts.initialTab === "zh" || opts.initialTab === "en") ? opts.initialTab : savedTab;
  let mpHideZh = false;
  const mpPeekSet = new Set();
  let zhFilter = "all";
  let zhHideHint = false;
  const zhPeekSet = new Set();

  const ov = document.createElement("div");
  ov.id = "magic-pocket-overlay";
  ov.className = "fixed inset-0 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
  ov.style.zIndex = "9998";
  ov.style.backgroundColor = "rgba(0,0,0,0.55)";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closePocket = () => {
    stopPocketRadio();
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    updateMagicChestBadge();
    const dojoPocketBtn = document.getElementById("btn-dojo-open-magic-pocket");
    if (dojoPocketBtn) dojoPocketBtn.textContent = `🎒 小口袋(${(ensureEnglishDojoState().pocket || []).length})`;
  };

  const renderPocket = () => {
    const enList = getPocketVocabObjects();
    const zhState = ensureZhPocketState();
    const zhAll = zhState.list || [];
    const zhFiltered = zhAll.filter(x => {
      if (zhFilter === "char") return x.type === "char";
      if (zhFilter === "phrase") return x.type !== "char";
      return true;
    });
    const zhUnmastered = zhAll.filter(x => (x.mastery || 0) < 3).length;
    const zhMasteredCnt = zhAll.filter(x => (x.mastery || 0) >= 3).length;
    const overCap = enList.length > 20;

    const wcMp = (s, c = "w-[18px] h-[18px] inline-block object-contain align-[-3px] mr-0.5 shrink-0") => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, c) : s;
    let bodyHtml = "";
    if (activeTab === "en") {
      bodyHtml = `
        ${overCap ? `<div class="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] font-black text-rose-700">${wcMp("🍮 布丁狗提醒：英語小口袋裝超過 20 個字囉！先玩幾題收服畢業吧～", "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5")}</div>` : ""}
        <div class="grid grid-cols-2 gap-2">
          <button id="btn-mp-play" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] hover:from-[#F6C8DB] hover:to-[#F2B4CD] border-2 border-[#DF8EAA] text-[#6E1F3F] text-sm font-black shadow-xs whitespace-nowrap">${wcMp(`🎮 ${fromCottage ? "找小夥伴玩！" : "跟布丁狗玩！"}`)}</button>
          <button id="btn-mp-radio" type="button" ${!enList.length ? "disabled" : ""} class="sanrio-btn py-2.5 px-2 rounded-2xl bg-gradient-to-r from-[#D7EFFA] to-[#C3E5F6] hover:from-[#C8E7F7] hover:to-[#B3DDF3] border-2 border-[#7DBBE0] text-[#1A5478] text-sm font-black shadow-xs whitespace-nowrap disabled:opacity-45">${wcMp("📻 幫我全部唸")}</button>
        </div>
        ${enList.length ? `
          <div class="flex items-center justify-between gap-2 px-0.5">
            <span class="text-[11px] font-bold text-stone-500">${wcMp(`💡 點單字發音${mpHideZh ? "＋偷看中文" : ""}，集滿 ⭐⭐⭐ 畢業！`, "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</span>
            <button id="btn-mp-mask-zh" type="button" class="px-2.5 py-0.5 rounded-full text-[11px] font-black border whitespace-nowrap ${mpHideZh ? "bg-[#FFE6A8] text-[#7A4A0A] border-[#DFAA4B]" : "bg-white text-amber-800 border-amber-300"}">${wcMp(mpHideZh ? "👀 顯示中文" : "🙈 遮中文自測", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5")}</button>
          </div>
          <div class="space-y-2">
            ${[...enList].sort((a, b) => ((dj.pocketMastery[a.en] || 0) >= 3 ? 1 : 0) - ((dj.pocketMastery[b.en] || 0) >= 3 ? 1 : 0)).map((v, i) => {
              const st = Math.min(3, dj.pocketMastery[v.en] || 0);
              const isMastered = st >= 3;
              const rawSyl = getPocketMiniSyllables(v.en, v.phonics);
              const showZh = !mpHideZh || mpPeekSet.has(v.en);
              const cardTint = isMastered ? "border-emerald-300 bg-emerald-50/45" : (st >= 1 ? "border-amber-300 bg-amber-50/55" : "border-amber-200 bg-white");
              const statusRight = isMastered
                ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-black whitespace-nowrap shrink-0">🎓 已收服</span>`
                : `<span class="text-xs font-black text-amber-500 tracking-tight whitespace-nowrap shrink-0">${"⭐".repeat(st)}${"☆".repeat(3 - st)}</span>`;
              return `
                <div id="mp-row-${i}" data-mp-en="${escapeHtmlSafe(v.en)}" class="mp-row px-3 py-2.5 rounded-2xl border-2 ${cardTint} space-y-1.5">
                  <div data-mp-say="${escapeHtmlSafe(v.en)}" class="mp-tap-word flex items-center justify-between gap-2 cursor-pointer">
                    <div class="flex items-baseline gap-1.5 min-w-0 truncate">
                      <span class="text-base leading-none shrink-0">${v.icon || "🔤"}</span>
                      <span class="text-base font-black text-stone-800 truncate">${escapeHtmlSafe(v.en)}</span>
                      ${rawSyl ? `<span class="text-[11px] font-bold text-slate-400 truncate">${escapeHtmlSafe(rawSyl)}</span>` : ""}
                    </div>
                    ${statusRight}
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <div data-mp-say="${escapeHtmlSafe(v.en)}" class="mp-tap-word text-xs sm:text-sm font-bold text-stone-600 truncate cursor-pointer flex-1 min-w-0">
                      ${showZh ? escapeHtmlSafe(v.zh) : `<span class="text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-lg text-xs">🙈 點卡片偷看</span>`}
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <button type="button" data-mp-say="${escapeHtmlSafe(v.en)}" class="mp-btn-say w-8 h-8 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black">🔊</button>
                      <button type="button" data-mp-slow="${escapeHtmlSafe(v.en)}" class="mp-btn-slow w-8 h-8 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-black">🐢</button>
                      <button type="button" data-mp-del="${escapeHtmlSafe(v.en)}" title="移出小口袋" class="mp-btn-del w-8 h-8 rounded-full bg-rose-50 border border-rose-200 text-rose-500 text-xs font-black">✕</button>
                    </div>
                  </div>
                </div>`;
            }).join("")}
          </div>
        ` : `
          <div class="py-7 text-center space-y-2">
            <div class="flex items-center justify-center gap-1.5">${wcMp("🎉✨", "w-10 h-10 inline-block object-contain")}</div>
            <div class="text-sm font-black text-amber-900">英語小口袋清空！你把難字全都收服啦！</div>
            <div class="text-xs font-bold text-stone-500 leading-relaxed">${wcMp("在英文練功房或冒險答題時點「⭐ 收進口袋」，就能收進這裡複習；也可以直接點上方「🎮 找小夥伴玩！」隨機練 5 個單字喔！", "w-4 h-4 inline-block object-contain align-[-3px]")}</div>
          </div>
        `}`;
    } else {
      // 📒 國語小詞本 tab
      bodyHtml = `
        <div class="grid grid-cols-2 gap-2">
          <button id="btn-zhp-play" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] hover:from-[#F6C8DB] hover:to-[#F2B4CD] border-2 border-[#DF8EAA] text-[#6E1F3F] text-sm font-black shadow-xs whitespace-nowrap">${wcMp("🎮 找小夥伴玩！")}</button>
          <button id="btn-zhp-radio" type="button" ${!zhFiltered.length ? "disabled" : ""} class="sanrio-btn py-2.5 px-2 rounded-2xl bg-gradient-to-r from-[#D7EFFA] to-[#C3E5F6] hover:from-[#C8E7F7] hover:to-[#B3DDF3] border-2 border-[#7DBBE0] text-[#1A5478] text-sm font-black shadow-xs whitespace-nowrap disabled:opacity-45">${wcMp("📻 幫我全部唸")}</button>
        </div>
        <div class="flex items-center justify-between gap-1.5 flex-wrap">
          <div class="flex items-center gap-1 flex-wrap">
            <button type="button" data-zhf="all" class="btn-zhp-filter px-2.5 py-0.5 rounded-full text-[11px] font-black border ${zhFilter==="all" ? "bg-[#FFE6A8] text-[#7A4A0A] border-[#DFAA4B]" : "bg-white text-stone-600 border-amber-200"}">全部(${zhAll.length})</button>
            <button type="button" data-zhf="char" class="btn-zhp-filter px-2.5 py-0.5 rounded-full text-[11px] font-black border ${zhFilter==="char" ? "bg-[#FAD9E6] text-[#6E1F3F] border-[#DF8EAA]" : "bg-white text-stone-600 border-pink-200"}">${wcMp("📒 生字多音", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</button>
            <button type="button" data-zhf="phrase" class="btn-zhp-filter px-2.5 py-0.5 rounded-full text-[11px] font-black border ${zhFilter==="phrase" ? "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]" : "bg-white text-stone-600 border-sky-200"}">${wcMp("📜 成語詞語", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</button>
            ${zhMasteredCnt > 0 ? `<button id="btn-zhp-clear-grad" type="button" class="px-2.5 py-0.5 rounded-full text-[11px] font-black border bg-emerald-50 text-emerald-800 border-emerald-300">${wcMp(`✨ 清理已收服(${zhMasteredCnt})`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</button>` : ""}
          </div>
          <button id="btn-zhp-mask" type="button" class="px-2.5 py-0.5 rounded-full text-[11px] font-black border whitespace-nowrap ${zhHideHint ? "bg-[#FFE6A8] text-[#7A4A0A] border-[#DFAA4B]" : "bg-white text-amber-800 border-amber-300"}">${wcMp(zhHideHint ? "👀 顯示提示" : "🙈 遮提示自測", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5")}</button>
        </div>
        ${zhFiltered.length ? `
          <div class="space-y-2">
            ${[...zhFiltered].sort((a, b) => ((a.mastery || 0) >= 3 ? 1 : 0) - ((b.mastery || 0) >= 3 ? 1 : 0)).map((item, i) => {
              const st = Math.min(3, item.mastery || 0);
              const isMastered = st >= 3;
              const pk = `${item.type}:${item.key}`;
              const showHint = !zhHideHint || zhPeekSet.has(pk);
              const cleanSub = cleanDictDefForKids(item.sub || "");
              const shortSpeakSub = getFirstCleanSentence(cleanSub);
              const cardTint = isMastered ? "border-emerald-300 bg-emerald-50/45" : (st >= 1 ? "border-amber-300 bg-amber-50/55" : "border-amber-200 bg-white");
              const statusRight = isMastered
                ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-black whitespace-nowrap shrink-0">🎓 已收服</span>`
                : `<span class="text-xs font-black text-amber-500 tracking-tight whitespace-nowrap shrink-0">${"⭐".repeat(st)}${"☆".repeat(3 - st)}</span>`;
              const speakStr = item.type === "char"
                ? `${item.key}${cleanSub ? "，" + cleanSub : ""}`
                : `${item.key}${shortSpeakSub ? "。" + shortSpeakSub : ""}`;
              if (item.type === "char") {
                return `
                  <div id="zhp-row-${i}" data-zhp-say="${escapeHtmlSafe(speakStr)}" class="zhp-row px-3 py-2.5 rounded-2xl border-2 ${cardTint} space-y-1.5">
                    <div class="flex items-center justify-between gap-2">
                      <div data-zhp-open-type="char" data-zhp-open-key="${escapeHtmlSafe(item.key)}" class="btn-zhp-open flex items-center gap-2.5 min-w-0 cursor-pointer flex-1">
                        <div class="zh-tianzige w-11 h-11 rounded-xl border-2 border-amber-300 flex items-center justify-center text-2xl font-black text-stone-800 shrink-0" style="font-family:'BiauKai','DFKai-SB','Kaiti TC','PingFang TC','Noto Sans TC','Microsoft JhengHei',system-ui,sans-serif;">${escapeHtmlSafe(item.key)}</div>
                        <div class="min-w-0">
                          <div class="flex items-center gap-1.5">
                            <span class="text-sm font-black text-pink-700">${showHint ? escapeHtmlSafe(item.zy || "—") : "🙈"}</span>
                            ${item.isPoly ? `<span class="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black inline-flex items-center gap-0.5">${wcMp("⚡ 多音", "w-3 h-3 inline-block object-contain align-[-1px] shrink-0")}</span>` : ""}
                          </div>
                          <div class="text-xs font-bold text-stone-600 line-clamp-2">${showHint ? escapeHtmlSafe(cleanSub || "點我查看筆順與造詞") : "點下方偷看注音與例詞"}</div>
                        </div>
                      </div>
                      ${statusRight}
                    </div>
                    <div class="flex items-center justify-between gap-2">
                      <button type="button" data-zhp-peek="${escapeHtmlSafe(pk)}" class="btn-zhp-peek text-[11px] font-bold text-amber-700">${zhHideHint ? (showHint ? "🙈 再遮起來" : "👀 偷看注音與例詞") : "📖 點字看純淨詳解卡"}</button>
                      <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" data-zhp-say="${escapeHtmlSafe(speakStr)}" class="btn-zhp-say w-8 h-8 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black">🔊</button>
                        <button type="button" data-zhp-del-type="char" data-zhp-del-key="${escapeHtmlSafe(item.key)}" class="btn-zhp-del w-8 h-8 rounded-full bg-rose-50 border border-rose-200 text-rose-500 text-xs font-black">✕</button>
                      </div>
                    </div>
                  </div>`;
              }
              return `
                <div id="zhp-row-${i}" data-zhp-say="${escapeHtmlSafe(speakStr)}" class="zhp-row px-3 py-2.5 rounded-2xl border-2 ${cardTint} space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <div data-zhp-open-type="${escapeHtmlSafe(item.type)}" data-zhp-open-key="${escapeHtmlSafe(item.key)}" class="btn-zhp-open flex items-center gap-1.5 min-w-0 cursor-pointer flex-1">
                      <span class="px-1.5 py-0.5 rounded-full ${item.type==="idiom" ? "bg-pink-100 text-pink-800" : "bg-sky-100 text-sky-800"} text-[10px] font-black shrink-0">${item.type==="idiom" ? "成語" : "詞語"}</span>
                      <span class="text-base font-black text-stone-800 truncate">${escapeHtmlSafe(item.key)}</span>
                    </div>
                    ${statusRight}
                  </div>
                  <div class="flex items-start justify-between gap-2">
                    <div data-zhp-peek="${escapeHtmlSafe(pk)}" class="btn-zhp-peek text-xs font-bold text-stone-600 leading-relaxed line-clamp-2 flex-1 cursor-pointer">
                      ${showHint ? escapeHtmlSafe(cleanSub) : `<span class="text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-lg">🙈 點這裡偷看意思</span>`}
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <button type="button" data-zhp-say="${escapeHtmlSafe(speakStr)}" class="btn-zhp-say w-8 h-8 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black">🔊</button>
                      <button type="button" data-zhp-del-type="${escapeHtmlSafe(item.type)}" data-zhp-del-key="${escapeHtmlSafe(item.key)}" class="btn-zhp-del w-8 h-8 rounded-full bg-rose-50 border border-rose-200 text-rose-500 text-xs font-black">✕</button>
                    </div>
                  </div>
                </div>`;
            }).join("")}
          </div>
        ` : `
          <div class="py-7 text-center space-y-2">
            <div class="flex items-center justify-center gap-1.5">${wcMp("📒✨", "w-10 h-10 inline-block object-contain")}</div>
            <div class="text-sm font-black text-amber-900">國語小詞本還是空的喔！</div>
            <div class="text-xs font-bold text-stone-500 leading-relaxed">${wcMp("在布丁狗生字＆成語小助手裡按「⭐ 收進寶箱」，就能收進這裡複習；也可以直接點上方「🎮 找小夥伴玩！」練 5 題多音字＆成語喔！", "w-4 h-4 inline-block object-contain align-[-3px]")}</div>
          </div>
        `}`;
    }

    ov.innerHTML = `
      <div class="w-full max-w-md max-h-[88vh] flex flex-col rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-4 border-amber-300 shadow-2xl overflow-hidden">
        <div class="px-4 py-3 bg-gradient-to-r from-amber-200 via-yellow-100 to-pink-100 border-b-2 border-dashed border-amber-300 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-2 min-w-0">
            <div class="w-10 h-10 rounded-full bg-white border-2 border-amber-400 flex items-center justify-center overflow-hidden shrink-0"><img decoding="sync" src="${ASSETS.iconMagicChest}" alt="魔法寶箱" class="w-8 h-8 object-contain" /></div>
            <div class="min-w-0">
              <div class="text-sm sm:text-base font-black text-amber-950 truncate">${wcMp("✨ 魔法寶箱")}</div>
              <div class="text-[11px] font-bold text-amber-800">${activeTab==="en" ? (enList.length ? `英語小口袋裝了 ${enList.length} / 20 顆單字寶石！` : "隨時都能找小夥伴玩英文單字！") : (zhUnmastered ? `國語小詞本有 ${zhUnmastered} 筆待收服寶藏！` : "隨時都能找小夥伴玩多音字＆成語！")}</div>
            </div>
          </div>
          <button id="btn-mp-close" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-white border-2 border-amber-300 text-amber-900 text-xs font-black shrink-0">收起寶箱</button>
        </div>
        <div class="px-3.5 pt-3 pb-1 grid grid-cols-2 gap-2 shrink-0">
          <button id="btn-chest-tab-en" type="button" class="py-1.5 rounded-2xl text-xs font-black border-2 transition-colors ${activeTab==="en" ? "bg-gradient-to-r from-[#FFF0C8] to-[#FFE1A0] text-[#7A4A0A] border-[#E5B05A] shadow-2xs" : "bg-[#FFFDF9] text-stone-600 border-[#EEDAB8] hover:bg-amber-50/70"}">${wcMp(`🔤 英語小口袋 (${enList.length}/20)`)}</button>
          <button id="btn-chest-tab-zh" type="button" class="py-1.5 rounded-2xl text-xs font-black border-2 transition-colors ${activeTab==="zh" ? "bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] text-[#6E1F3F] border-[#DF8EAA] shadow-2xs" : "bg-[#FFFDF9] text-stone-600 border-[#F0D2DC] hover:bg-pink-50/70"}">${wcMp(`📒 國語小詞本 (${zhAll.length}/20)`)}</button>
        </div>
        <div class="p-3.5 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="-webkit-overflow-scrolling:touch; touch-action:pan-y;">
          ${bodyHtml}
        </div>
      </div>`;

    ov.querySelector("#btn-mp-close").onclick = closePocket;
    ov.onclick = (ev) => { if (ev.target === ov) closePocket(); };

    const tabEn = ov.querySelector("#btn-chest-tab-en");
    const tabZh = ov.querySelector("#btn-chest-tab-zh");
    if (tabEn) tabEn.onclick = () => { SFX.click(); stopPocketRadio(); activeTab = "en"; try { localStorage.setItem(CHEST_LAST_TAB_KEY, "en"); } catch (e) {} renderPocket(); };
    if (tabZh) tabZh.onclick = () => { SFX.click(); stopPocketRadio(); activeTab = "zh"; try { localStorage.setItem(CHEST_LAST_TAB_KEY, "zh"); } catch (e) {} renderPocket(); };

    // English tab bindings
    const playBtn = ov.querySelector("#btn-mp-play");
    if (playBtn) playBtn.onclick = () => {
      SFX.click(); stopPocketRadio();
      if (ov && ov.parentNode) ov.remove();
      if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
      const gNum = (typeof getGradeMeta === "function" && getGradeMeta(CLOUD_GRADE).num) || 4;
      let playWords = enList;
      let playMode = "pocket";
      if (!playWords.length) {
        const pool = Array.from(getAllDojoVocabIndex().values()).filter(x => x && x.en && x.zh);
        const src = pool.length ? pool : EN_CORE_FALLBACK_POOL;
        playWords = [...src].sort(() => Math.random() - 0.5).slice(0, 5);
        playMode = "freestyle";
      }
      openPurinPlayQuizModal({
        words: playWords,
        grade: gNum,
        mode: playMode,
        inCottage: fromCottage,
        onClose: () => {
          updateMagicChestBadge();
          const dojoPocketBtn = document.getElementById("btn-dojo-open-magic-pocket");
          if (dojoPocketBtn) dojoPocketBtn.textContent = `🎒 小口袋(${(ensureEnglishDojoState().pocket || []).length})`;
        }
      });
    };
    const radioBtn = ov.querySelector("#btn-mp-radio");
    if (radioBtn) radioBtn.onclick = () => {
      SFX.click();
      if (pocketRadioTimer) {
        stopPocketRadio();
        radioBtn.textContent = "📻 幫我全部唸";
        ov.querySelectorAll(".mp-row").forEach(el => el.classList.remove("ring-2", "ring-pink-400"));
        return;
      }
      const rows = Array.from(ov.querySelectorAll(".mp-row"));
      if (!rows.length) return;
      radioBtn.textContent = "⏹️ 停止連唸";
      let idx = 0;
      const next = () => {
        if (idx >= rows.length || !document.getElementById("magic-pocket-overlay")) {
          stopPocketRadio(); radioBtn.textContent = "📻 幫我全部唸";
          rows.forEach(el => el.classList.remove("ring-2", "ring-pink-400"));
          return;
        }
        rows.forEach(el => el.classList.remove("ring-2", "ring-pink-400"));
        const r = rows[idx]; r.classList.add("ring-2", "ring-pink-400");
        const w = r.getAttribute("data-mp-en") || "";
        if (w && typeof speakText === "function") speakText(w, "en-US", 0.88);
        idx += 1;
        pocketRadioTimer = setTimeout(next, 1900);
      };
      next();
    };
    const btnMaskZh = ov.querySelector("#btn-mp-mask-zh");
    if (btnMaskZh) btnMaskZh.onclick = () => { SFX.click(); mpHideZh = !mpHideZh; mpPeekSet.clear(); renderPocket(); };
    ov.querySelectorAll(".mp-tap-word").forEach(el => el.onclick = () => {
      const w = el.getAttribute("data-mp-say") || "";
      if (w && typeof speakText === "function") speakText(w, "en-US", 0.88);
      if (mpHideZh && w) { if (mpPeekSet.has(w)) mpPeekSet.delete(w); else mpPeekSet.add(w); renderPocket(); }
    });
    ov.querySelectorAll(".mp-btn-say").forEach(el => el.onclick = () => {
      const w = el.getAttribute("data-mp-say") || "";
      if (w && typeof speakText === "function") speakText(w, "en-US", 0.88);
    });
    ov.querySelectorAll(".mp-btn-slow").forEach(el => el.onclick = () => {
      const w = el.getAttribute("data-mp-slow") || "";
      if (w && typeof speakText === "function") speakText(w, "en-US", 0.48);
    });
    ov.querySelectorAll(".mp-btn-del").forEach(el => el.onclick = () => {
      SFX.click();
      const w = el.getAttribute("data-mp-del") || "";
      dj.pocket = (dj.pocket || []).filter(x => x && x.en !== w);
      delete dj.pocketMastery[w];
      saveState();
      updateMagicChestBadge();
      renderPocket();
    });

    // Chinese tab bindings
    const btnZhPlay = ov.querySelector("#btn-zhp-play");
    if (btnZhPlay) btnZhPlay.onclick = () => {
      SFX.click(); stopPocketRadio();
      if (ov && ov.parentNode) ov.remove();
      if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
      openZhCompanionPlayModal({
        fromCottage,
        onBackToChest: () => openMagicPocketModal({ fromCottage, initialTab: "zh" })
      });
    };
    const btnClearGrad = ov.querySelector("#btn-zhp-clear-grad");
    if (btnClearGrad) btnClearGrad.onclick = () => {
      SFX.click();
      state.zhPocket = (state.zhPocket || []).filter(x => !x || (x.mastery || 0) < 3);
      saveState();
      updateMagicChestBadge();
      renderPocket();
    };
    const btnZhRadio = ov.querySelector("#btn-zhp-radio");
    if (btnZhRadio) btnZhRadio.onclick = () => {
      SFX.click();
      if (pocketRadioTimer) {
        stopPocketRadio();
        btnZhRadio.textContent = "📻 幫我全部唸";
        ov.querySelectorAll(".zhp-row").forEach(el => el.classList.remove("ring-2", "ring-pink-400"));
        return;
      }
      const rows = Array.from(ov.querySelectorAll(".zhp-row"));
      if (!rows.length) return;
      btnZhRadio.textContent = "⏹️ 停止連唸";
      let idx = 0;
      const next = () => {
        if (idx >= rows.length || !document.getElementById("magic-pocket-overlay")) {
          stopPocketRadio(); btnZhRadio.textContent = "📻 幫我全部唸";
          rows.forEach(el => el.classList.remove("ring-2", "ring-pink-400"));
          return;
        }
        rows.forEach(el => el.classList.remove("ring-2", "ring-pink-400"));
        const r = rows[idx]; r.classList.add("ring-2", "ring-pink-400");
        const s = r.getAttribute("data-zhp-say") || "";
        if (s && typeof speakText === "function") speakText(s, "zh-TW", 0.90);
        idx += 1;
        pocketRadioTimer = setTimeout(next, 2900);
      };
      next();
    };
    ov.querySelectorAll(".btn-zhp-filter").forEach(el => el.onclick = () => { SFX.click(); zhFilter = el.getAttribute("data-zhf") || "all"; renderPocket(); });
    const btnZhMask = ov.querySelector("#btn-zhp-mask");
    if (btnZhMask) btnZhMask.onclick = () => { SFX.click(); zhHideHint = !zhHideHint; zhPeekSet.clear(); renderPocket(); };
    ov.querySelectorAll(".btn-zhp-peek").forEach(el => el.onclick = () => {
      const pk = el.getAttribute("data-zhp-peek") || "";
      if (!zhHideHint || !pk) return;
      SFX.click();
      if (zhPeekSet.has(pk)) zhPeekSet.delete(pk); else zhPeekSet.add(pk);
      renderPocket();
    });
    ov.querySelectorAll(".btn-zhp-say").forEach(el => el.onclick = () => {
      const s = el.getAttribute("data-zhp-say") || "";
      if (s && typeof speakText === "function") speakText(s, "zh-TW", 0.90);
    });
    ov.querySelectorAll(".btn-zhp-del").forEach(el => el.onclick = () => {
      SFX.click();
      const tp = el.getAttribute("data-zhp-del-type") || "";
      const ky = el.getAttribute("data-zhp-del-key") || "";
      state.zhPocket = (state.zhPocket || []).filter(x => !(x && x.type === tp && x.key === ky));
      saveState();
      updateMagicChestBadge();
      renderPocket();
    });
    // Open pure standalone detail card (cardOnly: true) in z-[9999] overlay without closing Magic Chest or underlying modal!
    ov.querySelectorAll(".btn-zhp-open").forEach(el => el.onclick = () => {
      SFX.click();
      const tp = el.getAttribute("data-zhp-open-type") || "char";
      const ky = el.getAttribute("data-zhp-open-key") || "";
      stopPocketRadio();
      const backFn = () => {
        if (document.getElementById("magic-pocket-overlay")) renderPocket();
        else openMagicPocketModal({ fromCottage, initialTab: "zh" });
      };
      if (typeof openZhHelperModal === "function") {
        if (tp === "idiom") openZhHelperModal({ fromCottage, cardOnly: true, onBackToChest: backFn, initialMode: "idiom", initialIdiom: ky });
        else if (tp === "word") openZhHelperModal({ fromCottage, cardOnly: true, onBackToChest: backFn, initialMode: "search", initialQuery: ky, initialCommonWord: ky });
        else openZhHelperModal({ fromCottage, cardOnly: true, onBackToChest: backFn, initialMode: "search", initialQuery: ky });
      }
    });
  };
  renderPocket();
}


// ====== 🍢 v6.8.8 台灣美食圖鑑（Taiwan Food Pokédex：34道手繪插畫＋吃貨護照＋比一比＋夜市點餐小老闆） ======
let _twFoodSubCat = "all"; // "all" | "main_dishes" | "night_market" | "breakfast_dessert" | "eaten" | "want"

function ensureTwFoodPassport() {
  if (!state.twFoodPassport || typeof state.twFoodPassport !== "object") {
    state.twFoodPassport = { eaten: [], want: [] };
  }
  if (!Array.isArray(state.twFoodPassport.eaten)) state.twFoodPassport.eaten = [];
  if (!Array.isArray(state.twFoodPassport.want)) state.twFoodPassport.want = [];
  return state.twFoodPassport;
}

function getTwFoodPassportTitle(eatenCount) {
  if (eatenCount >= 42) return "👑 台灣美食大博士";
  if (eatenCount >= 20) return "🏆 台灣吃貨王";
  if (eatenCount >= 10) return "🌟 夜市美食家";
  return "🐾 小吃探險家";
}

function migrateTwFoodLegacyMastery() {
  if (!Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX)) return;
  const dj = ensureEnglishDojoState();
  if (!Array.isArray(dj.mastered1000) || !dj.mastered1000.length) return;
  let changed = false;
  const lowerSet = new Set(dj.mastered1000.map(x => String(x || "").trim().toLowerCase()));
  window.SANRIO_TAIWAN_FOOD_POKEDEX.forEach(item => {
    if (!Array.isArray(item.legacyEn) || !item.legacyEn.length) return;
    const hitLegacy = item.legacyEn.some(le => lowerSet.has(String(le).toLowerCase()));
    if (hitLegacy && !dj.mastered1000.includes(item.en)) {
      dj.mastered1000.push(item.en);
      changed = true;
    }
  });
  if (changed) saveState();
}

async function openTaiwanFoodFromCottage() {
  if (typeof loadTaiwanFoodPokedexBank === "function") await loadTaiwanFoodPokedexBank();
  const list = Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX) ? window.SANRIO_TAIWAN_FOOD_POKEDEX : [];
  if (!list.length) return;
  // Check if Cottage souvenir wish matches a Taiwan Food dish
  let startId = list[0].id;
  try {
    const wish = (typeof ensurePetWishState === "function") ? ensurePetWishState() : (state && state.cottageSouvenirWish);
    if (wish && wish.itemEn && typeof window.findTaiwanFoodByEn === "function") {
      const hit = window.findTaiwanFoodByEn(wish.itemEn);
      if (hit) startId = hit.id;
    }
  } catch (e) {}
  openTaiwanFoodModal(startId, "all");
}

// v6.19.0: 六冊主題圖鑑與 12 款小遊戲維持 0⭐/0EXP 零通膨，每日首次翻閱或遊玩跳小夥伴誇誇氣泡 +1 星光友誼
function grantPokedexDailyPraise(actionLabel = "翻閱圖鑑") {
  if (!state || typeof getTodayStr !== "function") return false;
  const today = getTodayStr();
  if (state.pokedexDailyPraiseDate === today) return false;
  state.pokedexDailyPraiseDate = today;
  state.bondExp = (state.bondExp || 0) + 1;
  if (typeof saveState === "function") saveState();
  if (typeof renderHUD === "function") renderHUD();
  const activeHeroId = (state.hero === "cinnamon" && !state.cinnamonUnlocked) ? "purin" : (state.hero || "purin");
  const buddyPrefix = activeHeroId === "pochacco" ? "🐾 帕恰狗" : (activeHeroId === "cinnamon" ? "☁️ 大耳狗" : "🍮 布丁狗");
  const lines = [
    `${buddyPrefix}：「好喜歡陪你安靜${actionLabel}、一起認識世界！送你 +1 星光友誼 ✨」`,
    `${buddyPrefix}：「哇～你觀察得好仔細喔！今天的第一份圖鑑探索，+1 星光友誼送給你 💖」`
  ];
  const msg = lines[Math.floor(Math.random() * lines.length)];
  const old = document.getElementById("pokedex-daily-praise-toast");
  if (old) old.remove();
  const toast = document.createElement("div");
  toast.id = "pokedex-daily-praise-toast";
  toast.className = "fixed bottom-5 left-1/2 -translate-x-1/2 max-w-[92vw] sm:max-w-md px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-pink-50 to-sky-50 border-2 border-pink-300 shadow-lg text-xs sm:text-sm font-black text-pink-900 text-center pointer-events-none transition-opacity duration-500";
  toast.style.zIndex = "120";
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = "0"; }, 3600);
  setTimeout(() => { if (toast.parentNode) toast.remove(); }, 4200);
  return true;
}

function openTaiwanFoodModal(foodId, filterCat = "all", onUpdated = null) {
  grantPokedexDailyPraise("探索台灣美食圖鑑");
  const allFoods = Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX) ? window.SANRIO_TAIWAN_FOOD_POKEDEX : [];
  if (!allFoods.length) return;
  const pass = ensureTwFoodPassport();

  let list = allFoods;
  if (filterCat && filterCat !== "all") {
    if (filterCat === "eaten") list = allFoods.filter(x => pass.eaten.includes(x.id));
    else if (filterCat === "want") list = allFoods.filter(x => pass.want.includes(x.id));
    else list = allFoods.filter(x => x.category === filterCat);
    if (!list.length) list = allFoods;
  }

  let curIdx = list.findIndex(x => x.id === foodId);
  if (curIdx < 0) {
    list = allFoods;
    curIdx = Math.max(0, list.findIndex(x => x.id === foodId));
  }

  let compareOriginId = null;

  const oldOv = document.getElementById("tw-food-pokedex-overlay");
  if (oldOv) oldOv.remove();

  const ov = document.createElement("div");
  ov.id = "tw-food-pokedex-overlay";
  ov.className = "fixed inset-0 flex items-center justify-center p-2 sm:p-4 overscroll-none";
  ov.style.zIndex = "9999";
  ov.style.backgroundColor = "rgba(0,0,0,0.55)";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  let pushedHistory = false;
  try {
    if (!(typeof onlineRoom !== "undefined" && onlineRoom && !onlineRoom.finished)) {
      history.pushState({ twFoodModal: true }, "");
      pushedHistory = true;
    }
  } catch (e) {}

  const onKeyDown = (ev) => {
    if (ev.key === "Escape") closeModalFn(false);
    else if (ev.key === "ArrowLeft") { SFX.click(); compareOriginId = null; curIdx = (curIdx - 1 + list.length) % list.length; renderCard(); }
    else if (ev.key === "ArrowRight") { SFX.click(); compareOriginId = null; curIdx = (curIdx + 1) % list.length; renderCard(); }
  };
  window.addEventListener("keydown", onKeyDown);

  const closeModalFn = (fromPopstate = false) => {
    if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
    window.removeEventListener("keydown", onKeyDown);
    window._closeTaiwanFoodModal = null;
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (pushedHistory && !fromPopstate) {
      pushedHistory = false;
      try { if (history.state && history.state.twFoodModal) history.back(); } catch (e) {}
    }
    if (typeof onUpdated === "function") onUpdated();
  };
  window._closeTaiwanFoodModal = closeModalFn;

  let touchStartX = 0, touchStartY = 0;

  const renderCard = () => {
    const item = list[curIdx] || list[0];
    const isEaten = pass.eaten.includes(item.id);
    const isWant = pass.want.includes(item.id);
    const compItem = item.compareWith ? allFoods.find(x => x.id === item.compareWith) : null;
    const originItem = compareOriginId ? allFoods.find(x => x.id === compareOriginId) : null;
    const tagsHtml = (item.tags || []).map(t => `<span class="px-2 py-0.5 rounded-full bg-amber-100/90 border border-amber-300 text-amber-900 text-[11px] font-black whitespace-nowrap">${escapeHtmlSafe(t)}</span>`).join("");
    const curStep = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStep === 2 ? 'data-local-font="xl"' : (curStep === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStep === 2 ? "A++" : (curStep === 1 ? "A+ 大" : "A+");
    const fontBtnCls = curStep > 0 ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-amber-50 text-amber-900 border-amber-300";

    ov.innerHTML = `
      <div id="tw-food-card" ${fontAttr} class="dex-detail-card w-[94vw] max-w-[390px] sm:max-w-[430px] max-h-[93dvh] flex flex-col rounded-3xl border-4 border-[#F3E9D2] shadow-2xl overflow-hidden" style="background:#FDF8EC;">
        <!-- Top bar -->
        <div class="px-3.5 pt-3 pb-1.5 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-1 flex-wrap min-w-0">
            <span class="px-2.5 py-0.5 rounded-full bg-[#FCE0EC] border border-[#E69EBD] text-[#7D2B4C] text-[11px] font-black whitespace-nowrap">${escapeHtmlSafe(item.categoryLabel)}</span>
            ${tagsHtml}
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="btn-twf-local-font" type="button" class="btn-detail-local-font sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black whitespace-nowrap shadow-2xs ${fontBtnCls}" title="暫時放大圖卡文字（關閉後恢復預設）">${fontLbl}</button>
            <button id="btn-twf-close" type="button" aria-label="關閉" class="w-9 h-9 rounded-full bg-white hover:bg-pink-50 border-2 border-amber-200 text-stone-600 font-black text-base flex items-center justify-center shrink-0 shadow-xs">✕</button>
          </div>
        </div>

        <!-- Body -->
        <div class="px-4 pb-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
          ${originItem ? `
            <button id="btn-twf-back-origin" type="button" class="sanrio-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-pink-300 text-pink-700 text-[11px] font-black shadow-2xs">
              ↩ 回到上一張：${escapeHtmlSafe(originItem.zh)}
            </button>` : ""}

          <!-- Enlarged seamless illustration (tap to hear English) -->
          <div class="flex flex-col items-center">
            <button id="btn-twf-img-say" type="button" title="點圖片聽英文發音" class="relative w-[68%] max-w-[248px] aspect-square rounded-2xl bg-[#FDF8EC] overflow-hidden flex items-center justify-center active:scale-95 transition-transform">
              <img src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" decoding="async" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
              <div style="display:none;" class="w-full h-full items-center justify-center text-7xl">${item.fallbackEmoji || "🍢"}</div>
            </button>
            <div class="text-[11px] font-bold text-[#8A623C] mt-0.5">${(typeof renderWatercolorTextHtml==="function")?renderWatercolorTextHtml("🔍 點圖片放大細看＋小彩蛋","w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5"):"🔍 點圖片放大細看＋小彩蛋"}</div>
          </div>

          <!-- Title & Audio -->
          <div class="flex items-center justify-between gap-2 pt-0.5">
            <div class="min-w-0 flex-1">
              <div class="dex-detail-en font-black text-stone-800 break-words">${escapeHtmlSafe(item.en)}</div>
              <div class="dex-detail-zh font-black text-pink-700 mt-0.5">${escapeHtmlSafe(item.zh)}</div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button id="btn-twf-say" type="button" class="sanrio-btn h-9 px-3.5 rounded-full bg-[#E3F3FC] hover:bg-[#D0EAFA] border border-[#96CBEB] text-[#174A6B] text-xs font-black shadow-2xs whitespace-nowrap flex items-center gap-1">${(typeof renderWatercolorTextHtml==="function")?renderWatercolorTextHtml("🔊 唸","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊 唸"}</button>
              <button id="btn-twf-slow" type="button" class="sanrio-btn h-9 px-3 rounded-full bg-[#FFF0CC] hover:bg-[#FDE4AC] border border-[#E5C17B] text-[#7A4B0E] text-xs font-black shadow-2xs whitespace-nowrap flex items-center gap-1">${(typeof renderWatercolorTextHtml==="function")?renderWatercolorTextHtml("🐢 慢","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🐢 慢"}</button>
            </div>
          </div>

          <!-- Unified Dual-Track Passport Stamps -->
          <div class="grid grid-cols-2 gap-2">
            <button id="btn-twf-eaten" type="button" class="sanrio-btn py-2 px-2.5 rounded-xl border-2 text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 ${isEaten ? "bg-[#FDECC8] border-[#E5B85B] text-[#7A4A0A] shadow-xs" : "bg-white border-amber-300 text-amber-900 hover:bg-amber-50"}">
              <span>${isEaten ? "✓ 已吃過！" : "✓ 我吃過！"}</span>
            </button>
            <button id="btn-twf-want" type="button" class="sanrio-btn py-2 px-2.5 rounded-xl border-2 text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 ${isWant ? "bg-yellow-400 border-amber-500 text-amber-950 shadow-xs" : "bg-white border-amber-200 text-amber-800 hover:bg-yellow-50"}">
              <span>${isWant ? "★ 已收藏想吃" : "★ 好想吃！"}</span>
            </button>
          </div>

          <!-- Food Secret Note -->
          <div class="p-3 rounded-2xl bg-white border-2 border-amber-200/80 text-left space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="text-xs font-black text-amber-800">${(typeof renderWatercolorTextHtml==="function")?renderWatercolorTextHtml("💡 美食小秘密","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"💡 美食小秘密"}</div>
              <button id="btn-twf-note-say" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-[11px] font-black shadow-2xs whitespace-nowrap">${(typeof renderWatercolorTextHtml==="function")?renderWatercolorTextHtml("🔊 唸中文","w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5"):"🔊 唸中文"}</button>
            </div>
            <div class="dex-detail-prose font-bold text-stone-700">${escapeHtmlSafe(item.note)}</div>
          </div>

          <!-- Practical short phrase (with both normal & slow audio) -->
          ${item.phraseEn ? `
            <div class="p-3 rounded-2xl bg-sky-50/90 border-2 border-sky-200 flex items-center justify-between gap-2 text-left">
              <div class="min-w-0 flex-1 space-y-0.5">
                <div class="text-[11px] font-black text-sky-800">${(typeof renderWatercolorTextHtml==="function")?renderWatercolorTextHtml("🗣️ 這樣點餐／介紹：","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🗣️ 這樣點餐／介紹："}</div>
                <div class="dex-detail-phrase font-black text-stone-800 break-words">${escapeHtmlSafe(item.phraseEn)}</div>
                <div class="text-xs font-bold text-stone-500 leading-snug">${escapeHtmlSafe(item.phraseZh || "")}</div>
              </div>
              <div class="flex flex-col gap-1.5 shrink-0">
                <button id="btn-twf-phrase-say" type="button" class="sanrio-btn w-10 h-9 rounded-full bg-[#E3F3FC] hover:bg-[#D0EAFA] border border-[#96CBEB] text-[#174A6B] text-xs font-black flex items-center justify-center shadow-2xs" title="正常唸例句">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 object-contain"):"🔊"}</button>
                <button id="btn-twf-phrase-slow" type="button" class="sanrio-btn w-10 h-8 rounded-full bg-[#FFF0CC] hover:bg-[#FDE4AC] border border-[#E5C17B] text-[#7A4B0E] text-xs font-black flex items-center justify-center shadow-2xs" title="慢速唸例句">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🐢","w-4 h-4 object-contain"):"🐢"}</button>
              </div>
            </div>` : ""}

          <!-- Compare-with jump -->
          ${compItem ? `
            <button id="btn-twf-compare" type="button" class="sanrio-btn w-full py-2 px-3 rounded-xl bg-pink-50 hover:bg-pink-100 border border-pink-300 text-pink-800 text-xs font-black flex items-center justify-between gap-2 text-left">
              <span class="min-w-0">${(typeof renderWatercolorTextHtml==="function")?renderWatercolorTextHtml("🔗 容易搞混比一比：","w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5"):"🔗 容易搞混比一比："}${escapeHtmlSafe(compItem.zh)}（${escapeHtmlSafe(compItem.en)}）</span>
              <span class="shrink-0">→</span>
            </button>` : ""}
        </div>

        <!-- Bottom Navigation -->
        <div class="px-3.5 py-2.5 bg-white/95 border-t-2 border-[#F3E9D2] flex items-center justify-between gap-2 shrink-0">
          <button id="btn-twf-prev" type="button" class="sanrio-btn px-3.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-black">◀ 上一道</button>
          <span class="text-xs font-black text-stone-500 tabular-nums">${curIdx + 1} / ${list.length}</span>
          <button id="btn-twf-next" type="button" class="sanrio-btn px-3.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-black">下一道 ▶</button>
        </div>
      </div>`;

    const cardEl = ov.querySelector("#tw-food-card");
    ov.onclick = (ev) => { if (ev.target === ov) closeModalFn(false); };
    ov.querySelector("#btn-twf-close").onclick = () => { SFX.click(); closeModalFn(false); };
    const lfBtn = ov.querySelector("#btn-twf-local-font");
    if (lfBtn) lfBtn.onclick = () => {
      SFX.click();
      const nextStep = (((typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0) + 1) % 3;
      if (typeof applyModalLocalFont === "function") applyModalLocalFont(nextStep);
    };
    const imgSayBtn = ov.querySelector("#btn-twf-img-say");
    const sayBtn = ov.querySelector("#btn-twf-say");
    const slowBtn = ov.querySelector("#btn-twf-slow");
    if (imgSayBtn) imgSayBtn.onclick = () => {
      SFX.click();
      openDexArtLightbox({
        image: item.image,
        zh: item.zh,
        en: item.en,
        badge: item.categoryLabel || "台灣在地美食",
        eggIcon: "🍽️",
        eggTitle: `${item.zh}・美食小秘密`,
        eggText: resolveHeroStoryText(item.funFact || item.note || "")
      });
    };
    if (sayBtn) sayBtn.onclick = () => {
      if (typeof flashSpeakBtn === "function") flashSpeakBtn(sayBtn);
      if (typeof speakText === "function") speakText(item.en, "en-US", 0.90);
    };
    if (slowBtn) slowBtn.onclick = () => {
      if (typeof flashSpeakBtn === "function") flashSpeakBtn(slowBtn, 1900);
      if (typeof speakSlow === "function") speakSlow(item.en);
      else if (typeof speakText === "function") speakText(item.en, "en-US", 0.52);
    };
    const noteSayBtn = ov.querySelector("#btn-twf-note-say");
    if (noteSayBtn) {
      noteSayBtn.onclick = () => {
        if (window.speechSynthesis && window.speechSynthesis.speaking && window._twfNoteReadingId === item.id) {
          if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
          window._twfNoteReadingId = "";
          return;
        }
        window._twfNoteReadingId = item.id;
        if (typeof flashSpeakBtn === "function") flashSpeakBtn(noteSayBtn, 2600);
        if (typeof speakText === "function") speakText(item.note, "zh-TW", 0.92);
      };
    }
    const phBtn = ov.querySelector("#btn-twf-phrase-say");
    if (phBtn) phBtn.onclick = () => {
      window._twfNoteReadingId = "";
      if (typeof flashSpeakBtn === "function") flashSpeakBtn(phBtn, 1800);
      if (typeof speakText === "function") speakText(item.phraseEn, "en-US", 0.88);
    };
    const phSlowBtn = ov.querySelector("#btn-twf-phrase-slow");
    if (phSlowBtn) phSlowBtn.onclick = () => {
      window._twfNoteReadingId = "";
      if (typeof flashSpeakBtn === "function") flashSpeakBtn(phSlowBtn, 2600);
      if (typeof speakSlow === "function") speakSlow(item.phraseEn);
      else if (typeof speakText === "function") speakText(item.phraseEn, "en-US", 0.52);
    };

    ov.querySelector("#btn-twf-eaten").onclick = () => {
      const i = pass.eaten.indexOf(item.id);
      if (i >= 0) { SFX.click(); pass.eaten.splice(i, 1); }
      else {
        SFX.win();
        pass.eaten.push(item.id);
        if (typeof confetti === "function" && [10, 20, 34, 42].includes(pass.eaten.length)) {
          confetti({ particleCount: 70, spread: 75, origin: { y: 0.55 } });
        }
      }
      saveState();
      renderCard();
    };
    ov.querySelector("#btn-twf-want").onclick = () => {
      const i = pass.want.indexOf(item.id);
      if (i >= 0) { SFX.click(); pass.want.splice(i, 1); }
      else { if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click(); pass.want.push(item.id); }
      saveState();
      renderCard();
    };

    const backOriginBtn = ov.querySelector("#btn-twf-back-origin");
    if (backOriginBtn && originItem) {
      backOriginBtn.onclick = () => {
        SFX.click();
        const oi = list.findIndex(x => x.id === originItem.id);
        compareOriginId = null;
        if (oi >= 0) curIdx = oi;
        else { list = allFoods; curIdx = Math.max(0, list.findIndex(x => x.id === originItem.id)); }
        renderCard();
      };
    }

    const cmpBtn = ov.querySelector("#btn-twf-compare");
    if (cmpBtn && compItem) {
      cmpBtn.onclick = () => {
        SFX.click();
        compareOriginId = item.id;
        const ni = list.findIndex(x => x.id === compItem.id);
        if (ni >= 0) { curIdx = ni; }
        else { list = allFoods; curIdx = Math.max(0, list.findIndex(x => x.id === compItem.id)); }
        renderCard();
      };
    }

    ov.querySelector("#btn-twf-prev").onclick = () => { SFX.click(); compareOriginId = null; curIdx = (curIdx - 1 + list.length) % list.length; renderCard(); };
    ov.querySelector("#btn-twf-next").onclick = () => { SFX.click(); compareOriginId = null; curIdx = (curIdx + 1) % list.length; renderCard(); };

    // Touch Swipe Left/Right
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
          compareOriginId = null;
          curIdx = dx < 0 ? (curIdx + 1) % list.length : (curIdx - 1 + list.length) % list.length;
          renderCard();
        }
      }, { passive: true });
    }
  };

  renderCard();
}

function openNightMarketOrderGame() {
  grantPokedexDailyPraise("玩夜市小店長");
  const allFoods = Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX) ? window.SANRIO_TAIWAN_FOOD_POKEDEX : [];
  if (allFoods.length < 4) return;
  const pass = ensureTwFoodPassport();
  const oldOv = document.getElementById("tw-food-order-overlay");
  if (oldOv) oldOv.remove();

  const ov = document.createElement("div");
  ov.id = "tw-food-order-overlay";
  ov.className = "fixed inset-0 flex items-center justify-center p-2 sm:p-4 overscroll-none";
  ov.style.zIndex = "9999";
  ov.style.backgroundColor = "rgba(0,0,0,0.55)";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const destroyOverlay = () => {
    if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  };

  // Current captain stands behind the food truck serving window
  const rawHero = (state && state.hero) || "purin";
  const captainId = (rawHero === "cinnamon" && !(state && state.cinnamonUnlocked)) ? "purin" : rawHero;
  const captainNames = { purin: "布丁狗", pochacco: "帕恰狗", cinnamon: "大耳狗" };
  const captainName = captainNames[captainId] || "布丁狗";

  // Build full guest roster: non-captain unlocked heroes + all 6 MINI_PETS
  const allGuests = [];
  const heroGuests = [
    { id: "purin", isHero: true, name: "布丁狗", favs: ["tw_food_29", "tw_food_30", "tw_food_33"], cheerEn: "Yummy! Thank you!", cheerZh: "布丁狗開心地搖尾巴說超好吃！" },
    { id: "pochacco", isHero: true, name: "帕恰狗", favs: ["tw_food_11", "tw_food_27", "tw_food_01"], cheerEn: "Awesome! My favorite!", cheerZh: "帕恰狗蹦蹦跳跳舉起大拇指！" }
  ];
  if (state && state.cinnamonUnlocked) {
    heroGuests.push({ id: "cinnamon", isHero: true, name: "大耳狗", favs: ["tw_food_31", "tw_food_36", "tw_food_40"], cheerEn: "So tasty!", cheerZh: "大耳狗飄起來開心轉圈圈！" });
  }
  heroGuests.forEach(h => { if (h.id !== captainId) allGuests.push(h); });

  const petFavMap = {
    pet_hood_dog:      { favs: ["tw_food_02", "tw_food_08", "tw_food_41"], cheerEn: "Delicious! Thank you!", cheerTail: "滿足地摸摸肚皮！" },
    pet_mint_hamster:  { favs: ["tw_food_33", "tw_food_42", "tw_food_34"], cheerEn: "Yummy! Thank you!", cheerTail: "塞滿臉頰超開心！" },
    pet_chinchilla:    { favs: ["tw_food_06", "tw_food_07", "tw_food_35"], cheerEn: "So tasty!", cheerTail: "眼睛亮晶晶！" },
    pet_berry_cat:     { favs: ["tw_food_31", "tw_food_32", "tw_food_36"], cheerEn: "Awesome! My favorite!", cheerTail: "開心地喵嗚一聲！" },
    pet_cloud_duck:    { favs: ["tw_food_10", "tw_food_15", "tw_food_30"], cheerEn: "Delicious! Thank you!", cheerTail: "拍拍翅膀大讚美味！" },
    pet_star_unicorn:  { favs: ["tw_food_29", "tw_food_40", "tw_food_39"], cheerEn: "Awesome! My favorite!", cheerTail: "灑下閃亮星星！" }
  };
  if (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) {
    MINI_PETS.forEach(p => {
      const dName = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(p) : p.name;
      const meta = petFavMap[p.id] || { favs: [], cheerEn: "Yummy! Thank you!", cheerTail: "開心地說謝謝店長！" };
      allGuests.push({
        id: p.id,
        isHero: false,
        name: dName,
        img: p.img || `./assets/${p.id}.webp`,
        favs: meta.favs,
        cheerEn: meta.cheerEn,
        cheerZh: `${dName}${meta.cheerTail}`
      });
    });
  }

  // Shuffle-bag helpers (zero back-to-back repeats)
  const shuffleArr = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  let guestBag = [];
  let lastGuestId = "";
  const drawGuest = () => {
    if (!guestBag.length) {
      guestBag = shuffleArr(allGuests);
      if (guestBag.length > 1 && guestBag[0].id === lastGuestId) {
        guestBag.push(guestBag.shift());
      }
    }
    const g = guestBag.shift();
    lastGuestId = g.id;
    return g;
  };

  let foodBag = [];
  let lastFoodId = "";
  const buildPriorityFoodBag = () => {
    const wishPool = shuffleArr(allFoods.filter(f => pass.want.includes(f.id)));
    const unseenPool = shuffleArr(allFoods.filter(f => !pass.want.includes(f.id) && !pass.eaten.includes(f.id)));
    const seenPool = shuffleArr(allFoods.filter(f => !pass.want.includes(f.id) && pass.eaten.includes(f.id)));
    return [...wishPool, ...unseenPool, ...seenPool];
  };
  const drawFood = (excludeIds = []) => {
    if (!foodBag.length) foodBag = buildPriorityFoodBag();
    let idx = foodBag.findIndex(f => !excludeIds.includes(f.id) && f.id !== lastFoodId);
    if (idx < 0) idx = 0;
    const item = foodBag.splice(idx, 1)[0];
    lastFoodId = item.id;
    return item;
  };

  const getTruckRank = (n) => {
    if (n >= 10) return { tier: 3, badge: "👑 五星傳奇餐車", cls: "bg-gradient-to-r from-[#FDECC8] to-[#FFF2CC] text-[#7A4A0A] border-amber-500" };
    if (n >= 6)  return { tier: 2, badge: "✨ 人氣星光餐車", cls: "bg-gradient-to-r from-[#FAD9E6] to-amber-400 text-[#7A1F42] border-pink-400" };
    if (n >= 3)  return { tier: 1, badge: "🏮 飄香熱賣中", cls: "bg-amber-100 text-amber-900 border-amber-300" };
    return { tier: 0, badge: "☀️ 餐車剛開張", cls: "bg-white/90 text-amber-900 border-amber-200" };
  };

  let servedGuests = 0;
  const servedFoodsMap = new Map();
  let listeningMode = false;

  const renderClosingSummary = () => {
    if (servedGuests <= 0) {
      destroyOverlay();
      return;
    }
    const rank = getTruckRank(servedGuests);
    const servedList = Array.from(servedFoodsMap.values());
    ov.innerHTML = `
      <div class="w-[92vw] max-w-sm rounded-3xl border-4 border-amber-300 bg-[#FDF8EC] shadow-2xl overflow-hidden flex flex-col max-h-[88dvh]">
        <div class="px-4 py-3 bg-gradient-to-r from-amber-200 via-orange-100 to-pink-100 border-b-2 border-dashed border-amber-300 text-center">
          <div class="text-base font-black text-amber-950">🧾 今日餐車營業小結</div>
          <div class="text-xs font-bold text-amber-800 mt-0.5">${escapeHtmlSafe(captainName)}店長辛苦囉！</div>
        </div>
        <div class="p-4 overflow-y-auto overscroll-contain space-y-3 text-center">
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-black ${rank.cls}">${rank.badge}</div>
          <div class="grid grid-cols-2 gap-2">
            <div class="p-2.5 rounded-2xl bg-white border-2 border-amber-200">
              <div class="text-[11px] font-bold text-stone-500">招待小客人</div>
              <div class="text-xl font-black text-pink-600">${servedGuests} 位</div>
            </div>
            <div class="p-2.5 rounded-2xl bg-white border-2 border-amber-200">
              <div class="text-[11px] font-bold text-stone-500">出餐美味數</div>
              <div class="text-xl font-black text-amber-600">${servedList.length} 道</div>
            </div>
          </div>
          ${servedList.length ? `
            <div class="text-left space-y-1.5">
              <div class="text-xs font-black text-amber-900">🍽️ 今日人氣出餐（點圖片重聽英文）：</div>
              <div class="grid grid-cols-3 gap-1.5">
                ${servedList.slice(0, 9).map(f => `
                  <button type="button" data-sum-say="${escapeHtmlSafe(f.en)}" class="btn-sum-say sanrio-btn p-1.5 rounded-xl bg-white border border-amber-200 flex flex-col items-center gap-0.5">
                    <img loading="lazy" decoding="async" src="${escapeHtmlSafe(f.image)}" alt="${escapeHtmlSafe(f.zh)}" class="w-12 h-12 object-contain" />
                    <span class="text-[10.5px] font-black text-stone-800 line-clamp-1">${escapeHtmlSafe(f.zh)}</span>
                  </button>`).join("")}
              </div>
            </div>` : ""}
          <button id="btn-nmo-finish-exit" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FFF0CC] to-[#FCE0EC] hover:from-[#FDE5B0] hover:to-[#F9CDE0] border-2 border-[#E3B598] text-[#7A3548] text-sm font-black shadow-xs">✨ 收攤回美食圖鑑</button>
        </div>
      </div>`;
    ov.onclick = (ev) => { if (ev.target === ov) destroyOverlay(); };
    ov.querySelector("#btn-nmo-finish-exit").onclick = () => { SFX.click(); destroyOverlay(); };
    ov.querySelectorAll(".btn-sum-say").forEach(b => b.onclick = () => {
      const en = b.getAttribute("data-sum-say");
      if (en && typeof speakText === "function") {
        if (typeof flashSpeakBtn === "function") flashSpeakBtn(b);
        speakText(en, "en-US", 0.88);
      }
    });
  };

  const renderOrder = () => {
    const guest = drawGuest();
    const isComboOrder = servedGuests > 0 && servedGuests % 4 === 0;
    const target1 = drawFood([]);
    const targets = isComboOrder ? [target1, drawFood([target1.id])] : [target1];
    const isFav = targets.some(t => Array.isArray(guest.favs) && guest.favs.includes(t.id));

    const excludeSet = targets.map(t => t.id);
    const distPool = shuffleArr(allFoods.filter(x => !excludeSet.includes(x.id))).slice(0, 4 - targets.length);
    const choices = shuffleArr([...targets, ...distPool]);

    let stepIdx = 0;
    let solved = false;
    let peekRevealed = false;
    const servedOnTray = [];

    const buildOrderTextHtml = (curTarget) => {
      const phrase = curTarget.phraseEn || `I want some ${curTarget.en}, please!`;
      const masked = listeningMode && !peekRevealed;
      const escEn = escapeHtmlSafe(curTarget.en);
      const escPhrase = escapeHtmlSafe(phrase);
      if (masked) {
        const re = new RegExp(curTarget.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        if (re.test(phrase)) {
          return escapeHtmlSafe(phrase.replace(re, "___")).replace("___", `<span class="inline-block px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 border border-amber-300">❓❓❓</span>`);
        }
        return `“I'd like <span class="inline-block px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 border border-amber-300">❓❓❓</span>, please!”`;
      }
      const reEsc = new RegExp(escEn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      if (reEsc.test(escPhrase)) {
        return `“${escPhrase.replace(reEsc, (m) => `<span class="text-pink-600 underline decoration-pink-300 decoration-2 underline-offset-2">${m}</span>`)}”`;
      }
      return `“${escPhrase} <span class="text-pink-600">(${escEn})</span>”`;
    };

    const captainVisualHtml = (typeof renderHeroLayersHtml === "function")
      ? renderHeroLayersHtml(captainId, null, { compact: true })
      : `<img loading="lazy" decoding="async" src="${captainId === "pochacco" ? ASSETS.pochacco : (captainId === "cinnamon" ? ASSETS.cinnamon : ASSETS.purin)}" alt="${escapeHtmlSafe(captainName)}" class="w-full h-full object-contain sprite-cutout" />`;

    const guestVisualHtml = guest.isHero && typeof renderHeroLayersHtml === "function"
      ? renderHeroLayersHtml(guest.id, null, { compact: true })
      : `<img loading="lazy" decoding="async" src="${escapeHtmlSafe(guest.img)}" alt="${escapeHtmlSafe(guest.name)}" class="w-full h-full object-contain sprite-cutout" />`;

    const paint = () => {
      const curTarget = targets[Math.min(stepIdx, targets.length - 1)];
      const rank = getTruckRank(servedGuests);
      const curStepFont = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
      const fontAttr = curStepFont === 2 ? 'data-local-font="xl"' : (curStepFont === 1 ? 'data-local-font="lg"' : "");
      const fontLbl = curStepFont === 2 ? "A++" : (curStepFont === 1 ? "A+ 大" : "A+");
      const fontBtnCls = curStepFont > 0 ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-white text-amber-900 border-amber-300";

      ov.innerHTML = `
        <div ${fontAttr} class="dex-detail-card w-[95vw] max-w-[420px] max-h-[94dvh] flex flex-col rounded-3xl border-4 border-amber-300 shadow-2xl overflow-hidden" style="background:#FDF8EC;">
          <!-- Top Header -->
          <div class="px-3 py-2 bg-gradient-to-r from-amber-200 via-orange-100 to-pink-100 border-b-2 border-dashed border-amber-300 flex items-center justify-between gap-1.5 shrink-0">
            <div class="min-w-0 flex items-center gap-1.5">
              <span class="text-sm font-black text-amber-950 truncate inline-flex items-center gap-1">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🛎️", "w-4 h-4 object-contain shrink-0") : "🛎️"}台灣美食小店長</span>
              <span class="px-2 py-0.5 rounded-full bg-white/90 border border-amber-300 text-[11px] font-black text-amber-900 whitespace-nowrap tabular-nums">${servedGuests} 位</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button id="btn-nmo-font" type="button" class="btn-detail-local-font sanrio-btn px-2 py-1 rounded-full border text-[11px] font-black ${fontBtnCls}">${fontLbl}</button>
              <button id="btn-nmo-close" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border-2 border-amber-300 text-[11px] font-black text-amber-900 whitespace-nowrap">休息一下</button>
            </div>
          </div>

          <!-- Body -->
          <div class="p-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
            <!-- 3-Layer Sanrio Pastel Food Truck Stage -->
            <div class="relative w-full aspect-[16/8.6] rounded-2xl overflow-hidden border-2 border-amber-200/90 shadow-sm bg-[#F8F3E6] select-none">
              <!-- Layer 1: 16:9 Cream Beret Food Truck Background (v6.24.0) -->
              <img loading="lazy" decoding="async" src="./assets/images/food/tw_food_truck_bg.webp?v=6.24.1" alt="台灣美食小餐車" class="absolute inset-0 w-full h-full object-cover object-center" />

              <!-- Rank Atmosphere Badge + Twinkling Fairy Lights -->
              <div class="absolute top-1.5 left-1.5 z-30 px-2 py-0.5 rounded-full border text-[10px] font-black shadow-2xs ${rank.cls}">${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml(rank.badge, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5") : rank.badge}</div>
              ${rank.tier >= 1 ? `<div class="absolute top-[33%] left-[37%] right-[35%] z-20 flex justify-between pointer-events-none text-[11px]"><span class="truck-fairy-twinkle">✨</span><span class="truck-fairy-twinkle" style="animation-delay:0.4s;">💛</span><span class="truck-fairy-twinkle" style="animation-delay:0.8s;">✨</span></div>` : ""}
              ${rank.tier >= 3 ? `<div class="absolute top-1.5 right-1.5 z-30 px-2 py-0.5 rounded-full border border-[#E5B85B] text-[#7A4A0A] text-[10px] font-black shadow" style="background:rgba(253,236,200,0.95);">👑 五星認證</div>` : ""}

              <!-- Layer 2A: Captain tucked cleanly inside service window (bottom clipped right at wooden sill 60.5%) -->
              <div class="absolute z-10 overflow-hidden pointer-events-none" style="left:43.5%; top:${captainId === "cinnamon" ? "32.5%" : "37%"}; width:18%; height:${captainId === "cinnamon" ? "28%" : "23.5%"};">
                <div id="truck-captain-wrap" class="relative w-full aspect-square ${solved ? "truck-captain-cheer" : "anim-hero-idle"}" style="margin-top:${captainId === "cinnamon" ? "0%" : "2%"};">
                  ${captainVisualHtml}
                </div>
              </div>

              <!-- Layer 2B: Guest standing on cobblestone right outside the truck with soft ground shadow -->
              <div id="truck-guest-wrap" class="absolute z-20 pointer-events-none ${servedOnTray.length === 0 ? "truck-guest-enter" : ""}" style="right:5%; bottom:7%; width:23%; aspect-ratio:1/1;">
                <div class="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[72%] h-[15%] rounded-full pointer-events-none" style="background:radial-gradient(ellipse at center, rgba(95,62,34,0.30) 0%, rgba(95,62,34,0) 74%);"></div>
                <div class="relative w-full h-full">${guestVisualHtml}</div>
                ${solved ? `<div class="absolute -top-3 left-1/2 -translate-x-1/2 text-base animate-bounce">${isFav ? "💖✨" : "💖"}</div>` : ""}
              </div>

              <!-- Layer 3: Warm Wooden Oval Serving Platter on counter sill (never covers Captain's face) -->
              ${servedOnTray.length ? `
                <div class="absolute z-30 pointer-events-none" style="left:56%; top:53%; transform:translateX(-50%);">
                  <div class="truck-serve-pop relative flex items-end justify-center gap-1 px-2.5 pt-1 pb-1.5 rounded-full border-2 border-[#B98249] shadow-md" style="background:linear-gradient(180deg,#F7E3C3 0%,#DFB37B 78%,#C89154 100%);">
                    <span class="absolute -top-2.5 right-1 text-[10px] animate-pulse">✨</span>
                    ${servedOnTray.map(sf => `
                      <div class="w-10 h-10 rounded-full bg-[#FFFDF7] p-0.5 flex items-center justify-center shadow-2xs">
                        <img loading="lazy" decoding="async" src="${escapeHtmlSafe(sf.image)}" alt="${escapeHtmlSafe(sf.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
                      </div>`).join("")}
                  </div>
                </div>` : ""}
            </div>

            <!-- Middle English Order Speech Bubble -->
            <div class="p-3 rounded-2xl bg-white border-2 ${isFav ? "border-pink-300" : "border-amber-200"} shadow-xs space-y-2">
              <div class="flex items-center justify-between gap-1.5 flex-wrap">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="text-xs font-black text-amber-900 truncate">${escapeHtmlSafe(guest.name)} 點餐中</span>
                  ${isFav ? `<span class="px-2 py-0.5 rounded-full bg-pink-100 border border-pink-300 text-pink-700 text-[10px] font-black whitespace-nowrap">💖 他的最愛</span>` : ""}
                  ${isComboOrder ? `<span class="px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-800 text-[10px] font-black whitespace-nowrap">🛍️ 外帶雙拼 ${Math.min(stepIdx + 1, 2)}/2</span>` : ""}
                </div>
                <button id="btn-nmo-listen-toggle" type="button" class="sanrio-btn px-2 py-0.5 rounded-full border text-[10.5px] font-black whitespace-nowrap inline-flex items-center gap-1 ${listeningMode ? "bg-[#E4E7FB] text-[#35308E] border-[#A3ADE8]" : "bg-stone-50 text-stone-600 border-stone-200"}">
                  ${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🎧", "w-3.5 h-3.5 object-contain shrink-0") : "🎧"}${listeningMode ? "聽力挑戰 ON" : "聽力挑戰"}
                </button>
              </div>

              <div class="dex-detail-phrase font-black text-stone-800 leading-snug">
                ${buildOrderTextHtml(curTarget)}
              </div>

              <div class="flex items-center gap-1.5 flex-wrap">
                <button id="btn-nmo-say" type="button" class="sanrio-btn h-8 px-3 rounded-full bg-[#E3F3FC] hover:bg-[#D0EAFA] border border-[#96CBEB] text-[#174A6B] text-xs font-black shadow-2xs flex items-center gap-1">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🔊", "w-4 h-4 object-contain") : "🔊"}聽點餐</button>
                <button id="btn-nmo-slow" type="button" class="sanrio-btn h-8 px-3 rounded-full bg-[#FFF0CC] hover:bg-[#FDE4AC] border border-[#E5C17B] text-[#7A4B0E] text-xs font-black shadow-2xs flex items-center gap-1">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🐢", "w-4 h-4 object-contain") : "🐢"}慢速聽</button>
                ${(listeningMode && !peekRevealed && !solved) ? `<button id="btn-nmo-peek" type="button" class="sanrio-btn h-8 px-2.5 rounded-full bg-pink-50 hover:bg-pink-100 border border-pink-300 text-pink-700 text-xs font-black">👀 偷看英文</button>` : ""}
              </div>
            </div>

            <!-- Feedback Banner -->
            <div id="nmo-fb" class="${solved ? "" : "hidden"} p-2.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-center space-y-1">
              ${solved ? `
                <div class="text-sm font-black text-emerald-800">“${escapeHtmlSafe(guest.cheerEn)}”</div>
                <div class="text-xs font-bold text-emerald-700">${escapeHtmlSafe(guest.cheerZh)}</div>
                <div class="text-[11px] font-bold text-stone-600">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("💡", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5") : "💡 "}${escapeHtmlSafe(curTarget.zh)}（${escapeHtmlSafe(curTarget.en)}）— ${escapeHtmlSafe(curTarget.note)}</div>
              ` : ""}
            </div>
            <div id="nmo-hint-fb" class="hidden p-2 rounded-xl bg-amber-50 border border-amber-200 text-center text-xs font-bold text-amber-900"></div>

            ${solved ? `<button id="btn-nmo-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FCE0EC] to-[#FFF0CC] hover:from-[#F9CDE0] hover:to-[#FDE4AC] border-2 border-[#E3A6B8] text-[#7A2B4C] text-sm font-black shadow-xs inline-flex items-center justify-center gap-1.5">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🛎️", "w-4 h-4 object-contain") : "🛎️"}招待下一位客人！</button>` : ""}

            <!-- Bottom 2x2 Serving Area -->
            <div class="grid grid-cols-2 gap-2">
              ${choices.map(c => {
                const alreadyServed = servedOnTray.some(sf => sf.id === c.id);
                return `
                  <button type="button" data-nmo-id="${c.id}" class="btn-nmo-pick sanrio-btn p-2.5 rounded-2xl border-2 text-center space-y-1.5 shadow-xs transition-all ${alreadyServed ? "bg-emerald-50 border-emerald-400 ring-2 ring-emerald-200" : "bg-[#FDF8EC] hover:bg-amber-50 border-[#EADDC0]"}">
                    <div class="w-[116px] h-[116px] sm:w-[132px] sm:h-[132px] mx-auto rounded-xl bg-[#FDF8EC] overflow-hidden flex items-center justify-center">
                      <img src="${escapeHtmlSafe(c.image)}" alt="${escapeHtmlSafe(c.zh)}" loading="lazy" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
                      <div style="display:none;" class="w-full h-full items-center justify-center text-4xl">${c.fallbackEmoji || "🍢"}</div>
                    </div>
                    <div class="nmo-choice-label font-black text-stone-800 break-words">${alreadyServed ? "✓ " : ""}${escapeHtmlSafe(c.zh)}</div>
                  </button>`;
              }).join("")}
            </div>
          </div>
        </div>`;

      ov.onclick = (ev) => { if (ev.target === ov) renderClosingSummary(); };
      ov.querySelector("#btn-nmo-close").onclick = () => { SFX.click(); renderClosingSummary(); };
      const fBtn = ov.querySelector("#btn-nmo-font");
      if (fBtn) fBtn.onclick = () => {
        SFX.click();
        const ns = (((typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0) + 1) % 3;
        if (typeof applyModalLocalFont === "function") applyModalLocalFont(ns);
      };
      const ltBtn = ov.querySelector("#btn-nmo-listen-toggle");
      if (ltBtn) ltBtn.onclick = () => {
        SFX.click();
        listeningMode = !listeningMode;
        peekRevealed = false;
        paint();
      };
      const pkBtn = ov.querySelector("#btn-nmo-peek");
      if (pkBtn) pkBtn.onclick = () => {
        SFX.click();
        peekRevealed = true;
        paint();
      };
      const sayBtn = ov.querySelector("#btn-nmo-say");
      const slowBtn = ov.querySelector("#btn-nmo-slow");
      const speakPhrase = curTarget.phraseEn || curTarget.en;
      if (sayBtn) sayBtn.onclick = () => {
        if (typeof flashSpeakBtn === "function") flashSpeakBtn(sayBtn, 1800);
        if (typeof speakText === "function") speakText(speakPhrase, "en-US", 0.88);
      };
      if (slowBtn) slowBtn.onclick = () => {
        if (typeof flashSpeakBtn === "function") flashSpeakBtn(slowBtn, 2500);
        if (typeof speakSlow === "function") speakSlow(curTarget.en);
      };
      const nxtBtn = ov.querySelector("#btn-nmo-next");
      if (nxtBtn) nxtBtn.onclick = () => { SFX.click(); renderOrder(); };

      ov.querySelectorAll(".btn-nmo-pick").forEach(btn => btn.onclick = () => {
        if (solved) return;
        const pid = btn.getAttribute("data-nmo-id");
        if (servedOnTray.some(sf => sf.id === pid)) return;
        if (pid === curTarget.id) {
          servedOnTray.push(curTarget);
          servedFoodsMap.set(curTarget.id, curTarget);
          peekRevealed = false;
          if (stepIdx + 1 < targets.length) {
            stepIdx += 1;
            SFX.click();
            paint();
          } else {
            solved = true;
            servedGuests += 1;
            SFX.win();
            if (typeof confetti === "function") {
              confetti({ particleCount: isFav ? 70 : 45, spread: 68, origin: { y: 0.52 } });
            }
            paint();
          }
        } else {
          if (typeof SFX.petBoop === "function") SFX.petBoop();
          btn.classList.add("opacity-55", "border-rose-300");
          const pickedObj = choices.find(x => x.id === pid);
          const hintEl = ov.querySelector("#nmo-hint-fb");
          if (hintEl) {
            hintEl.classList.remove("hidden");
            hintEl.innerHTML = `😄 哇，<strong>${escapeHtmlSafe(pickedObj ? pickedObj.zh : "")}</strong>也很香呢！不過我點的是這道喔：${escapeHtmlSafe(curTarget.note)}`;
          }
        }
      });
    };

    paint();
  };

  renderOrder();
}

async function openEnglishDojoModal(stageNumOrTab = 1, keepStep = false) {
  if (!_dojoPortalGrade && typeof MODULAR_GRADES !== "undefined" && MODULAR_GRADES.has(CLOUD_GRADE)) {
    const hasEnLes = Array.isArray(STAGES) && STAGES.some(s => s && s.subject === "英文" && s.lesson);
    if (!hasEnLes && typeof ensureSubjectBankLoaded === "function") {
      await ensureSubjectBankLoaded(CLOUD_GRADE, "英文");
    }
  }
  const dj = ensureEnglishDojoState();
  const activeGrade = _dojoPortalGrade || CLOUD_GRADE;
  const sourceStages = (_dojoPortalGrade && _dojoGradeStageCache[_dojoPortalGrade]) ? _dojoGradeStageCache[_dojoPortalGrade] : (STAGES || []);
  const enStages = sourceStages.filter(s => s.subject === "英文" && s.lesson && Number(s.stageNum) >= 1 && Number(s.stageNum) <= 6)
    .sort((a, b) => Number(a.stageNum) - Number(b.stageNum));

  if (!enStages.length) {
    showModal("🏫 星光英文練功房", `<div class="p-4 text-center text-sm font-bold text-stone-600">正在載入英文練功房教材，請稍候再試一次喔！</div>`, false, { closeLabel: "← 挑戰", focusBackdrop: true, onClose: () => { _dojoPortalGrade = ""; openSpecialHubModal(); }, extraBtn: { label: "🏡 回小屋", onClick: () => { _dojoPortalGrade = ""; openShopAndCottageModal(); } } });
    return;
  }

  const isDex1000Tab = (stageNumOrTab === "dex1000");
  const isPocketTab = (stageNumOrTab === "pocket");
  if (isDex1000Tab && ((!Array.isArray(window.SANRIO_EN_VOCAB_1000) && typeof loadEnVocab1000Bank === "function") || (!Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX) && typeof loadTaiwanFoodPokedexBank === "function"))) {
    showModal("📘 國小 1000 單字圖鑑", `
      <div class="py-10 text-center space-y-2.5">
        <div class="w-16 h-16 mx-auto rounded-full bg-amber-50 border-2 border-amber-300 overflow-hidden animate-bounce"><img decoding="sync" src="${ASSETS.pet_hood_dog}" alt="小汪" class="w-full h-full object-contain p-1" /></div>
        <div class="text-sm font-black text-amber-900">正在打開國小 1000 單字圖鑑＆台灣美食圖鑑…</div>
      </div>
    `, false, { closeLabel: "← 挑戰", focusBackdrop: true, onClose: () => { _dojoPortalGrade = ""; openSpecialHubModal(); } });
    if (!Array.isArray(window.SANRIO_EN_VOCAB_1000) && typeof loadEnVocab1000Bank === "function") await loadEnVocab1000Bank();
    if (!Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX) && typeof loadTaiwanFoodPokedexBank === "function") await loadTaiwanFoodPokedexBank();
  }
  if (isDex1000Tab && typeof migrateTwFoodLegacyMastery === "function") migrateTwFoodLegacyMastery();
  const activeSt = isPocketTab ? enStages[0] : (enStages.find(s => Number(s.stageNum) === Number(stageNumOrTab)) || enStages[0]);
  if (!keepStep && !isPocketTab) {
    _dojoStepTab = "cards";
    _dojoCardIdx = 0;
    _dojoMiniMode = "none";
    _dojoSwapIdx = 0;
    _dojoPeeked = false;
    _dojoHeardThisRender = false;
    _dojoVocabDeck = "core";
  }

  const gMeta = getGradeMeta(activeGrade);
  const mainMeta = getGradeMeta(CLOUD_GRADE);
  const gNum = Number(gMeta.num) || 3;
  const gLabel = gMeta.label;
  const isLowGrade = gNum <= 2;
  const cardViewNow = _dojoCardView === "auto" ? "single" : _dojoCardView;
  const remDaily = Math.max(0, 2 - (dj.dailyReward.count || 0));

  // Cross-grade Starry Magic Portal Ticket (never shows lower grade label, open for G2-G6!)
  const allPortals = [
    { g: "G1", label: "🔤 音素魔法屋", desc: "26字母發音" },
    { g: "G2", label: "🎯 拼讀衝刺營", desc: "短母音拼字" },
    { g: "G3", label: "⚡ 時態冒險館", desc: "生活與過去式" }
  ];
  const portals = allPortals.filter(p => Number(p.g.slice(1)) < Number(mainMeta.num || 4));
  const activePortalObj = _dojoPortalGrade ? allPortals.find(p => p.g === _dojoPortalGrade) : null;
  const shortGLabel = String(gLabel || "").replace(/^國小/, "");
  const modalHeaderTitle = isDex1000Tab
    ? "📘 國小 1000 單字圖鑑"
    : (activePortalObj
      ? activePortalObj.label
      : `🏫 英文練功房｜${shortGLabel}`);
  const portalBar = portals.length ? `
    <div class="p-2.5 rounded-2xl bg-gradient-to-r from-indigo-100 via-purple-50 to-pink-100 border-2 border-indigo-300 shadow-xs space-y-1.5">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <span class="text-xs font-black text-indigo-900">✨ 汪汪星光特訓門・免費解鎖神功！</span>
        ${_dojoPortalGrade ? `<button data-portal-g="" class="btn-dojo-portal sanrio-btn px-2.5 py-0.5 rounded-full bg-[#FAD9E6] text-[#7A1F42] text-[11px] font-black shadow-xs border border-[#E49BB2]">↩️ 回主線關卡</button>` : ""}
      </div>
      <div class="grid grid-cols-${Math.min(3, portals.length)} gap-1.5">
        ${portals.map(p => `<button data-portal-g="${p.g}" class="btn-dojo-portal sanrio-btn py-1.5 px-2 rounded-xl border-2 text-center ${_dojoPortalGrade === p.g ? "bg-[#E2E7FF] border-[#96A2EA] text-[#28357A] shadow-sm" : "bg-white/95 border-indigo-200 text-indigo-900 hover:bg-indigo-50"}"><div class="text-[11px] font-black leading-tight">${p.label}</div><div class="text-[9px] font-bold ${_dojoPortalGrade === p.g ? "text-[#3B4B96]" : "text-stone-500"} mt-0.5">${p.desc}</div></button>`).join("")}
      </div>
    </div>` : "";

  const unitPills = enStages.map(st => {
    const b = getDojoTreeBadge(activeGrade, st.id);
    const active = st.id === activeSt.id;
    return `<button data-dojo-unit="${st.stageNum}" class="dojo-unit-btn sanrio-btn px-1.5 py-1.5 rounded-xl border-2 text-center leading-tight ${active ? "bg-[#D7EFFA] border-[#7DBBE0] text-[#1A5478] shadow-sm" : "bg-white border-sky-200 text-sky-900 hover:bg-sky-50"}">
      <div class="text-[10px] font-black ${active ? "text-[#1A5478]" : "text-sky-600"}">${b.icon} 第 ${st.stageNum} 關</div>
      <div class="text-[11px] font-black truncate mt-0.5">${escapeHtmlSafe(st.short)}</div>
    </button>`;
  }).join("");

  let bodyHtml = "";
  if (isDex1000Tab) {
    const all1000 = Array.isArray(window.SANRIO_EN_VOCAB_1000) ? window.SANRIO_EN_VOCAB_1000 : [];
    const masteredSet = new Set(dj.mastered1000 || []);
    const pocketSet = new Set((dj.pocket || []).map(x => x && x.en));
    const masteredTotal = all1000.filter(r => masteredSet.has(r[0])).length;
    const pctTotal = all1000.length ? Math.round((masteredTotal / all1000.length) * 100) : 0;

    const pupName = (state && state.miniPetNames && state.miniPetNames["pet_hood_dog"]) || "戴帽小汪";
    const pupQuotes = [
      `哇～珍珠奶茶、臭豆腐、蚵仔煎都好香喔！點喇叭唸給${pupName}聽吧！`,
      `汪嗚～台灣夜市的小吃天下第一，我們一起把英文名字通通學會吧！`,
      `吃飽飽才有力氣冒險！要不要一起玩一局台灣小吃小挑戰呢？`
    ];
    const pupQuoteNow = pupQuotes[(window._pupFoodieQuoteIdx || 0) % pupQuotes.length];

    const tierTabs = [
      { key: "1", icon: "⭐", label: "核心300", cnt: all1000.filter(r => r[3] === 1).length },
      { key: "3", icon: "🍢", label: "台灣小吃", cnt: all1000.filter(r => r[3] === 3).length },
      { key: "2", icon: "📚", label: "必學1000", cnt: all1000.filter(r => r[3] === 2).length },
      { key: "all", icon: "🌐", label: "全部", cnt: all1000.length }
    ];

    const tierPool = _dojoDexTier === "all"
      ? all1000
      : all1000.filter(r => String(r[3]) === _dojoDexTier);

    const catsInTier = Array.from(new Set(tierPool.map(r => r[2]).filter(Boolean)));
    if (_dojoDexCat && !catsInTier.includes(_dojoDexCat)) _dojoDexCat = "";

    const qLow = _dojoDexQuery.trim().toLowerCase();
    const filtered1000 = tierPool.filter(r => {
      if (_dojoDexCat && r[2] !== _dojoDexCat) return false;
      if (_dojoDexOnlyTodo && masteredSet.has(r[0])) return false;
      if (qLow && !r[0].toLowerCase().includes(qLow) && !r[1].toLowerCase().includes(qLow) && !r[2].toLowerCase().includes(qLow)) return false;
      return true;
    });

    const twFoodsAll = Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX) ? window.SANRIO_TAIWAN_FOOD_POKEDEX : [];
    const twPass = ensureTwFoodPassport();
    const twTitle = getTwFoodPassportTitle(twPass.eaten.length);
    const foodieBanner = _dojoDexTier === "3" ? `
      <div class="p-3 rounded-2xl bg-gradient-to-r from-amber-100 via-orange-50 to-pink-100 border-2 border-amber-300 shadow-xs space-y-2">
        <div class="flex items-center gap-2.5">
          <button id="btn-dex-pup-boop" type="button" class="w-14 h-14 rounded-2xl bg-white border-2 border-amber-300 p-1 shrink-0 shadow-xs active:scale-90 transition-transform" title="點點${escapeHtmlSafe(pupName)}！">
            <img decoding="sync" src="${ASSETS.pet_hood_dog}" alt="${escapeHtmlSafe(pupName)}" class="w-full h-full object-contain sprite-cutout" />
          </button>
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center justify-between gap-1 flex-wrap">
              <span class="text-xs font-black text-amber-950">🐾 ${escapeHtmlSafe(pupName)}的台灣美食圖鑑</span>
              <span class="px-2 py-0.5 rounded-full bg-white border border-amber-300 text-[10px] font-black text-amber-900">${twTitle}</span>
            </div>
            <div id="dex-pup-bubble" class="text-[11px] font-bold text-stone-700 leading-snug">${escapeHtmlSafe(pupQuoteNow)}</div>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2 pt-1 border-t border-amber-200/80 flex-wrap">
          <span class="text-[11px] font-black text-amber-900">😋 吃貨護照：已吃過 ${twPass.eaten.length}/${twFoodsAll.length}・想吃 ${twPass.want.length}</span>
          <div class="flex items-center gap-1.5 flex-wrap">
            <button id="btn-dex-open-costumes" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-900 text-[11px] font-black shadow-2xs whitespace-nowrap">👘 文化服飾圖鑑</button>
            <button id="btn-dex-nightmarket-game" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-gradient-to-r from-[#FAD9E6] to-[#FCE0A8] text-[#7A1F42] text-[11px] font-black shadow-xs whitespace-nowrap border border-[#E49BB2]">🛎️ 台灣美食小店長</button>
          </div>
        </div>
      </div>` : "";

    const catOpts = [
      { val: "", lbl: `📚 全部主題（${tierPool.length}字）` },
      ...catsInTier.map(c => ({ val: c, lbl: `${c}（${tierPool.filter(r => r[2] === c).length}字）` }))
    ];
    const catSelectHtml = (_dojoDexTier !== "3" && catsInTier.length > 1) ? `
      <div class="flex items-center gap-1.5">
        <button id="btn-dex-cat-prev" type="button" aria-label="上一個主題" class="sanrio-btn shrink-0 w-8 h-8 rounded-xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 text-sky-800 text-xs font-black flex items-center justify-center">◀</button>
        <select id="sel-dex-cat" aria-label="選擇主題分類" class="flex-1 min-w-0 h-8 px-2.5 rounded-xl border-2 border-sky-200 bg-white text-xs font-black text-sky-900 focus:border-sky-400 outline-none">
          ${catOpts.map(o => `<option value="${escapeHtmlSafe(o.val)}" ${_dojoDexCat === o.val ? "selected" : ""}>${escapeHtmlSafe(o.lbl)}</option>`).join("")}
        </select>
        <button id="btn-dex-cat-next" type="button" aria-label="下一個主題" class="sanrio-btn shrink-0 w-8 h-8 rounded-xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 text-sky-800 text-xs font-black flex items-center justify-center">▶</button>
      </div>` : "";

    const twSubOpts = (_dojoDexTier === "3" && twFoodsAll.length) ? [
      { id: "all", lbl: `🍢 全部美食（${twFoodsAll.length}道）` },
      { id: "main_dishes", lbl: "🍚 主食小吃（10道）" },
      { id: "night_market", lbl: "🍢 夜市點心（13道）" },
      { id: "breakfast_dessert", lbl: "🧋 早餐甜點（11道）" },
      { id: "eaten", lbl: `😋 我吃過（${twPass.eaten.length}道）` },
      { id: "want", lbl: `🤤 好想吃（${twPass.want.length}道）` }
    ] : [];
    const twSubSelectHtml = twSubOpts.length ? `
      <div class="flex items-center gap-1.5">
        <button id="btn-twf-sub-prev" type="button" aria-label="上一個美食分類" class="sanrio-btn shrink-0 w-8 h-8 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-900 text-xs font-black flex items-center justify-center">◀</button>
        <select id="sel-twf-sub" aria-label="選擇台灣美食分類" class="flex-1 min-w-0 h-8 px-2.5 rounded-xl border-2 border-amber-300 bg-white text-xs font-black text-amber-950 focus:border-amber-500 outline-none">
          ${twSubOpts.map(p => `<option value="${escapeHtmlSafe(p.id)}" ${_twFoodSubCat === p.id ? "selected" : ""}>${escapeHtmlSafe(p.lbl)}</option>`).join("")}
        </select>
        <button id="btn-twf-sub-next" type="button" aria-label="下一個美食分類" class="sanrio-btn shrink-0 w-8 h-8 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-900 text-xs font-black flex items-center justify-center">▶</button>
      </div>` : "";

    window._buildDex1000ResultsHtml = () => {
      const qLowCur = _dojoDexQuery.trim().toLowerCase();
      const curMasteredSet = new Set(dj.mastered1000 || []);
      const curPocketSet = new Set((dj.pocket || []).map(x => x && x.en));
      const curFiltered = tierPool.filter(r => {
        if (_dojoDexCat && r[2] !== _dojoDexCat) return false;
        if (_dojoDexOnlyTodo && curMasteredSet.has(r[0])) return false;
        if (qLowCur && !r[0].toLowerCase().includes(qLowCur) && !r[1].toLowerCase().includes(qLowCur) && !r[2].toLowerCase().includes(qLowCur)) return false;
        return true;
      });
      const curShown = curFiltered.slice(0, _dojoDexLimit);
      const isTwView = (_dojoDexTier === "3" && twFoodsAll.length > 0);
      const twFiltered = isTwView ? twFoodsAll.filter(item => {
        if (_twFoodSubCat === "eaten" && !twPass.eaten.includes(item.id)) return false;
        else if (_twFoodSubCat === "want" && !twPass.want.includes(item.id)) return false;
        else if (_twFoodSubCat !== "all" && _twFoodSubCat !== "eaten" && _twFoodSubCat !== "want" && item.category !== _twFoodSubCat) return false;
        if (qLowCur && !item.en.toLowerCase().includes(qLowCur) && !item.zh.toLowerCase().includes(qLowCur) && !item.note.toLowerCase().includes(qLowCur)) return false;
        return true;
      }) : [];

      const statusBar = isTwView ? `
        <div class="flex items-center justify-between gap-2 px-0.5">
          <span class="text-[11px] font-black text-stone-600">顯示 ${twFiltered.length} / ${twFoodsAll.length} 道美食</span>
          <span class="text-[10.5px] font-bold text-amber-700">點卡片看介紹與發音</span>
        </div>` : `
        <div class="flex items-center justify-between gap-2 px-0.5">
          <span class="text-[11px] font-black text-stone-600">顯示 ${curShown.length} / ${curFiltered.length} 個單字</span>
          <button id="btn-dex-toggle-todo" type="button" class="px-2.5 py-0.5 rounded-full text-[11px] font-black border ${_dojoDexOnlyTodo ? "bg-[#D3F1E5] text-[#154F3B] border-[#76C2A5]" : "bg-white text-stone-600 border-stone-300"}">${_dojoDexOnlyTodo ? "✅ 只看未點亮" : "○ 顯示全部"}</button>
        </div>`;

      const listHtml = isTwView ? (twFiltered.length === 0 ? `
        <div class="p-6 rounded-2xl bg-amber-50 border-2 border-amber-200 text-center space-y-1.5">
          <img src="${ASSETS.iconModalFoodSearch}" alt="美食搜尋" decoding="sync" class="w-16 h-16 mx-auto object-contain drop-shadow-sm" />
          <div class="text-sm font-black text-amber-900">這個分類還沒有美食喔！</div>
          <div class="text-xs font-bold text-stone-500">點點美食圖片就能蓋上「😋 我吃過」或「🤤 好想吃」印章！</div>
        </div>` : `
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
          ${twFiltered.map(item => {
            const isE = twPass.eaten.includes(item.id);
            const isW = twPass.want.includes(item.id);
            return `
              <button type="button" data-open-twf="${item.id}" class="btn-open-twf sanrio-btn p-2 rounded-2xl border-2 ${isE ? "border-emerald-300 bg-emerald-50/40" : "border-[#F3E9D2] bg-[#FDF8EC]"} text-center space-y-1.5 shadow-2xs relative">
                ${isE ? `<span class="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-[#D6F3E6] text-[#16543E] text-[9.5px] font-black shadow-xs border border-[#79C7A6]">😋吃過</span>` : (isW ? `<span class="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[9.5px] font-black shadow-xs">🤤想吃</span>` : "")}
                <div class="w-full aspect-square max-h-[124px] mx-auto rounded-xl bg-[#FDF8EC] overflow-hidden flex items-center justify-center">
                  <img src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" decoding="async" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
                  <div style="display:none;" class="w-full h-full items-center justify-center text-5xl">${item.fallbackEmoji || "🍢"}</div>
                </div>
                <div class="space-y-0.5">
                  <div class="text-xs sm:text-sm font-black text-stone-800 truncate">${escapeHtmlSafe(item.zh)}</div>
                  <div class="text-[10.5px] font-bold text-amber-800 truncate">${escapeHtmlSafe(item.en)}</div>
                </div>
              </button>`;
          }).join("")}
        </div>`) : (curShown.length === 0 ? `
        <div class="p-6 rounded-2xl bg-amber-50 border-2 border-amber-200 text-center space-y-1.5">
          <img src="${ASSETS.iconModalVocabSearch}" alt="單字搜尋" decoding="sync" class="w-16 h-16 mx-auto object-contain drop-shadow-sm" />
          <div class="text-sm font-black text-amber-900">沒有找到符合的單字喔！</div>
          <div class="text-xs font-bold text-stone-500">試試切換其他主題或清除搜尋關鍵字吧～</div>
        </div>` : `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${curShown.map(r => {
            const [en, zh, cat, tierN, icon] = r;
            const isM = curMasteredSet.has(en);
            const isP = curPocketSet.has(en);
            const twMatch = (typeof window.findTaiwanFoodByEn === "function") ? window.findTaiwanFoodByEn(en) : null;
            const tBadge = tierN === 3
              ? `<span class="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9.5px] font-black">🍢小吃</span>`
              : (tierN === 1
                ? `<span class="px-1.5 py-0.5 rounded-full bg-pink-100 text-pink-700 text-[9.5px] font-black">⭐核心</span>`
                : `<span class="px-1.5 py-0.5 rounded-full bg-sky-100 text-sky-700 text-[9.5px] font-black">📚1000</span>`);
            return `
              <div class="p-2.5 rounded-2xl border-2 transition-all ${isM ? "bg-emerald-50/70 border-emerald-300" : "bg-white border-sky-200"} flex flex-col justify-between gap-2 shadow-2xs">
                <div class="flex items-start justify-between gap-1.5">
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-1 flex-wrap">
                      <span class="text-base leading-none">${icon || "🔤"}</span>
                      <span class="text-base font-black text-stone-800 break-words">${escapeHtmlSafe(en)}</span>
                    </div>
                    <div class="text-xs font-bold text-stone-600 mt-0.5">${escapeHtmlSafe(zh)}</div>
                  </div>
                  <div class="flex flex-col items-end gap-1 shrink-0">
                    ${twMatch ? `<button type="button" data-open-twf="${twMatch.id}" class="btn-open-twf min-w-[32px] min-h-[32px] px-2 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-[10.5px] font-black shadow-2xs">🍢 圖鑑</button>` : tBadge}
                    <span class="text-[9.5px] font-bold text-stone-400">${escapeHtmlSafe(cat)}</span>
                  </div>
                </div>
                <div class="flex items-center justify-between gap-2 pt-1 border-t border-stone-100">
                  <div class="flex items-center gap-1.5">
                    <button type="button" data-dojo-say="${escapeHtmlSafe(en)}" data-rate="0.92" class="btn-dojo-say px-2.5 py-1 rounded-full bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-900 text-xs font-black">🔊</button>
                    <button type="button" data-dojo-say="${escapeHtmlSafe(en)}" data-rate="0.48" class="btn-dojo-say px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black">🐢</button>
                  </div>
                  <div class="flex items-center gap-1">
                    <button type="button" data-dex-master="${escapeHtmlSafe(en)}" class="btn-dex-master px-2.5 py-1 rounded-full text-[11px] font-black border ${isM ? "bg-[#D3F1E5] text-[#154F3B] border-[#76C2A5]" : "bg-white text-stone-600 border-stone-300 hover:bg-emerald-50"}">${isM ? "✅ 我會了" : "○ 我會了"}</button>
                    <button type="button" data-dex-pocket="${escapeHtmlSafe(en)}" class="btn-dex-pocket px-2 py-1 rounded-full text-[11px] font-black border ${isP ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-white text-amber-800 border-amber-300 hover:bg-amber-50"}" title="收進英語小口袋">${isP ? "🎒" : "⭐"}</button>
                  </div>
                </div>
              </div>`;
          }).join("")}
        </div>`);

      const moreBtn = (!isTwView && curFiltered.length > _dojoDexLimit) ? `
        <button id="btn-dex-load-more" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-900 text-xs font-black">⬇️ 顯示更多單字（還有 ${curFiltered.length - _dojoDexLimit} 字）</button>` : "";

      return `${statusBar}${listHtml}${moreBtn}`;
    };

    bodyHtml = `
      <div class="space-y-2">
        <!-- Compact Positive Collection Progress + Pocket shortcut -->
        <div class="px-2.5 py-1.5 rounded-2xl bg-gradient-to-r from-emerald-50 via-white to-amber-50 border-2 border-emerald-200 space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11.5px] font-black text-emerald-900 truncate">🏆 我會了：${masteredTotal} / ${all1000.length} 字（${pctTotal}%）</span>
            <button id="btn-dex-open-pocket" type="button" class="sanrio-btn shrink-0 px-2.5 py-0.5 rounded-full bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-[11px] font-black whitespace-nowrap">🎒 小口袋(${(dj.pocket || []).length}/20)</button>
          </div>
          <div class="w-full h-1.5 rounded-full bg-white border border-emerald-200 overflow-hidden">
            <div class="h-full bg-gradient-to-r from-emerald-400 to-[#D6F3E6] transition-all" style="width:${pctTotal}%"></div>
          </div>
        </div>

        ${_dojoDexNotice ? `
          <div class="p-2 rounded-2xl bg-amber-100 border-2 border-amber-400 text-xs font-black text-amber-950 flex items-center justify-between gap-2">
            <span>${escapeHtmlSafe(_dojoDexNotice)}</span>
            <button id="btn-dex-dismiss-notice" type="button" class="px-2 py-0.5 rounded-full bg-white text-amber-900 text-[11px]">好喔</button>
          </div>` : ""}

        <!-- 4 Tier Tabs (compact height) -->
        <div class="grid grid-cols-4 gap-1">
          ${tierTabs.map(t => `
            <button type="button" data-dex-tier="${t.key}" class="btn-dex-tier sanrio-btn py-1 px-1 rounded-xl border-2 text-center ${_dojoDexTier === t.key ? "bg-[#FAD9E6] border-[#E49BB2] text-[#7A1F42] shadow-xs" : "bg-white border-pink-200 text-stone-700 hover:bg-pink-50"}">
              <div class="text-[11px] font-black leading-tight">${t.icon} ${t.label}</div>
              <div class="text-[9px] font-bold ${_dojoDexTier === t.key ? "text-[#7A1F42]" : "text-stone-400"}">${t.cnt}字</div>
            </button>`).join("")}
        </div>

        ${foodieBanner}
        ${catSelectHtml}
        ${twSubSelectHtml}

        <!-- Search (IME-safe: never destroyed on keystroke) + Instant 5-Q Play -->
        <div class="flex items-center gap-1.5">
          <div class="relative flex-1 min-w-0">
            <input id="inp-dex1000-q" type="text" value="${escapeHtmlSafe(_dojoDexQuery)}" placeholder="搜尋英文或中文（如：pearl、珍珠）" class="w-full pl-3 pr-7 py-1.5 rounded-xl border-2 border-sky-200 text-xs font-bold text-stone-800 bg-white focus:border-sky-400 outline-none" />
            <button id="btn-dex1000-clr" type="button" class="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-black text-stone-400 hover:text-stone-600 ${_dojoDexQuery ? "" : "hidden"}">✕</button>
          </div>
          <button id="btn-dex-play-now" type="button" class="sanrio-btn shrink-0 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FAD9E6] to-amber-400 text-[#7A1F42] text-xs font-black shadow-xs whitespace-nowrap border border-[#E49BB2]">🎮 隨手玩</button>
        </div>

        <div id="dex1000-results-area" class="space-y-2">
          ${window._buildDex1000ResultsHtml()}
        </div>
      </div>`;
  } else if (isPocketTab) {
    if (!dj.pocket.length) {
      bodyHtml = `<div class="p-6 rounded-2xl bg-amber-50/80 border-2 border-amber-200 text-center space-y-2">
        <img src="${ASSETS.iconModalBook}" alt="生字小口袋" decoding="sync" class="w-16 h-16 mx-auto object-contain drop-shadow-sm" />
        <div class="text-sm font-black text-amber-900">生字小口袋目前是空的喔！</div>
        <div class="text-xs font-bold text-stone-600 leading-relaxed">在字卡右上角點一下「☆ 收進口袋」，覺得還不熟的單字就會收進來陪你複習！</div>
      </div>`;
    } else {
      bodyHtml = `<div class="space-y-2.5">
        <div class="text-xs font-black text-amber-900">⭐ 我的生字小口袋（共 ${dj.pocket.length} 字，點喇叭複習！）</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${dj.pocket.map((w, idx) => `
            <div class="p-3 rounded-2xl bg-white border-2 border-amber-200 flex items-center justify-between gap-2 shadow-xs">
              <div class="min-w-0 flex-1">
                <div class="text-base font-black text-stone-800">${w.icon || "🔤"} <span class="text-sky-600">${escapeHtmlSafe(w.onset || "")}</span><span class="text-rose-500">${escapeHtmlSafe(w.rime || w.en)}</span></div>
                <div class="text-xs font-bold text-stone-600 mt-0.5">${escapeHtmlSafe(w.zh)}</div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button data-dojo-say="${escapeHtmlSafe(w.en)}" data-rate="0.9" class="btn-dojo-say px-2.5 py-1 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black">🔊</button>
                <button data-dojo-say="${escapeHtmlSafe(w.en)}" data-rate="0.48" class="btn-dojo-say px-2.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-black">🐢</button>
                <button data-pocket-del="${idx}" class="btn-pocket-del px-2 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-xs font-black">✕</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>`;
    }
  } else {
    const les = activeSt.lesson;
    const coreVocab = les.vocab || [];
    const extraVocab = les.extraVocab || [];
    const hasExtraDeck = extraVocab.length > 0;
    if (!hasExtraDeck) _dojoVocabDeck = "core";
    const vocabList = (_dojoVocabDeck === "extra" && hasExtraDeck) ? extraVocab : coreVocab;
    const badge = getDojoTreeBadge(activeGrade, activeSt.id);
    const clears = dj.progress[`${activeGrade}_${activeSt.id}`] || 0;
    const pocketSet = new Set(dj.pocket.map(x => x.en));
    const spokenArr = Array.isArray(dj.spokenWords) ? dj.spokenWords : (dj.spokenWords = []);
    const spokenSet = new Set(spokenArr);
    const unitSpokenCnt = vocabList.filter(v => spokenSet.has(v.en)).length;
    const spokenPct = vocabList.length ? Math.round((unitSpokenCnt / vocabList.length) * 100) : 0;

    const stepTabBtn = (key, label) => `<button data-dojo-step="${key}" class="btn-dojo-step sanrio-btn flex-1 py-2 px-1.5 rounded-xl border-2 text-xs font-black whitespace-nowrap ${_dojoStepTab === key ? "bg-[#FAD9E6] border-[#E49BB2] text-[#7A1F42] shadow-sm" : "bg-white border-pink-200 text-pink-800 hover:bg-pink-50"}">${label}</button>`;
    const stepBar = `
    <div class="flex items-center gap-1.5">
      <div class="grid grid-cols-3 gap-1 flex-1 min-w-0">${stepTabBtn("cards", "① 字卡發音")}${stepTabBtn("theater", "② 劇場文法")}${stepTabBtn("warmup", "③ 暖身3題")}</div>
      <button id="btn-dojo-open-magic-pocket" type="button" class="sanrio-btn shrink-0 px-2.5 py-2 rounded-xl bg-[#FDECC8] hover:bg-[#FCE0A8] border-2 border-[#E5B85B] text-[#7A4A0A] text-[11px] font-black shadow-xs whitespace-nowrap">🎒 口袋(${(dj.pocket || []).length})</button>
    </div>`;

    let tabContent = "";
    if (_dojoStepTab === "cards") {
      const safeIdx = Math.max(0, Math.min(vocabList.length - 1, _dojoCardIdx));
      _dojoCardIdx = safeIdx;

      const unitTargetChunks = (les.phonicsPills || []).map(pg => String(pg.group || "").replace(/[^a-zA-Z]/g, "").toLowerCase()).filter(c => c.length >= 2);
      const renderWordColor = (v) => {
        if (isLowGrade) {
          if (v.onset && v.rime && (v.onset + v.rime).toLowerCase() === v.en.toLowerCase()) {
            return `<span class="text-sky-600">${escapeHtmlSafe(v.onset)}</span><span class="text-rose-500">${escapeHtmlSafe(v.rime)}</span>`;
          }
          return `<span class="text-sky-700">${escapeHtmlSafe(v.en)}</span>`;
        }
        // G3-G6: highlight target unit phonics chunk inside word; otherwise clean deep-indigo text
        const wLow = v.en.toLowerCase();
        for (const ch of unitTargetChunks) {
          const pos = wLow.indexOf(ch);
          if (pos >= 0) {
            return `<span class="text-stone-800">${escapeHtmlSafe(v.en.slice(0, pos))}</span><span class="text-rose-600 bg-amber-100 px-0.5 rounded">${escapeHtmlSafe(v.en.slice(pos, pos + ch.length))}</span><span class="text-stone-800">${escapeHtmlSafe(v.en.slice(pos + ch.length))}</span>`;
          }
        }
        return `<span class="text-sky-900">${escapeHtmlSafe(v.en)}</span>`;
      };
      const DOJO_SYLLABLE_MAP = {
        sunglasses: ["sun", "glass", "es"], basketball: ["bas", "ket", "ball"], watermelon: ["wa", "ter", "mel", "on"],
        supermarket: ["su", "per", "mar", "ket"], astronaut: ["as", "tro", "naut"], chocolate: ["choc", "o", "late"],
        butterfly: ["but", "ter", "fly"], tomorrow: ["to", "mor", "row"], elephant: ["el", "e", "phant"],
        hamburger: ["ham", "bur", "ger"], sandwich: ["sand", "wich"], pineapple: ["pine", "ap", "ple"],
        strawberry: ["straw", "ber", "ry"], classroom: ["class", "room"], playground: ["play", "ground"],
        homework: ["home", "work"], backpack: ["back", "pack"], notebook: ["note", "book"],
        bathroom: ["bath", "room"], bedroom: ["bed", "room"], birthday: ["birth", "day"],
        weekend: ["week", "end"], afternoon: ["af", "ter", "noon"], vegetables: ["veg", "e", "ta", "bles"],
        delicious: ["de", "li", "cious"], exciting: ["ex", "cit", "ing"], favorite: ["fa", "vor", "ite"],
        umbrella: ["um", "brel", "la"], hospital: ["hos", "pi", "tal"], library: ["li", "brar", "y"],
        restaurant: ["res", "tau", "rant"], museum: ["mu", "se", "um"], mountain: ["moun", "tain"],
        computer: ["com", "pu", "ter"], telephone: ["tel", "e", "phone"], television: ["tel", "e", "vi", "sion"],
        dictionary: ["dic", "tio", "nar", "y"], grandfather: ["grand", "fa", "ther"], grandmother: ["grand", "moth", "er"],
        firefighter: ["fire", "fight", "er"], police: ["po", "lice"], science: ["sci", "ence"],
        beautiful: ["beau", "ti", "ful"], wonderful: ["won", "der", "ful"], important: ["im", "por", "tant"],
        different: ["dif", "fer", "ent"], interesting: ["in", "ter", "est", "ing"], comfortable: ["com", "fort", "a", "ble"],
        temperature: ["tem", "per", "a", "ture"], adventure: ["ad", "ven", "ture"], flashlight: ["flash", "light"],
        sleepingbag: ["sleep", "ing", "bag"], skateboard: ["skate", "board"], sunscreen: ["sun", "screen"],
        swimming: ["swim", "ming"], camping: ["camp", "ing"], shopping: ["shop", "ping"],
        breakfast: ["break", "fast"], dinosaur: ["di", "no", "saur"], kangaroo: ["kan", "ga", "roo"],
        crocodile: ["croc", "o", "dile"], calendar: ["cal", "en", "dar"], september: ["sep", "tem", "ber"],
        october: ["oc", "to", "ber"], november: ["no", "vem", "ber"], december: ["de", "cem", "ber"],
        january: ["jan", "u", "ar", "y"], february: ["feb", "ru", "ar", "y"], saturday: ["sat", "ur", "day"],
        wednesday: ["wednes", "day"], thursday: ["thurs", "day"], headache: ["head", "ache"],
        stomachache: ["stom", "ach", "ache"], toothache: ["tooth", "ache"], medicine: ["med", "i", "cine"],
        chicken: ["chick", "en"], bucket: ["buck", "et"], towel: ["tow", "el"], humid: ["hu", "mid"],
        popcorn: ["pop", "corn"], peanuts: ["pea", "nuts"], scissors: ["scis", "sors"], ribbon: ["rib", "bon"],
        magnet: ["mag", "net"], crackers: ["crack", "ers"], stapler: ["sta", "pler"], sweater: ["sweat", "er"],
        jacket: ["jack", "et"], pajamas: ["pa", "ja", "mas"], slippers: ["slip", "pers"], clinic: ["clin", "ic"],
        baker: ["ba", "ker"], doctor: ["doc", "tor"], teacher: ["teach", "er"], student: ["stu", "dent"],
        farmer: ["farm", "er"], singer: ["sing", "er"], dancer: ["danc", "er"], pilot: ["pi", "lot"],
        dentist: ["den", "tist"], artist: ["art", "ist"], kitchen: ["kitch", "en"], garden: ["gar", "den"],
        market: ["mar", "ket"], ticket: ["tick", "et"], pocket: ["pock", "et"], rocket: ["rock", "et"],
        blanket: ["blan", "ket"], basket: ["bas", "ket"], carpet: ["car", "pet"], puppet: ["pup", "pet"],
        rabbit: ["rab", "bit"], carrot: ["car", "rot"], parrot: ["par", "rot"], kitten: ["kit", "ten"],
        mitten: ["mit", "ten"], button: ["but", "ton"], cotton: ["cot", "ton"], lesson: ["les", "son"],
        person: ["per", "son"], season: ["sea", "son"], reason: ["rea", "son"], pencil: ["pen", "cil"],
        winter: ["win", "ter"], summer: ["sum", "mer"], autumn: ["au", "tumn"], morning: ["morn", "ing"],
        evening: ["eve", "ning"], monkey: ["mon", "key"], donkey: ["don", "key"], turkey: ["tur", "key"],
        honey: ["hon", "ey"], money: ["mon", "ey"], valley: ["val", "ley"], soccer: ["soc", "cer"],
        tennis: ["ten", "nis"], badminton: ["bad", "min", "ton"], volleyball: ["vol", "ley", "ball"],
        baseball: ["base", "ball"], football: ["foot", "ball"], striped: ["striped"], polkadot: ["pol", "ka", "dot"]
      };
      const splitTrueSyllables = (word, rawPhonics) => {
        const origW = String(word || "").trim();
        const cleanW = origW.toLowerCase().replace(/[^a-z]/g, "");
        if (!cleanW) return [];
        if (DOJO_SYLLABLE_MAP[cleanW] && DOJO_SYLLABLE_MAP[cleanW].join("").toLowerCase() === cleanW) {
          return DOJO_SYLLABLE_MAP[cleanW];
        }
        if (typeof PHONICS_DICT === "object" && PHONICS_DICT[cleanW.toUpperCase()]) {
          const pParts = String(PHONICS_DICT[cleanW.toUpperCase()][0] || "").split("-").filter(Boolean);
          if (pParts.length >= 2 && pParts.every(p => /[aeiouy]/i.test(p)) && pParts.join("").toLowerCase() === cleanW) return pParts;
        }
        const rawParts = String(rawPhonics || "").split("-").map(s => s.trim()).filter(Boolean);
        if (rawParts.length >= 2 && rawParts.every(p => /[aeiouy]/i.test(p)) && rawParts.join("").toLowerCase() === cleanW) {
          return rawParts;
        }
        if (cleanW.length <= 4) return [cleanW];
        const chunks = cleanW.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy](?=[^aeiouy]))?/gi);
        if (!chunks || chunks.length === 0) return [cleanW];
        const consumedLen = chunks.join("").length;
        if (consumedLen < cleanW.length) {
          chunks[chunks.length - 1] += cleanW.slice(consumedLen);
        }
        const merged = [];
        chunks.forEach(c => {
          if (merged.length > 0 && !/[aeiouy]/i.test(c)) {
            merged[merged.length - 1] += c;
          } else {
            merged.push(c);
          }
        });
        if (merged.length >= 2 && /^[^aeiouy]?e$/i.test(merged[merged.length - 1]) && !/le$/i.test(cleanW)) {
          const last = merged.pop();
          merged[merged.length - 1] += last;
        }
        if (!merged.length || merged.join("").toLowerCase() !== cleanW) return [cleanW];
        return merged;
      };
      const DOJO_FUNC_WORDS = new Set(["a","an","the","to","of","in","on","at","my","your","his","her","our","is","am","are","was","were","do","does","did","and","or","for","with","by","up","out","off"]);
      const renderDojoCardPhonics = (vObj) => {
        const rawEn = String(vObj.en || "").trim();
        if (!rawEn) return "";
        if (rawEn.includes(" ")) {
          const words = rawEn.split(/\s+/).filter(Boolean);
          const pills = words.map(w => {
            const lw = w.toLowerCase().replace(/[^a-z']/g, "");
            const isFunc = DOJO_FUNC_WORDS.has(lw);
            const cls = isFunc
              ? "bg-stone-100 border-stone-200 text-stone-500 text-[11px] font-bold px-2 py-0.5"
              : "bg-sky-50 border-sky-300 text-sky-900 text-xs font-black px-2.5 py-0.5 shadow-2xs";
            return `<button type="button" data-dojo-say="${escapeHtmlSafe(w)}" data-rate="0.88" class="btn-dojo-say whitespace-nowrap rounded-lg border ${cls}">${escapeHtmlSafe(w)}</button>`;
          }).join("");
          return `<div class="pt-0.5 space-y-1">
            <div class="text-[11px] font-black text-sky-700">🎵 節奏詞組（點字可單唸）：</div>
            <div class="flex flex-wrap justify-center items-center gap-1">${pills}</div>
          </div>`;
        }
        if (isLowGrade) {
          return `<div class="text-[11px] font-bold text-stone-500">🔊 拆開唸唸看：${escapeHtmlSafe(vObj.phonics)}（<span class="text-sky-600">🔵 開頭音</span>＋<span class="text-rose-500">🔴 尾巴音</span>）</div>`;
        }
        const syls = splitTrueSyllables(rawEn, vObj.phonics);
        const sylColors = [
          "bg-sky-50 border-sky-300 text-sky-900",
          "bg-pink-50 border-pink-300 text-pink-800",
          "bg-amber-50 border-amber-300 text-amber-900",
          "bg-emerald-50 border-emerald-300 text-emerald-900"
        ];
        const sylChips = syls.map((s, si) => `<span class="whitespace-nowrap px-2.5 py-0.5 rounded-lg border text-xs font-black ${sylColors[si % sylColors.length]}">${escapeHtmlSafe(s)}</span>`).join("");
        return `<div class="pt-0.5 space-y-1">
          <div class="text-[11px] font-black text-stone-500">👏 拍 ${syls.length} 下唸音節：</div>
          <div class="flex flex-wrap justify-center items-center gap-1.5">${sylChips}</div>
        </div>`;
      };

      // Clickable Phonics Pills (clean separated pills, never merged!)
      const pillsHtml = (les.phonicsPills || []).map(pg => `
        <div class="flex items-center gap-1 flex-wrap">
          <span class="px-2 py-0.5 rounded-lg bg-[#D7EFFA] text-[#1A5478] text-[11px] font-black border border-[#7DBBE0]">${escapeHtmlSafe(pg.group)}</span>
          ${(pg.words || []).map(w => `<button data-dojo-say="${escapeHtmlSafe(w)}" data-rate="0.88" class="btn-dojo-say px-2 py-0.5 rounded-full bg-white border border-sky-200 hover:bg-sky-100 text-sky-900 text-xs font-black">🔊 ${escapeHtmlSafe(w)}</button>`).join("")}
        </div>
      `).join("");

      let cardArea = "";
      if (_dojoMiniMode === "match") {
        // 🎧 聽音速配 (4 random pairs, thoroughly shuffled!)
        const pool = [...vocabList];
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        const pick4 = pool.slice(0, Math.min(4, pool.length));
        const shuffledEn = [...pick4].sort(() => Math.random() - 0.5);
        const shuffledZh = [...pick4].sort(() => Math.random() - 0.5);
        cardArea = `
          <div class="p-2.5 rounded-2xl bg-sky-50/80 border-2 border-sky-200 space-y-2">
            <div class="flex items-center justify-between gap-1.5 flex-wrap">
              <div class="text-xs font-black text-sky-900">🎧 聽音速配（4 組隨機）：點左邊喇叭配右邊！</div>
              <div class="flex items-center gap-1 shrink-0">
                <button id="btn-dojo-match-next" class="hidden sanrio-btn px-2.5 py-0.5 rounded-full bg-[#D7EFFA] text-[#1A5478] text-[11px] font-black shadow-xs animate-pulse border border-[#7DBBE0]">🔄 下一輪 4 組</button>
                <button id="btn-dojo-mini-close" class="px-2 py-0.5 rounded-full bg-white border border-sky-300 text-[10px] font-black text-sky-700">回字卡</button>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div class="space-y-1.5">
                ${shuffledEn.map((v, i) => `<button data-match-en="${escapeHtmlSafe(v.en)}" class="btn-match-en sanrio-btn w-full py-2 px-2 rounded-xl bg-white border-2 border-sky-300 text-xs font-black text-sky-900">🔊 聲音 ${i + 1}</button>`).join("")}
              </div>
              <div class="space-y-1.5">
                ${shuffledZh.map(v => `<button data-match-zh="${escapeHtmlSafe(v.en)}" class="btn-match-zh sanrio-btn w-full py-2 px-2 rounded-xl bg-white border-2 border-pink-300 text-xs font-black text-stone-800">${isLowGrade ? `${v.icon} ` : ""}${escapeHtmlSafe(v.zh)}</button>`).join("")}
              </div>
            </div>
            <div id="dojo-match-fb" class="text-xs font-black text-center text-sky-800 min-h-[16px]"></div>
          </div>`;
      } else if (_dojoMiniMode === "spell" && gNum >= 2) {
        const spItem = vocabList[safeIdx] || vocabList[0];
        const onset = (spItem.onset && spItem.en.toLowerCase().startsWith(spItem.onset.toLowerCase()) && spItem.en.length > spItem.onset.length) ? spItem.onset : spItem.en[0];
        const rest = spItem.en.slice(onset.length);
        const pool = [onset, "b", "p", "t", "s", "ch", "sh", "tr", "bl", "c", "m"].filter((x, i, a) => x.toLowerCase() !== onset.toLowerCase() && a.indexOf(x) === i);
        const choices = [onset, pool[0], pool[1], pool[2]].sort(() => Math.random() - 0.5);
        cardArea = `
          <div class="p-3.5 rounded-2xl bg-violet-50/80 border-2 border-violet-200 space-y-3 text-center">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black text-violet-900">🧩 拼字補漏積木（聽聲音補上開頭字母！）</span>
              <button id="btn-dojo-mini-close" class="px-2 py-0.5 rounded-full bg-white border border-violet-300 text-[10px] font-black text-violet-700 shrink-0">回字卡</button>
            </div>
            <div class="text-3xl flex items-center justify-center">${renderWatercolorTextHtml(spItem.icon || "🔤", "w-9 h-9 object-contain inline-block")}</div>
            <div class="text-xl font-black text-stone-800 tracking-wide"><span id="dojo-spell-slot" class="inline-block px-2.5 py-0.5 mx-0.5 rounded-lg bg-amber-100 border-2 border-dashed border-amber-400 text-amber-800">__</span>${escapeHtmlSafe(rest)}</div>
            <div class="text-xs font-bold text-stone-600">${escapeHtmlSafe(spItem.zh)}</div>
            <div class="flex justify-center gap-2">
              <button data-dojo-say="${escapeHtmlSafe(spItem.en)}" data-rate="0.88" class="btn-dojo-say px-3 py-1 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black">🔊 聽單字</button>
              <button data-dojo-say="${escapeHtmlSafe(spItem.en)}" data-rate="0.48" class="btn-dojo-say px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-black">🐢 慢速</button>
            </div>
            <div class="grid grid-cols-4 gap-2 pt-1">
              ${choices.map(ch => `<button data-spell-pick="${escapeHtmlSafe(ch)}" data-spell-ans="${escapeHtmlSafe(onset)}" class="btn-spell-pick sanrio-btn py-2 rounded-xl bg-white border-2 border-violet-300 hover:bg-violet-100 text-sm font-black text-violet-900">${escapeHtmlSafe(ch)}</button>`).join("")}
            </div>
            <div id="dojo-spell-fb" class="text-xs font-black min-h-[18px]"></div>
          </div>`;
      } else if (cardViewNow === "single" && vocabList.length) {
        const v = vocabList[safeIdx];
        const isSaved = pocketSet.has(v.en);
        const isSpoken = spokenSet.has(v.en);
        const showEn = _dojoMaskMode !== "hideEn" || _dojoPeeked;
        const showZh = _dojoMaskMode !== "hideZh" || _dojoPeeked;
        const canSpeakNow = isSpoken || _dojoHeardThisRender;
        const _buildSingleFlashcardInnerHtml = () => {
          const _sIdx = Math.max(0, Math.min(_dojoCardIdx, vocabList.length - 1));
          const _v = vocabList[_sIdx];
          const _pSet = new Set((dj.pocket || []).map(p => p.en));
          const _spSet = new Set(spokenArr);
          const _saved = _pSet.has(_v.en);
          const _spoken = _spSet.has(_v.en);
          const _shEn = _dojoMaskMode !== "hideEn" || _dojoPeeked;
          const _shZh = _dojoMaskMode !== "hideZh" || _dojoPeeked;
          const _canSpk = _spoken || _dojoHeardThisRender;
          return `
          <div class="p-4 rounded-3xl bg-gradient-to-b from-white to-amber-50/50 border-2 ${_spoken ? "border-emerald-300" : "border-sky-200"} shadow-sm text-center space-y-3 relative">
            <div class="flex items-center justify-between text-[11px] font-black text-stone-500">
              <span>🃏 第 ${_sIdx + 1} / ${vocabList.length} 張</span>
              <button data-pocket-en="${escapeHtmlSafe(_v.en)}" class="btn-dojo-pocket px-2.5 py-0.5 rounded-full border ${_saved ? "bg-[#FDECC8] border-[#E5B85B] text-[#7A4A0A]" : "bg-white border-stone-200 text-stone-500"}">${_saved ? "⭐ 已收口袋" : "☆ 收進口袋"}</button>
            </div>
            <div id="dojo-card-peek" class="cursor-pointer py-1 space-y-2">
              <div class="text-6xl flex items-center justify-center min-h-[104px] py-1">${renderWatercolorTextHtml(_v.icon || "🔤", "w-24 h-24 sm:w-28 sm:h-28 object-contain inline-block drop-shadow-xs")}</div>
              <div class="text-2xl sm:text-3xl font-black tracking-wide leading-tight">
                ${_shEn ? renderWordColor(_v) : `<span class="px-3 py-1 rounded-xl bg-stone-200 text-stone-600 text-sm">🎧 先點下面喇叭，點卡片可偷看</span>`}
              </div>
              <div class="text-base font-black text-stone-700">${_shZh ? escapeHtmlSafe(_v.zh) : `<span class="px-3 py-0.5 rounded-xl bg-amber-100 text-amber-800 text-xs">🙈 點卡片一下偷看中文！</span>`}</div>
              ${_shEn ? renderDojoCardPhonics(_v) : ""}
            </div>
            <div class="flex items-center justify-center gap-2 flex-wrap pt-1">
              <button data-dojo-say="${escapeHtmlSafe(_v.en)}" data-rate="0.92" data-unlock-spoke="1" class="btn-dojo-say sanrio-btn px-3.5 py-1.5 rounded-full bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-900 text-xs font-black">🔊 布丁狗示範唸</button>
              <button data-dojo-say="${escapeHtmlSafe(_v.en)}" data-rate="0.48" data-unlock-spoke="1" class="btn-dojo-say sanrio-btn px-3.5 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-900 text-xs font-black">🐢 慢速唸</button>
              <button id="btn-dojo-spoke-single" data-dojo-spoke="${escapeHtmlSafe(_v.en)}" class="btn-dojo-spoke sanrio-btn px-3.5 py-1.5 rounded-full border-2 text-xs font-black ${_spoken ? "bg-[#D6F3E6] border-[#79C7A6] text-[#16543E]" : (_canSpk ? "bg-[#FAD9E6] border-[#E49BB2] text-[#7A1F42] animate-pulse" : "bg-stone-100 border-stone-200 text-stone-400")}">${_spoken ? "🗣️ 已開口 ⭐" : (_canSpk ? "🗣️ 我唸完囉！" : "🔒 先聽示範")}</button>
            </div>
            <div class="grid grid-cols-2 gap-2 pt-2 border-t border-amber-100">
              <button id="btn-dojo-prev-card" class="sanrio-btn py-2 rounded-xl bg-white border-2 border-sky-200 text-sky-900 text-xs font-black">⬅️ 上一張</button>
              <button id="btn-dojo-next-card" class="sanrio-btn py-2 rounded-xl bg-[#D7EFFA] border-2 border-[#7DBBE0] text-[#1A5478] text-xs font-black">下一張 ➡️</button>
            </div>
          </div>`;
        };
        window._dojoRefreshFlashcardBuilder = _buildSingleFlashcardInnerHtml;
        cardArea = `<div id="dojo-flashcard-slot">${_buildSingleFlashcardInnerHtml()}</div>`;
      } else {
        if (!window._dojoListFilter) window._dojoListFilter = "all";
        if (!window._dojoListPeekSet) window._dojoListPeekSet = new Set();
        const unspokenList = vocabList.filter(v => !spokenSet.has(v.en));
        const filteredList = (window._dojoListFilter === "unspoken" && unspokenList.length > 0) ? unspokenList : vocabList;
        const radioActive = !!window._dojoListRadioRunning;
        const miniPhonicsTag = (vObj) => {
          const rawEn = String(vObj.en || "").trim();
          if (!rawEn) return "";
          if (rawEn.includes(" ")) return `<span class="text-[10px] font-bold text-sky-700 bg-sky-50 border border-sky-200 px-1.5 py-0.5 rounded-md">🎵 ${escapeHtmlSafe(rawEn.split(/\s+/).join(" · "))}</span>`;
          if (isLowGrade && vObj.phonics) return `<span class="text-[10px] font-bold text-stone-500 bg-stone-50 border border-stone-200 px-1.5 py-0.5 rounded-md">🔊 ${escapeHtmlSafe(vObj.phonics)}</span>`;
          const syls = splitTrueSyllables(rawEn, vObj.phonics);
          return syls.length >= 2 ? `<span class="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded-md">👏 ${escapeHtmlSafe(syls.join(" · "))}</span>` : "";
        };
        cardArea = `
          <div class="space-y-2">
            <div class="p-2 rounded-2xl bg-gradient-to-r from-amber-50 via-pink-50 to-sky-50 border border-amber-200 flex items-center justify-between gap-1.5 flex-wrap">
              <div class="flex items-center gap-1">
                <button id="btn-dojo-list-radio" type="button" class="sanrio-btn px-2.5 py-1 rounded-full text-[11px] font-black border ${radioActive ? "bg-[#FDE2E6] text-[#8E2D3D] border-[#EA9AA8] animate-pulse" : "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]"}">${radioActive ? "■ 停止連唸" : "📻 全頁連唸"}</button>
                <button id="btn-dojo-list-radio-slow" type="button" class="sanrio-btn px-2.5 py-1 rounded-full text-[11px] font-black border bg-amber-100 text-amber-900 border-amber-300">🐢 慢速連唸</button>
              </div>
              <div class="flex items-center gap-1">
                <button id="btn-dojo-list-filter-all" type="button" class="px-2 py-0.5 rounded-full text-[10px] font-black border ${window._dojoListFilter === "all" ? "bg-[#D3F1E5] text-[#154F3B] border-[#76C2A5]" : "bg-white text-stone-600 border-stone-300"}">全部 (${vocabList.length})</button>
                <button id="btn-dojo-list-filter-todo" type="button" class="px-2 py-0.5 rounded-full text-[10px] font-black border ${window._dojoListFilter === "unspoken" ? "bg-[#FAD9E6] text-[#7A1F42] border-[#E49BB2]" : "bg-white text-stone-600 border-stone-300"}">還沒唸 (${unspokenList.length})</button>
              </div>
            </div>
            <div class="text-[10px] font-bold text-stone-500 px-1">💡 直接點單字就會發音！蓋住時點卡片可偷看喔～</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              ${filteredList.map((v, li) => {
                const isSaved = pocketSet.has(v.en);
                const isSpoken = spokenSet.has(v.en);
                const isPeeked = window._dojoListPeekSet.has(v.en);
                const showEn = _dojoMaskMode !== "hideEn" || isPeeked;
                const showZh = _dojoMaskMode !== "hideZh" || isPeeked;
                return `
                  <div id="dojo-list-row-${li}" data-list-en="${escapeHtmlSafe(v.en)}" class="dojo-list-card p-2.5 rounded-2xl border-2 transition-all ${isSpoken ? "border-emerald-300 bg-gradient-to-r from-emerald-50/60 to-amber-50/40" : "border-sky-100 bg-white"} shadow-xs space-y-1.5">
                    <div class="flex items-start justify-between gap-1.5">
                      <div data-list-tap="${escapeHtmlSafe(v.en)}" class="dojo-list-tap-area min-w-0 flex-1 cursor-pointer active:opacity-75">
                        <div class="flex items-center gap-1.5 flex-wrap">
                          <span class="text-base leading-none inline-flex items-center justify-center shrink-0">${renderWatercolorTextHtml(v.icon || "🔤", "w-5 h-5 object-contain inline-block")}</span>
                          <span class="text-sm sm:text-base font-black leading-tight">${showEn ? renderWordColor(v) : `<span class="px-2 py-0.5 rounded bg-stone-200 text-stone-500 text-xs">🎧 點此聽＋偷看</span>`}</span>
                          ${showEn ? miniPhonicsTag(v) : ""}
                        </div>
                        <div class="text-xs font-bold text-stone-700 mt-0.5">${showZh ? escapeHtmlSafe(v.zh) : `<span class="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">🙈 點卡片偷看中文</span>`}</div>
                      </div>
                      <button data-pocket-en="${escapeHtmlSafe(v.en)}" class="btn-dojo-pocket shrink-0 px-1.5 py-0.5 rounded-full border text-[11px] font-black ${isSaved ? "bg-[#FDECC8] border-[#E5B85B] text-[#7A4A0A]" : "bg-white border-stone-200 text-stone-400"}">${isSaved ? "⭐" : "☆"}</button>
                    </div>
                    <div class="flex items-center justify-between gap-1 pt-0.5">
                      <div class="flex items-center gap-1">
                        <button data-dojo-say="${escapeHtmlSafe(v.en)}" data-rate="0.92" class="btn-dojo-say px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-[11px] font-black">🔊 唸</button>
                        <button data-dojo-say="${escapeHtmlSafe(v.en)}" data-rate="0.48" class="btn-dojo-say px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-black">🐢 慢</button>
                      </div>
                      <button data-dojo-spoke="${escapeHtmlSafe(v.en)}" class="btn-dojo-spoke px-2.5 py-0.5 rounded-full border text-[11px] font-black ${isSpoken ? "bg-[#D6F3E6] border-[#79C7A6] text-[#16543E] shadow-2xs" : "bg-pink-50 border-pink-300 text-pink-700"}">${isSpoken ? "🍮 已蓋章 ⭐" : "🗣️ 我唸完囉"}</button>
                    </div>
                  </div>`;
              }).join("")}
            </div>
          </div>`;
      }

      tabContent = `
        <div class="space-y-2.5">
          ${pillsHtml ? `<div class="p-2.5 rounded-2xl bg-sky-50/70 border-2 border-sky-200 space-y-1.5">
            <div class="text-[11px] font-black text-sky-900">🔤 點單字聽發音（布丁狗發音教練陪你唸！）：</div>
            ${pillsHtml}
          </div>` : ""}

          ${hasExtraDeck ? `<div class="grid grid-cols-2 gap-1.5">
            <button id="btn-dojo-deck-core" class="sanrio-btn py-1.5 px-2 rounded-xl border-2 text-xs font-black ${_dojoVocabDeck === "core" ? "bg-[#FDECC8] border-[#E5B85B] text-[#7A4A0A] shadow-xs" : "bg-white border-amber-200 text-amber-900"}">⭐ 核心必背（${coreVocab.length} 字）</button>
            <button id="btn-dojo-deck-extra" class="sanrio-btn py-1.5 px-2 rounded-xl border-2 text-xs font-black ${_dojoVocabDeck === "extra" ? "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78] shadow-xs" : "bg-white border-violet-200 text-violet-900"}">🌈 課本延伸（${extraVocab.length} 字）</button>
          </div>` : ""}
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0 flex-1 space-y-0.5">
                <div class="flex items-center justify-between text-[11px] font-black text-emerald-800">
                  <span>🗣️ 開口練讀：${unitSpokenCnt} / ${vocabList.length}</span>
                  <span>${spokenPct}%</span>
                </div>
                <div class="text-[11px] font-bold text-amber-800 leading-tight whitespace-nowrap truncate">🍮 慢慢唸，布丁狗隨時會來玩小互動唷！</div>
              </div>
              <button id="btn-dojo-play-purin" type="button" class="sanrio-btn shrink-0 pl-1 pr-2.5 py-1 rounded-full bg-gradient-to-r from-[#FFF2CC] to-[#FCE5A2] hover:from-[#FDECC8] hover:to-[#FAD98C] border-2 border-[#E2B75B] text-[#6B4208] text-xs font-black shadow-xs flex items-center gap-1.5 whitespace-nowrap">
                <span class="w-6 h-6 rounded-full bg-white border border-amber-400 overflow-hidden shrink-0 inline-flex items-center justify-center"><img decoding="sync" src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></span>
                <span>一起玩！</span>
              </button>
            </div>
            <div class="w-full h-2 rounded-full bg-emerald-100 overflow-hidden"><div class="h-full bg-emerald-400 transition-all" style="width:${spokenPct}%;"></div></div>
          </div>

          <div class="space-y-1.5">
            <div class="grid ${gNum >= 2 ? "grid-cols-4" : "grid-cols-3"} gap-1 w-full">
              <button id="btn-dojo-view-single" class="px-1 py-1.5 rounded-full text-[11px] sm:text-xs font-black border whitespace-nowrap text-center ${cardViewNow === "single" && _dojoMiniMode === "none" ? "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0] shadow-2xs" : "bg-white text-stone-600 border-stone-300"}">🃏 翻卡</button>
              <button id="btn-dojo-view-list" class="px-1 py-1.5 rounded-full text-[11px] sm:text-xs font-black border whitespace-nowrap text-center ${cardViewNow === "list" && _dojoMiniMode === "none" ? "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0] shadow-2xs" : "bg-white text-stone-600 border-stone-300"}">📋 清單</button>
              <button id="btn-dojo-mini-match" class="px-1 py-1.5 rounded-full text-[11px] sm:text-xs font-black border whitespace-nowrap text-center ${_dojoMiniMode === "match" ? "bg-[#FAD9E6] text-[#7A1F42] border-[#E49BB2] shadow-2xs" : "bg-pink-50 text-pink-800 border-pink-300"}">🎧 速配</button>
              ${gNum >= 2 ? `<button id="btn-dojo-mini-spell" class="px-1 py-1.5 rounded-full text-[11px] sm:text-xs font-black border whitespace-nowrap text-center ${_dojoMiniMode === "spell" ? "bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2] shadow-2xs" : "bg-violet-50 text-violet-800 border-violet-300"}">🧩 拼字</button>` : ""}
            </div>
            ${_dojoMiniMode === "none" ? `<div class="flex items-center gap-1 flex-wrap">
              <button id="btn-dojo-mask-none" class="px-2 py-0.5 rounded-full text-[10px] font-black border ${_dojoMaskMode === "none" ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-white text-stone-600 border-stone-300"}">👀 全部看</button>
              <button id="btn-dojo-mask-zh" class="px-2 py-0.5 rounded-full text-[10px] font-black border ${_dojoMaskMode === "hideZh" ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-white text-stone-600 border-stone-300"}">🙈 蓋住中文</button>
              <button id="btn-dojo-mask-en" class="px-2 py-0.5 rounded-full text-[10px] font-black border ${_dojoMaskMode === "hideEn" ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-white text-stone-600 border-stone-300"}">🎧 聽音猜字</button>
            </div>` : ""}
          </div>

          ${cardArea}
        </div>`;
    } else if (_dojoStepTab === "theater") {
      // ② 三狗劇場 ＋ 三狗陪教文法抓蟲 ＋ 100% 文法正確句型變魔術
      const comicRows = (les.sampleDialog || []).map((d, di) => {
        const av = getDojoHeroAvatar(d.spk);
        const avBubble = av.img
          ? `<img decoding="sync" id="dojo-av-${di}" src="${av.img}" alt="hero" class="w-12 h-12 object-contain shrink-0 rounded-full bg-white p-0.5 border-2 border-pink-200 shadow-xs" />`
          : `<div id="dojo-av-${di}" class="w-12 h-12 shrink-0 rounded-full bg-white border-2 border-indigo-200 flex items-center justify-center text-2xl shadow-xs">${av.emoji || "☁️"}</div>`;
        const bubbleBox = `
          <div class="min-w-0 flex-1 p-3 rounded-2xl border-2 ${av.bg} space-y-1 shadow-xs">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-black ${av.nameCls}">${escapeHtmlSafe(d.spk)}</span>
              <button data-dojo-say="${escapeHtmlSafe(d.en)}" data-rate="0.88" data-bounce-av="dojo-av-${di}" class="btn-dojo-say px-2.5 py-0.5 rounded-full bg-white border border-sky-300 text-sky-900 text-[11px] font-black">🔊 聽整句</button>
            </div>
            <div class="text-sm font-black text-stone-800 leading-relaxed">${escapeHtmlSafe(d.en)}</div>
            ${_dojoHideDlgZh ? "" : `<div class="text-xs font-bold text-stone-600">${escapeHtmlSafe(d.zh)}</div>`}
          </div>`;
        return `<div id="dojo-dlg-row-${di}" data-dlg-en="${escapeHtmlSafe(d.en)}" class="dojo-dlg-row rounded-2xl p-0.5 transition-all flex items-start gap-2.5 ${av.side === "right" ? "flex-row-reverse" : ""}">${avBubble}${bubbleBox}</div>`;
      }).join("");

      // 3-Dog Grammar Coach (Purin makes common mistake -> Pochacco coaches -> kid fixes it)
      const bugs = les.grammarBugs || [];
      const _shuffleIdx = (len) => {
        const arr = Array.from({ length: len }, (_, k) => k);
        for (let k = arr.length - 1; k > 0; k--) {
          const j = Math.floor(Math.random() * (k + 1));
          [arr[k], arr[j]] = [arr[j], arr[k]];
        }
        return arr;
      };
      const bugsHtml = bugs.length ? `
        <div class="p-3 rounded-2xl bg-amber-50/90 border-2 border-amber-300 space-y-2.5">
          <div class="text-xs font-black text-amber-900">🐶 汪汪文法小教室：看示範改錯＋同規則小試身手！（${bugs.length} 題）</div>
          <div class="text-xs font-bold text-stone-700 bg-white/80 px-2.5 py-1.5 rounded-xl border border-amber-200">💡 ${escapeHtmlSafe(les.grammarTip || "")}</div>
          ${bugs.map((bg, bi) => {
            const ord = _shuffleIdx((bg.opts || []).length);
            const hasRight = !!(bg.right && String(bg.right).trim());
            return `
            <div class="p-2.5 rounded-xl bg-white border border-amber-200 space-y-2">
              <div class="flex flex-wrap items-center gap-1.5 text-xs font-bold leading-snug">
                <span class="text-[#8E2D3D] font-black shrink-0">🍮 誤說</span>
                <span class="px-2 py-0.5 rounded-lg bg-[#FFF0F4] border border-[#F2C2D0] text-[#9B2246] font-black">${escapeHtmlSafe(bg.wrong)}</span>
                ${hasRight ? `<span class="text-stone-400 font-black">➜</span><span class="px-2 py-0.5 rounded-lg bg-[#EBF9F1] border border-[#A8DEC4] text-[#17593F] font-black">✅ ${escapeHtmlSafe(bg.right)}</span>` : ""}
              </div>
              <div class="text-xs font-bold text-sky-800 leading-relaxed">${escapeHtmlSafe(bg.coach)}</div>
              <div class="pt-1 border-t border-amber-100 text-xs font-black text-stone-800">✏️ 換你試試：${escapeHtmlSafe(bg.q)}</div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                ${ord.map(oi => `<button data-bug-idx="${bi}" data-bug-opt="${oi}" class="btn-dojo-bug sanrio-btn py-1.5 px-2.5 rounded-xl border-2 border-stone-200 bg-stone-50 hover:bg-amber-50 text-xs font-black text-stone-800 text-left">${escapeHtmlSafe(bg.opts[oi])}</button>`).join("")}
              </div>
              <div id="dojo-bug-fb-${bi}" class="hidden text-xs font-bold px-2.5 py-1 rounded-lg"></div>
            </div>`;
          }).join("")}
        </div>` : "";

      // Grammar-verified Sentence Magic (G3-G6)
      let swapStageHtml = "";
      if (gNum >= 3 && les.swapStage && Array.isArray(les.swapStage.items) && les.swapStage.items.length) {
        const ss = les.swapStage;
        const sw = ss.items[_dojoSwapIdx % ss.items.length];
        const sentEn = sw.fullEn ? sw.fullEn : ss.templateEn.replace("{w}", sw.en);
        const sentZh = sw.fullZh ? sw.fullZh : ss.templateZh.replace("{zh}", sw.zh);
        swapStageHtml = `
          <div class="p-3 rounded-2xl bg-sky-50/85 border-2 border-sky-200 space-y-2">
            <div class="text-xs font-black text-sky-900">🪄 ${escapeHtmlSafe(ss.title || "句子變魔術")}（點積木換詞再聽整句！）</div>
            <div class="p-2.5 rounded-xl bg-white border border-sky-200 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <div class="text-sm font-black text-stone-800 leading-relaxed">${escapeHtmlSafe(sentEn)}</div>
                <button data-dojo-say="${escapeHtmlSafe(sentEn)}" data-rate="0.88" class="btn-dojo-say shrink-0 px-2.5 py-1 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black">🔊</button>
              </div>
              <div class="text-xs font-bold text-stone-500">${escapeHtmlSafe(sentZh)}</div>
              ${sw.react ? `<div class="text-[11px] font-black text-pink-600 pt-0.5">${escapeHtmlSafe(sw.react)}</div>` : ""}
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${ss.items.map((it, vi) => `<button data-swap-idx="${vi}" class="btn-dojo-swap px-2.5 py-1 rounded-full border text-[11px] font-black ${vi === (_dojoSwapIdx % ss.items.length) ? "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]" : "bg-white text-sky-900 border-sky-200"}">${it.icon || "✨"} ${escapeHtmlSafe(it.en)}</button>`).join("")}
            </div>
          </div>`;
      }

      tabContent = `
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-1.5">
            <button id="btn-dojo-theater-play" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-gradient-to-r from-[#FCE1EC] to-[#F5C5D9] hover:from-[#FAD9E6] hover:to-[#F2B5CF] border border-[#E49BB2] text-[#7A1F42] text-xs font-black shadow-xs flex items-center gap-1 whitespace-nowrap border border-[#E49BB2]">🎬 開演！</button>
            <button id="btn-dojo-toggle-dlg" class="px-2.5 py-1 rounded-full bg-white border border-pink-300 text-[11px] font-black text-pink-700 shrink-0 whitespace-nowrap">${_dojoHideDlgZh ? "👀 顯示中文" : "🙈 遮中文"}</button>
          </div>
          <div id="dojo-theater-rows" class="space-y-2.5">${comicRows}</div>
          ${bugsHtml}
          ${swapStageHtml}
          <button id="btn-dojo-next-to-wu" class="sanrio-btn w-full py-2.5 rounded-xl bg-[#D6F3E6] hover:bg-[#D6F3E6] text-[#16543E] font-black text-xs shadow-xs border border-[#79C7A6]">看懂文法與對話了！前往 ③ 暖身 3 題 ➜</button>
        </div>`;
    } else {
      // ③ 零扣血 3 題暖身（☁️ 大耳狗/雲朵教練陪跑）
      const wuCoachName = (state && state.cinnamonUnlocked) ? "☁️ Cinnamoroll（大耳狗）陪你暖身" : "☁️ 雲朵小教練陪你暖身";
      const warmupHtml = (les.warmup || []).map((w, wi) => `
        <div id="dojo-wu-${wi}" class="p-3 rounded-2xl bg-white border-2 border-emerald-200 space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div class="text-xs sm:text-sm font-black text-stone-800 leading-relaxed">Q${wi + 1}. ${escapeHtmlSafe(w.q)}</div>
            ${w.ttsWord ? `<button data-dojo-say="${escapeHtmlSafe(w.ttsWord)}" data-rate="0.88" class="btn-dojo-say shrink-0 px-2.5 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-[11px] font-black">🔊</button>` : ""}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            ${(() => {
              const ord = Array.from({ length: (w.opts || []).length }, (_, k) => k);
              for (let k = ord.length - 1; k > 0; k--) {
                const j = Math.floor(Math.random() * (k + 1));
                [ord[k], ord[j]] = [ord[j], ord[k]];
              }
              return ord.map(oi => `<button data-wu-idx="${wi}" data-opt-idx="${oi}" class="btn-dojo-wu sanrio-btn py-2 px-2.5 rounded-xl border-2 border-stone-200 bg-stone-50 hover:bg-sky-50 text-xs font-black text-stone-800 text-left">${escapeHtmlSafe(w.opts[oi])}</button>`).join("");
            })()}
          </div>
          <div id="dojo-wu-fb-${wi}" class="hidden text-xs font-bold px-2.5 py-1.5 rounded-xl leading-relaxed"></div>
        </div>
      `).join("");

      tabContent = `
        <div class="space-y-2.5">
          <div class="text-xs font-black text-emerald-900">🎯 ${wuCoachName}（答錯不扣血，完成領元氣獎＋實戰經驗 +15%！）</div>
          ${warmupHtml}
          <div id="dojo-wu-complete" class="hidden p-3.5 rounded-2xl bg-gradient-to-r from-amber-100 via-pink-50 to-sky-100 border-2 border-amber-300 text-center space-y-2">
            <div id="dojo-wu-reward-txt" class="text-xs sm:text-sm font-black text-amber-900 leading-relaxed"></div>
            ${!_dojoPortalGrade ? `<button id="btn-dojo-go-battle" class="sanrio-btn w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FAD9E6] to-[#FAD4DC] text-[#7A1F42] font-black text-sm shadow border border-[#E49BB2]">⚔️ 前往挑戰「${escapeHtmlSafe(activeSt.short)}」（熱身經驗 +15%！）</button>` : `<button id="btn-dojo-portal-back" class="sanrio-btn w-full py-2.5 rounded-xl bg-[#E2E7FF] text-[#28357A] font-black text-sm shadow border border-[#96A2EA]">↩️ 基礎練完囉！回${escapeHtmlSafe(mainMeta.label)}</button>`}
          </div>
        </div>`;
    }

    bodyHtml = `
      <div class="space-y-2.5">
        <div class="px-3 py-1 rounded-xl bg-sky-50/80 border border-sky-200 flex items-center justify-between gap-2 text-[11px] font-black">
          <span class="text-sky-900 truncate">📖 第 ${activeSt.stageNum} 關：${escapeHtmlSafe(activeSt.short)}</span>
          <span class="px-2 py-0.5 rounded-full border shrink-0 ${badge.cls}">${badge.icon} ${badge.label}（練過 ${clears} 次）</span>
        </div>
        ${stepBar}
        ${tabContent}
      </div>`;
  }

  const dexModeBar = `
    <div class="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-sky-50 border-2 border-sky-200">
      <button id="btn-dojo-mode-lessons" type="button" class="sanrio-btn py-2 px-2 rounded-xl text-xs font-black transition-all ${!isDex1000Tab ? "bg-[#D7EFFA] text-[#1A5478] shadow-xs" : "bg-white text-sky-900 hover:bg-sky-100"}">🏫 課本關卡特訓</button>
      <button id="btn-dojo-mode-dex1000" type="button" class="sanrio-btn py-2 px-2 rounded-xl text-xs font-black transition-all ${isDex1000Tab ? "bg-gradient-to-r from-[#FDECC8] to-[#F5C5D9] text-[#7A4A0A] shadow-xs" : "bg-white text-amber-900 hover:bg-amber-50"}">📘 1000單字圖鑑＋小吃</button>
    </div>`;

  const _dojoWc = (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe : (x => x);
  const _cleanupDojoAudioAndTimers = () => {
    window._dojoListRadioRunning = false;
    if (window._dojoListRadioTimer) { clearTimeout(window._dojoListRadioTimer); window._dojoListRadioTimer = null; }
    window._dojoTheaterPlaying = false;
    if (window._dojoTheaterTimer) { clearTimeout(window._dojoTheaterTimer); window._dojoTheaterTimer = null; }
    if (window._dojoSpellNextTimer) { clearTimeout(window._dojoSpellNextTimer); window._dojoSpellNextTimer = null; }
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
  };
  const _dojoModeKey = isDex1000Tab ? "dex" : `lessons_${activeSt ? activeSt.stageNum : "pocket"}_${_dojoPortalGrade || ""}`;
  const _existingDojoSlot = keepStep ? document.getElementById("dojo-body-slot") : null;
  if (_existingDojoSlot && _existingDojoSlot.dataset.dojoMode === _dojoModeKey) {
    // v6.47.1 局部 DOM 更新原則：只替換單字圖卡／口袋／圖鑑內容區，絕不重繪外層彈窗與圖示
    _existingDojoSlot.innerHTML = _dojoWc(bodyHtml);
  } else {
    const _dojoModalBodyEl = document.getElementById("modal-body");
    const _dojoSavedScrollTop = (keepStep && _dojoModalBodyEl) ? _dojoModalBodyEl.scrollTop : 0;
    showModal(modalHeaderTitle, _dojoWc(`
      <div class="space-y-2.5">
        ${!isDex1000Tab ? `
          <div class="relative rounded-2xl overflow-hidden border-2 border-sky-200 shadow-xs">
            <img loading="lazy" decoding="async" src="./assets/english_dojo_banner.webp" alt="星光英文練功房" class="w-full aspect-[21/9] object-cover" />
            <div class="absolute bottom-1.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-white/95 border border-sky-200 text-[11px] font-black text-sky-900 whitespace-nowrap shadow-xs">
              🌱 今日元氣獎剩餘 ${remDaily}/2 次（+15⭐・+1🥚）
            </div>
          </div>` : ""}
        ${dexModeBar}
        ${!isDex1000Tab ? `${portalBar}<div class="grid grid-cols-3 gap-1.5">${unitPills}</div>` : ""}
        <div id="dojo-body-slot" data-dojo-mode="${_dojoModeKey}">${bodyHtml}</div>
        <button id="btn-dojo-to-playground" type="button" class="sanrio-btn w-full p-2.5 rounded-2xl border-2 border-[#F4C4D8] bg-gradient-to-r from-[#FFF6FA] via-[#FFFDF9] to-[#FFF8EA] hover:from-[#FDECF4] hover:to-[#FEF1D8] flex items-center justify-between gap-2 shadow-2xs">
          <div class="flex items-center gap-2 text-left min-w-0">
            <img decoding="sync" src="./assets/images/icons/icon_stage_circus.webp" alt="英文趣味遊樂場" class="w-8 h-8 object-contain shrink-0" />
            <div class="min-w-0">
              <div class="text-xs font-black text-[#7A2044] truncate">玩累了換口味？去英文趣味遊樂場</div>
              <div class="text-[10px] font-bold text-stone-600 truncate">甜點點餐、句子積木、猜猜我是誰等 5 款互動遊戲</div>
            </div>
          </div>
          <span class="text-xs font-black text-[#B6416E] shrink-0 whitespace-nowrap">出發 ➜</span>
        </button>
      </div>
    `), false, { closeLabel: "← 挑戰", focusBackdrop: true, onClose: () => { _cleanupDojoAudioAndTimers(); _dojoPortalGrade = ""; openSpecialHubModal(); }, extraBtn: { label: "🏡 回小屋", onClick: () => { _cleanupDojoAudioAndTimers(); _dojoPortalGrade = ""; openShopAndCottageModal(); } } });
    if (keepStep && _dojoSavedScrollTop > 0) {
      const _mbNow = document.getElementById("modal-body");
      if (_mbNow) { _mbNow.scrollTop = _dojoSavedScrollTop; if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => { _mbNow.scrollTop = _dojoSavedScrollTop; }); }
    }
  }
  const _dojoPgBtn = document.getElementById("btn-dojo-to-playground");
  if (_dojoPgBtn) _dojoPgBtn.onclick = () => { _cleanupDojoAudioAndTimers(); SFX.click(); _dojoPortalGrade = ""; if (typeof openEnglishPlaygroundHub === "function") openEnglishPlaygroundHub(); };

  // Portal buttons (never changes main CLOUD_GRADE)
  document.querySelectorAll(".btn-dojo-portal").forEach(b => {
    b.onclick = () => {
      _cleanupDojoAudioAndTimers();
      SFX.click();
      openDojoGradePortal(b.dataset.portalG || "", 1);
    };
  });

  // Unit switching
  document.querySelectorAll(".dojo-unit-btn").forEach(b => {
    b.onclick = () => {
      _cleanupDojoAudioAndTimers();
      SFX.click();
      const u = b.dataset.dojoUnit;
      openEnglishDojoModal(u === "pocket" ? "pocket" : Number(u), false);
    };
  });

  // Step tabs
  document.querySelectorAll(".btn-dojo-step").forEach(b => {
    b.onclick = () => {
      _cleanupDojoAudioAndTimers();
      SFX.click();
      _dojoStepTab = b.dataset.dojoStep || "cards";
      openEnglishDojoModal(activeSt.stageNum, true);
    };
  });

  // TTS buttons + unlock "🗣️ 我唸完囉！" + optional avatar bounce
  document.querySelectorAll(".btn-dojo-say").forEach(b => {
    b.onclick = () => {
      const w = b.dataset.dojoSay || "";
      const r = Number(b.dataset.rate) || 0.9;
      if (w) {
        if (r <= 0.76 && typeof speakSlow === "function") speakSlow(w);
        else if (typeof speakText === "function") speakText(w, "en-US", r);
      }
      if (typeof markDailyAction === "function") markDailyAction("tts", 1);
      if (b.dataset.unlockSpoke === "1") {
        _dojoHeardThisRender = true;
        const spkBtn = document.getElementById("btn-dojo-spoke-single");
        if (spkBtn && !spkBtn.textContent.includes("已開口")) {
          spkBtn.innerHTML = _dojoWc("🗣️ 我唸完囉！");
          spkBtn.className = "btn-dojo-spoke sanrio-btn px-3.5 py-1.5 rounded-full border-2 text-xs font-black bg-[#FAD9E6] border-[#E49BB2] text-[#7A1F42] animate-pulse";
        }
      }
      const avId = b.dataset.bounceAv;
      if (avId) {
        const avEl = document.getElementById(avId);
        if (avEl) {
          avEl.classList.remove("pet-boop-squish");
          void avEl.offsetWidth;
          avEl.classList.add("pet-boop-squish");
        }
      }
    };
  });

  document.querySelectorAll(".btn-pocket-del").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const idx = Number(b.dataset.pocketDel);
    if (!isNaN(idx)) { dj.pocket.splice(idx, 1); saveState(); openEnglishDojoModal("pocket", true); }
  }));


  const btnModeLes = document.getElementById("btn-dojo-mode-lessons");
  const btnModeDex = document.getElementById("btn-dojo-mode-dex1000");
  if (btnModeLes) btnModeLes.onclick = () => { SFX.click(); openEnglishDojoModal(activeSt.stageNum, false); };
  if (btnModeDex) btnModeDex.onclick = () => { SFX.click(); _dojoDexNotice = ""; openEnglishDojoModal("dex1000", true); };

  if (isDex1000Tab) {
    const all1000 = Array.isArray(window.SANRIO_EN_VOCAB_1000) ? window.SANRIO_EN_VOCAB_1000 : [];
    const pupBtn = document.getElementById("btn-dex-pup-boop");
    if (pupBtn) pupBtn.onclick = () => {
      if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
      window._pupFoodieQuoteIdx = ((window._pupFoodieQuoteIdx || 0) + 1);
      openEnglishDojoModal("dex1000", true);
    };
    const dNotice = document.getElementById("btn-dex-dismiss-notice");
    if (dNotice) dNotice.onclick = () => { SFX.click(); _dojoDexNotice = ""; openEnglishDojoModal("dex1000", true); };
    const dPocket = document.getElementById("btn-dex-open-pocket");
    if (dPocket) dPocket.onclick = () => {
      SFX.click();
      if (typeof openMagicPocketModal === "function") openMagicPocketModal({ fromCottage: false, returnStageNum: "dex1000" });
    };
    document.querySelectorAll(".btn-dex-tier").forEach(b => b.onclick = () => {
      SFX.click(); _dojoDexTier = b.dataset.dexTier || "1"; _dojoDexCat = ""; _dojoDexLimit = 60; _dojoDexNotice = "";
      openEnglishDojoModal("dex1000", true);
    });
    // Category dropdown + prev/next arrows (1000 vocab)
    const selCat = document.getElementById("sel-dex-cat");
    if (selCat) {
      selCat.onchange = () => {
        SFX.click(); _dojoDexCat = selCat.value || ""; _dojoDexLimit = 60;
        openEnglishDojoModal("dex1000", true);
      };
      const stepCat = (delta) => {
        const opts = Array.from(selCat.options);
        if (!opts.length) return;
        const nextIdx = (selCat.selectedIndex + delta + opts.length) % opts.length;
        SFX.click(); _dojoDexCat = opts[nextIdx].value || ""; _dojoDexLimit = 60;
        openEnglishDojoModal("dex1000", true);
      };
      const btnCatPrev = document.getElementById("btn-dex-cat-prev");
      const btnCatNext = document.getElementById("btn-dex-cat-next");
      if (btnCatPrev) btnCatPrev.onclick = () => stepCat(-1);
      if (btnCatNext) btnCatNext.onclick = () => stepCat(1);
    }

    // Taiwan Food subcategory dropdown + prev/next arrows
    const selTwfSub = document.getElementById("sel-twf-sub");
    if (selTwfSub) {
      selTwfSub.onchange = () => {
        SFX.click(); _twFoodSubCat = selTwfSub.value || "all";
        openEnglishDojoModal("dex1000", true);
      };
      const stepTwf = (delta) => {
        const opts = Array.from(selTwfSub.options);
        if (!opts.length) return;
        const nextIdx = (selTwfSub.selectedIndex + delta + opts.length) % opts.length;
        SFX.click(); _twFoodSubCat = opts[nextIdx].value || "all";
        openEnglishDojoModal("dex1000", true);
      };
      const btnTwfPrev = document.getElementById("btn-twf-sub-prev");
      const btnTwfNext = document.getElementById("btn-twf-sub-next");
      if (btnTwfPrev) btnTwfPrev.onclick = () => stepTwf(-1);
      if (btnTwfNext) btnTwfNext.onclick = () => stepTwf(1);
    }

    const bindDex1000ResultsEvents = (rebindSay) => {
      const box = document.getElementById("dex1000-results-area");
      if (!box) return;
      if (rebindSay) {
        box.querySelectorAll(".btn-dojo-say").forEach(b => {
          b.onclick = () => {
            const w = b.dataset.dojoSay || "";
            const rate = Number(b.dataset.rate) || 0.88;
            if (!w) return;
            if (rate <= 0.76 && typeof speakSlow === "function") speakSlow(w);
            else if (typeof speakText === "function") speakText(w, "en-US", rate);
          };
        });
      }
      const btnTodo = box.querySelector("#btn-dex-toggle-todo");
      if (btnTodo) btnTodo.onclick = () => { SFX.click(); _dojoDexOnlyTodo = !_dojoDexOnlyTodo; _dojoDexLimit = 60; updateDex1000ResultsOnly(); };
      const btnMore = box.querySelector("#btn-dex-load-more");
      if (btnMore) btnMore.onclick = () => { SFX.click(); _dojoDexLimit += 60; updateDex1000ResultsOnly(); };
      box.querySelectorAll(".btn-open-twf").forEach(b => b.onclick = (ev) => {
        ev.stopPropagation(); SFX.click();
        const fid = b.dataset.openTwf;
        if (fid) openTaiwanFoodModal(fid, _dojoDexTier === "3" ? _twFoodSubCat : "all", () => openEnglishDojoModal("dex1000", true));
      });
      box.querySelectorAll(".btn-dex-master").forEach(b => b.onclick = () => {
        const en = b.dataset.dexMaster || "";
        if (!en) return;
        const idx = dj.mastered1000.indexOf(en);
        if (idx >= 0) {
          SFX.click();
          dj.mastered1000.splice(idx, 1);
        } else {
          SFX.win();
          dj.mastered1000.push(en);
        }
        saveState();
        openEnglishDojoModal("dex1000", true);
      });
      box.querySelectorAll(".btn-dex-pocket").forEach(b => b.onclick = () => {
        const en = b.dataset.dexPocket || "";
        const row = all1000.find(r => r[0] === en);
        if (!row) return;
        const idx = dj.pocket.findIndex(x => x && x.en === en);
        if (idx >= 0) {
          SFX.click();
          dj.pocket.splice(idx, 1);
          _dojoDexNotice = "";
        } else {
          if ((dj.pocket || []).length >= 20) {
            if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
            _dojoDexNotice = "🎒 英語小口袋已經裝滿 20 個重點字囉！先回小屋找布丁狗收服幾個畢業，再裝新單字吧～";
            openEnglishDojoModal("dex1000", true);
            return;
          }
          SFX.win();
          dj.pocket.unshift({ en: row[0], zh: row[1], icon: row[4] || "🔤", phonics: "" });
          _dojoDexNotice = "";
        }
        saveState();
        openEnglishDojoModal("dex1000", true);
      });
    };

    const updateDex1000ResultsOnly = () => {
      const box = document.getElementById("dex1000-results-area");
      if (!box || typeof window._buildDex1000ResultsHtml !== "function") return;
      box.innerHTML = window._buildDex1000ResultsHtml();
      bindDex1000ResultsEvents(true);
    };

    bindDex1000ResultsEvents(false);

    // IME-safe Chinese/English search: partial re-render only, never destroy <input>
    const inpQ = document.getElementById("inp-dex1000-q");
    const btnClr = document.getElementById("btn-dex1000-clr");
    if (inpQ) {
      let _isDexComposing = false;
      let _dexSearchTimer = null;
      const _applyDexSearch = () => {
        _dojoDexQuery = inpQ.value;
        _dojoDexLimit = 60;
        if (btnClr) btnClr.classList.toggle("hidden", !_dojoDexQuery);
        updateDex1000ResultsOnly();
      };
      inpQ.addEventListener("compositionstart", () => { _isDexComposing = true; });
      inpQ.addEventListener("compositionend", () => {
        _isDexComposing = false;
        clearTimeout(_dexSearchTimer);
        _applyDexSearch();
      });
      inpQ.addEventListener("input", (ev) => {
        if (_isDexComposing || (ev && ev.isComposing)) return;
        clearTimeout(_dexSearchTimer);
        _dexSearchTimer = setTimeout(_applyDexSearch, 150);
      });
    }
    if (btnClr) btnClr.onclick = () => {
      SFX.click();
      _dojoDexQuery = "";
      _dojoDexLimit = 60;
      if (inpQ) inpQ.value = "";
      btnClr.classList.add("hidden");
      updateDex1000ResultsOnly();
      if (inpQ) inpQ.focus();
    };
    const cosDojoBtn = document.getElementById("btn-dex-open-costumes");
    if (cosDojoBtn) cosDojoBtn.addEventListener("click", () => { SFX.click(); if (typeof openThemePokedexHubModal === "function") openThemePokedexHubModal({ tab: "costumes" }); });
    const btnNmGame = document.getElementById("btn-dex-nightmarket-game");
    if (btnNmGame) btnNmGame.onclick = () => { SFX.click(); openNightMarketOrderGame(); };

    const btnPlayNow = document.getElementById("btn-dex-play-now");
    if (btnPlayNow) btnPlayNow.onclick = () => {
      SFX.click();
      const tierPool = _dojoDexTier === "all" ? all1000 : all1000.filter(r => String(r[3]) === _dojoDexTier);
      const qLow = _dojoDexQuery.trim().toLowerCase();
      const pool = tierPool.filter(r => {
        if (_dojoDexCat && r[2] !== _dojoDexCat) return false;
        if (_dojoDexOnlyTodo && (dj.mastered1000 || []).includes(r[0])) return false;
        if (qLow && !r[0].toLowerCase().includes(qLow) && !r[1].toLowerCase().includes(qLow)) return false;
        return true;
      }).map(r => ({ en: r[0], zh: r[1], icon: r[4] || "🔤" }));
      if (!pool.length) return;
      if (typeof openPurinPlayQuizModal === "function") {
        openPurinPlayQuizModal({ words: pool, grade: gNum, mode: "dojo" });
      }
    };
  }

  if (!isPocketTab && !isDex1000Tab) {
    const les = activeSt.lesson;
    const coreVocab = les.vocab || [];
    const extraVocab = les.extraVocab || [];
    const vocabList = (_dojoVocabDeck === "extra" && extraVocab.length) ? extraVocab : coreVocab;

    const dCore = document.getElementById("btn-dojo-deck-core");
    const dExtra = document.getElementById("btn-dojo-deck-extra");
    if (dCore) dCore.onclick = () => { SFX.click(); _dojoVocabDeck = "core"; _dojoCardIdx = 0; _dojoPeeked = false; _dojoHeardThisRender = false; openEnglishDojoModal(activeSt.stageNum, true); };
    if (dExtra) dExtra.onclick = () => { SFX.click(); _dojoVocabDeck = "extra"; _dojoCardIdx = 0; _dojoPeeked = false; _dojoHeardThisRender = false; openEnglishDojoModal(activeSt.stageNum, true); };
    const _handleDojoSayClick = (b) => {
      const w = b.dataset.dojoSay || "";
      const r = Number(b.dataset.rate) || 0.9;
      if (w) {
        if (r <= 0.76 && typeof speakSlow === "function") speakSlow(w);
        else if (typeof speakText === "function") speakText(w, "en-US", r);
      }
      if (typeof markDailyAction === "function") markDailyAction("tts", 1);
      if (b.dataset.unlockSpoke === "1") {
        _dojoHeardThisRender = true;
        const spkBtn = document.getElementById("btn-dojo-spoke-single");
        if (spkBtn && !spkBtn.textContent.includes("已開口")) {
          spkBtn.innerHTML = _dojoWc("🗣️ 我唸完囉！");
          spkBtn.className = "btn-dojo-spoke sanrio-btn px-3.5 py-1.5 rounded-full border-2 text-xs font-black bg-[#FAD9E6] border-[#E49BB2] text-[#7A1F42] animate-pulse";
        }
      }
      const avId = b.dataset.bounceAv;
      if (avId) {
        const avEl = document.getElementById(avId);
        if (avEl) {
          avEl.classList.remove("pet-boop-squish");
          void avEl.offsetWidth;
          avEl.classList.add("pet-boop-squish");
        }
      }
    };

    const _handleDojoPocketToggle = (b, e, usePartialRefresh) => {
      if (e && typeof e.stopPropagation === "function") e.stopPropagation();
      const en = b.dataset.pocketEn;
      const vObj = vocabList.find(x => x.en === en);
      if (!vObj) return;
      if (!Array.isArray(dj.pocket)) dj.pocket = [];
      const idx = dj.pocket.findIndex(x => x && x.en === en);
      if (idx >= 0) {
        SFX.click();
        dj.pocket.splice(idx, 1);
      } else {
        if (dj.pocket.length >= 20) {
          if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
          if (typeof showToast === "function") showToast("🎒 英語小口袋已裝滿 20 個字囉！先找布丁狗收服幾個畢業吧～");
          return;
        }
        SFX.click();
        dj.pocket.unshift({ en: vObj.en, zh: vObj.zh, phonics: vObj.phonics || "", onset: vObj.onset, rime: vObj.rime, icon: vObj.icon || "🔤" });
      }
      saveState();
      const topPocketBtn = document.getElementById("btn-dojo-open-magic-pocket");
      if (topPocketBtn) topPocketBtn.innerHTML = _dojoWc(`🎒 口袋(${dj.pocket.length})`);
      if (typeof updateMagicChestBadge === "function") updateMagicChestBadge();
      if (usePartialRefresh) _refreshDojoFlashcardOnly();
      else openEnglishDojoModal(activeSt.stageNum, true);
    };

    const _handleDojoSpokeClick = (b) => {
      const en = b.dataset.dojoSpoke;
      if (!en) return;
      if (!Array.isArray(dj.spokenWords)) dj.spokenWords = [];
      if (b.id === "btn-dojo-spoke-single" && !_dojoHeardThisRender && !dj.spokenWords.includes(en)) {
        if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
        if (typeof speakText === "function") speakText(en, "en-US", 0.9);
        _dojoHeardThisRender = true;
        b.innerHTML = _dojoWc("🗣️ 我唸完囉！");
        b.className = "btn-dojo-spoke sanrio-btn px-3.5 py-1.5 rounded-full border-2 text-xs font-black bg-[#FAD9E6] border-[#E49BB2] text-[#7A1F42] animate-pulse";
        return;
      }
      if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
      const wasNew = !dj.spokenWords.includes(en);
      if (wasNew) {
        dj.spokenWords.push(en);
        if (dj.spokenWords.length > 300) dj.spokenWords.shift();
        saveState();
      }
      const spokenPool = vocabList.filter(v => dj.spokenWords.includes(v.en));
      const newSpokenCnt = spokenPool.length;
      let shouldQuiz = false;
      if (wasNew && newSpokenCnt >= 4 && vocabList.length >= 3) {
        window._dojoQuizTracker = window._dojoQuizTracker || {};
        const qKey = `${gNum}_${activeSt.stageNum}_${_dojoVocabDeck}`;
        const lastAt = window._dojoQuizTracker[qKey] || 0;
        const sinceLast = newSpokenCnt - lastAt;
        const isFinalWord = newSpokenCnt >= vocabList.length;
        const progProbMap = { 4: 0.25, 5: 0.35, 6: 0.45, 7: 0.55, 8: 0.65, 9: 0.80 };
        const prob = isFinalWord ? 1.0 : (progProbMap[newSpokenCnt] || 0.70);
        if ((isFinalWord && sinceLast >= 1) || (!isFinalWord && sinceLast >= 2 && Math.random() < prob)) {
          window._dojoQuizTracker[qKey] = newSpokenCnt;
          shouldQuiz = true;
        }
      }
      openEnglishDojoModal(activeSt.stageNum, true);
      if (shouldQuiz) {
        const target = spokenPool[Math.floor(Math.random() * spokenPool.length)] || vocabList[0];
        const others = vocabList.filter(v => v.en !== target.en).sort(() => Math.random() - 0.5).slice(0, 2);
        const qOpts = [target, ...others].sort(() => Math.random() - 0.5);
        const oldOv = document.getElementById("dojo-purin-quiz-overlay");
        if (oldOv) oldOv.remove();
        const ov = document.createElement("div");
        ov.id = "dojo-purin-quiz-overlay";
        ov.className = "fixed inset-0 bg-black/50 flex items-center justify-center p-3 overscroll-none";
        ov.style.zIndex = "9999";
        ov.style.touchAction = "none";
        ov.innerHTML = `
          <div class="w-[94vw] max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-4 border-amber-300 shadow-2xl p-5 space-y-3.5 text-center relative" style="touch-action:pan-y;">
            <div class="flex flex-col items-center gap-1.5">
              <div class="w-20 h-20 rounded-full bg-white border-4 border-amber-300 overflow-hidden shadow-md animate-bounce"><img decoding="sync" src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></div>
              <div class="text-lg font-black text-amber-900">🍮 布丁狗突擊小互動！</div>
              <div class="text-sm font-bold text-stone-600">剛唸過的字裡，先點喇叭聽布丁狗唸的是哪一個？</div>
            </div>
            <div class="flex items-center justify-center gap-2.5">
              <button id="btn-dojo-pq-say" type="button" class="sanrio-btn px-4 py-2 rounded-full bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-900 text-sm font-black">🔊 聽布丁狗唸</button>
              <button id="btn-dojo-pq-slow" type="button" class="sanrio-btn px-4 py-2 rounded-full bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-900 text-sm font-black">🐢 慢速聽</button>
            </div>
            <div class="grid grid-cols-1 gap-2.5 pt-1">
              ${qOpts.map(o => `<button type="button" data-pq-en="${escapeHtmlSafe(o.en)}" class="btn-pq-opt sanrio-btn py-3.5 px-4 rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-300 text-base font-black text-stone-800 shadow-xs">${escapeHtmlSafe(o.zh)}</button>`).join("")}
            </div>
            <div id="dojo-pq-fb" class="text-sm font-black text-amber-900 min-h-[22px]"></div>
            <button id="btn-dojo-pq-done" type="button" class="hidden sanrio-btn w-full py-3 rounded-2xl bg-[#D6F3E6] hover:bg-[#D6F3E6] text-[#16543E] text-base font-black shadow border border-[#79C7A6]">✨ 繼續練功</button>
          </div>`;
        document.body.appendChild(ov);
        if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
        let pqSlowT = null;
        const closeOv = () => {
          if (pqSlowT) { clearTimeout(pqSlowT); pqSlowT = null; }
          if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
          if (ov && ov.parentNode) ov.remove();
          if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
        };
        document.getElementById("btn-dojo-pq-done").onclick = closeOv;
        document.getElementById("btn-dojo-pq-say").onclick = () => { if (typeof speakText === "function") speakText(target.en, "en-US", 0.88); };
        document.getElementById("btn-dojo-pq-slow").onclick = () => {
          if (typeof speakSlow === "function") speakSlow(target.en);
          else if (typeof speakText === "function") speakText(target.en, "en-US", 0.48);
        };
        let pqSolved = false;
        ov.querySelectorAll(".btn-pq-opt").forEach(qb => qb.onclick = () => {
          if (pqSolved) return;
          const fb = document.getElementById("dojo-pq-fb");
          if (qb.dataset.pqEn === target.en) {
            pqSolved = true;
            SFX.win();
            if (typeof confetti === "function") confetti({ particleCount: 60, spread: 70, origin: { y: 0.55 } });
            qb.className = "btn-pq-opt sanrio-btn py-3.5 px-4 rounded-2xl bg-emerald-100 border-2 border-emerald-500 text-base font-black text-emerald-900 shadow-xs";
            if (fb) fb.innerHTML = _dojoWc(`🎉 真的有聽懂耶！就是「${escapeHtmlSafe(target.en)}（${escapeHtmlSafe(target.zh)}）」！`);
            const doneBtn = document.getElementById("btn-dojo-pq-done");
            if (doneBtn) doneBtn.classList.remove("hidden");
          } else {
            if (typeof SFX.petBoop === "function") SFX.petBoop();
            qb.className = "btn-pq-opt sanrio-btn py-3.5 px-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-base font-black text-rose-400 opacity-75";
            if (fb) fb.innerHTML = _dojoWc("💡 差一點點！布丁狗再偷偷唸慢一點給你聽喔～");
            if (pqSlowT) clearTimeout(pqSlowT);
            pqSlowT = setTimeout(() => {
              pqSlowT = null;
              if (!document.body.contains(ov)) return;
              if (typeof speakSlow === "function") speakSlow(target.en);
              else if (typeof speakText === "function") speakText(target.en, "en-US", 0.48);
            }, 260);
          }
        });
      }
    };

    const _rebindDojoFlashcardSlot = () => {
      const slot = document.getElementById("dojo-flashcard-slot");
      if (!slot) return;
      const pk = slot.querySelector("#dojo-card-peek");
      if (pk) pk.onclick = () => { SFX.click(); _dojoPeeked = !_dojoPeeked; _refreshDojoFlashcardOnly(); };
      const pv = slot.querySelector("#btn-dojo-prev-card");
      const nx = slot.querySelector("#btn-dojo-next-card");
      if (pv) pv.onclick = () => { if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio(); SFX.click(); _dojoCardIdx = (_dojoCardIdx - 1 + vocabList.length) % vocabList.length; _dojoPeeked = false; _dojoHeardThisRender = false; _refreshDojoFlashcardOnly(); };
      if (nx) nx.onclick = () => { if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio(); SFX.click(); _dojoCardIdx = (_dojoCardIdx + 1) % vocabList.length; _dojoPeeked = false; _dojoHeardThisRender = false; _refreshDojoFlashcardOnly(); };
      slot.querySelectorAll(".btn-dojo-say").forEach(b => { b.onclick = () => _handleDojoSayClick(b); });
      slot.querySelectorAll(".btn-dojo-spoke").forEach(b => { b.onclick = () => _handleDojoSpokeClick(b); });
      slot.querySelectorAll(".btn-dojo-pocket").forEach(b => { b.onclick = (e) => _handleDojoPocketToggle(b, e, true); });
    };
    const _refreshDojoFlashcardOnly = () => {
      const slot = document.getElementById("dojo-flashcard-slot");
      if (slot && typeof window._dojoRefreshFlashcardBuilder === "function") {
        slot.innerHTML = _dojoWc(window._dojoRefreshFlashcardBuilder());
        _rebindDojoFlashcardSlot();
      } else {
        openEnglishDojoModal(activeSt.stageNum, true);
      }
    };
    const peekCard = document.getElementById("dojo-card-peek");
    if (peekCard) peekCard.onclick = () => { SFX.click(); _dojoPeeked = !_dojoPeeked; _refreshDojoFlashcardOnly(); };

    const vSingle = document.getElementById("btn-dojo-view-single");
    const vList = document.getElementById("btn-dojo-view-list");
    const mMatch = document.getElementById("btn-dojo-mini-match");
    const mSpell = document.getElementById("btn-dojo-mini-spell");
    const mClose = document.getElementById("btn-dojo-mini-close");
    if (vSingle) vSingle.onclick = () => { SFX.click(); _dojoCardView = "single"; _dojoMiniMode = "none"; openEnglishDojoModal(activeSt.stageNum, true); };
    if (vList) vList.onclick = () => { SFX.click(); _dojoCardView = "list"; _dojoMiniMode = "none"; openEnglishDojoModal(activeSt.stageNum, true); };
    if (mMatch) mMatch.onclick = () => { SFX.click(); _dojoMiniMode = "match"; openEnglishDojoModal(activeSt.stageNum, true); };
    if (mSpell) mSpell.onclick = () => { SFX.click(); _dojoMiniMode = "spell"; openEnglishDojoModal(activeSt.stageNum, true); };
    if (mClose) mClose.onclick = () => { SFX.click(); _dojoMiniMode = "none"; openEnglishDojoModal(activeSt.stageNum, true); };

    const prevBtn = document.getElementById("btn-dojo-prev-card");
    const nextBtn = document.getElementById("btn-dojo-next-card");
    if (prevBtn) prevBtn.onclick = () => { if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio(); SFX.click(); _dojoCardIdx = (_dojoCardIdx - 1 + vocabList.length) % vocabList.length; _dojoPeeked = false; _dojoHeardThisRender = false; _refreshDojoFlashcardOnly(); };
    if (nextBtn) nextBtn.onclick = () => { if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio(); SFX.click(); _dojoCardIdx = (_dojoCardIdx + 1) % vocabList.length; _dojoPeeked = false; _dojoHeardThisRender = false; _refreshDojoFlashcardOnly(); };

    const mNone = document.getElementById("btn-dojo-mask-none");
    const mZh = document.getElementById("btn-dojo-mask-zh");
    const mEn = document.getElementById("btn-dojo-mask-en");
    if (mNone) mNone.onclick = () => { SFX.click(); _dojoMaskMode = "none"; _dojoPeeked = false; openEnglishDojoModal(activeSt.stageNum, true); };
    if (mZh) mZh.onclick = () => { SFX.click(); _dojoMaskMode = "hideZh"; _dojoPeeked = false; openEnglishDojoModal(activeSt.stageNum, true); };
    if (mEn) mEn.onclick = () => { SFX.click(); _dojoMaskMode = "hideEn"; _dojoPeeked = false; openEnglishDojoModal(activeSt.stageNum, true); };

    const tDlg = document.getElementById("btn-dojo-toggle-dlg");
    if (tDlg) tDlg.onclick = () => { SFX.click(); _dojoHideDlgZh = !_dojoHideDlgZh; openEnglishDojoModal(activeSt.stageNum, true); };

    const goWuBtn = document.getElementById("btn-dojo-next-to-wu");
    if (goWuBtn) goWuBtn.onclick = () => { SFX.click(); _dojoStepTab = "warmup"; openEnglishDojoModal(activeSt.stageNum, true); };

    document.querySelectorAll(".btn-dojo-swap").forEach(b => b.addEventListener("click", () => {
      SFX.click();
      _dojoSwapIdx = Number(b.dataset.swapIdx) || 0;
      openEnglishDojoModal(activeSt.stageNum, true);
    }));

    // 3-Dog Grammar Coach bug fix buttons
    document.querySelectorAll(".btn-dojo-bug").forEach(b => b.addEventListener("click", () => {
      const bi = Number(b.dataset.bugIdx);
      const oi = Number(b.dataset.bugOpt);
      const bg = (les.grammarBugs || [])[bi];
      if (!bg) return;
      const fb = document.getElementById(`dojo-bug-fb-${bi}`);
      if (oi === bg.ans) {
        SFX.win();
        b.className = "btn-dojo-bug sanrio-btn py-1.5 px-2 rounded-xl border-2 border-emerald-500 bg-emerald-100 text-xs font-black text-emerald-900 text-left";
        if (fb) {
          fb.className = "text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800";
          fb.innerHTML = _dojoWc("🍮 布丁狗：「哇～太厲害了，你也學會這招囉！」");
        }
      } else {
        if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
        b.className = "btn-dojo-bug sanrio-btn py-1.5 px-2 rounded-xl border-2 border-rose-300 bg-rose-50 text-xs font-black text-rose-700 text-left";
        if (fb) {
          fb.className = "text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900";
          fb.innerHTML = _dojoWc("🐾 帕恰狗：「差一點點！再看一次上面的示範和提示喔～」");
        }
      }
    }));

    // Match mini-game (4 pairs)
    let selEn = "";
    let matchedCnt = 0;
    const totalMatchPairs = Math.min(4, vocabList.length);
    document.querySelectorAll(".btn-match-en").forEach(b => b.addEventListener("click", () => {
      if (b.disabled) return;
      selEn = b.dataset.matchEn || "";
      if (typeof speakText === "function") speakText(selEn, "en-US", 0.88);
      document.querySelectorAll(".btn-match-en").forEach(x => { if (!x.disabled) x.classList.remove("ring-2", "ring-sky-500", "bg-sky-100"); });
      b.classList.add("ring-2", "ring-sky-500", "bg-sky-100");
    }));
    document.querySelectorAll(".btn-match-zh").forEach(b => b.addEventListener("click", () => {
      if (b.disabled || !selEn) return;
      const fb = document.getElementById("dojo-match-fb");
      if (b.dataset.matchZh === selEn) {
        SFX.win();
        matchedCnt++;
        b.disabled = true;
        b.className = "btn-match-zh w-full py-2.5 px-2 rounded-xl bg-emerald-100 border-2 border-emerald-400 text-xs font-black text-emerald-800";
        const enBtn = Array.from(document.querySelectorAll(".btn-match-en")).find(x => x.dataset.matchEn === selEn);
        if (enBtn) { enBtn.disabled = true; enBtn.className = "btn-match-en w-full py-2.5 px-2 rounded-xl bg-emerald-100 border-2 border-emerald-400 text-xs font-black text-emerald-800"; enBtn.innerHTML = _dojoWc(`✅ ${escapeHtmlSafe(selEn)}`); }
        selEn = "";
        if (matchedCnt >= totalMatchPairs) {
          if (fb) fb.innerHTML = _dojoWc("🎉 全配對成功！🐾 帕恰狗給你一個超級擊掌！");
          const nxtBtn = document.getElementById("btn-dojo-match-next");
          if (nxtBtn) nxtBtn.classList.remove("hidden");
        } else if (fb) {
          fb.innerHTML = _dojoWc("🍮 軟綿綿答對了！繼續配對下一個～");
        }
      } else {
        if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
        if (fb) fb.innerHTML = _dojoWc("💡 沒關係！再點一次左邊喇叭聽聽看喔～");
      }
    }));
    const nxtMatchBtn = document.getElementById("btn-dojo-match-next");
    if (nxtMatchBtn) nxtMatchBtn.onclick = () => { SFX.click(); _dojoMatchRound++; openEnglishDojoModal(activeSt.stageNum, true); };

    // Spell blocks
    if (window._dojoSpellNextTimer) { clearTimeout(window._dojoSpellNextTimer); window._dojoSpellNextTimer = null; }
    let spellBlockSolved = false;
    document.querySelectorAll(".btn-spell-pick").forEach(b => b.addEventListener("click", () => {
      if (spellBlockSolved) return;
      const pick = b.dataset.spellPick;
      const ans = b.dataset.spellAns;
      const fb = document.getElementById("dojo-spell-fb");
      const slot = document.getElementById("dojo-spell-slot");
      if (pick === ans) {
        spellBlockSolved = true;
        SFX.win();
        if (slot) { slot.textContent = ans; slot.className = "inline-block px-2.5 py-0.5 mx-0.5 rounded-lg bg-emerald-100 border-2 border-emerald-400 text-emerald-800"; }
        if (fb) { fb.className = "text-xs font-black text-emerald-700"; fb.innerHTML = _dojoWc("🎉 拼對了！🍮 布丁狗送你一個大讚！"); }
        if (window._dojoSpellNextTimer) clearTimeout(window._dojoSpellNextTimer);
        window._dojoSpellNextTimer = setTimeout(() => {
          window._dojoSpellNextTimer = null;
          if (!document.getElementById("dojo-spell-slot")) return;
          _dojoCardIdx = (_dojoCardIdx + 1) % vocabList.length;
          openEnglishDojoModal(activeSt.stageNum, true);
        }, 1100);
      } else {
        if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
        if (fb) { fb.className = "text-xs font-black text-amber-800"; fb.innerHTML = _dojoWc("💡 差一點點！點「🐢 慢速」再聽聽最前面的聲音喔！"); }
      }
    }));

    // Pocket toggle (shared handler with 20-word cap & top count sync)
    document.querySelectorAll(".btn-dojo-pocket").forEach(b => {
      const inFlashSlot = !!b.closest("#dojo-flashcard-slot");
      b.onclick = (e) => _handleDojoPocketToggle(b, e, inFlashSlot);
    });

    // Anti-mash Spoken button + Purin 5-word Blind Listening Check (shared handler)
    document.querySelectorAll(".btn-dojo-spoke").forEach(b => {
      b.onclick = () => _handleDojoSpokeClick(b);
    });

    // Upgraded List View interactive handlers (Tap-to-Speak/Peek, Radio Auto-Read, Filter)
    const stopDojoListRadio = () => {
      window._dojoListRadioRunning = false;
      if (window._dojoListRadioTimer) { clearTimeout(window._dojoListRadioTimer); window._dojoListRadioTimer = null; }
      document.querySelectorAll(".dojo-list-card").forEach(el => el.classList.remove("ring-2", "ring-pink-400", "bg-pink-50/70"));
    };
    stopDojoListRadio();
    const startDojoListRadio = (rateVal) => {
      const cards = Array.from(document.querySelectorAll(".dojo-list-card"));
      if (!cards.length) return;
      stopDojoListRadio();
      window._dojoListRadioRunning = true;
      const rBtn = document.getElementById("btn-dojo-list-radio");
      if (rBtn) { rBtn.textContent = "■ 停止連唸"; rBtn.className = "sanrio-btn px-2.5 py-1 rounded-full text-[11px] font-black border bg-[#FDE2E6] text-[#8E2D3D] border-[#EA9AA8] animate-pulse"; }
      let idx = 0;
      const playNext = () => {
        if (!window._dojoListRadioRunning || idx >= cards.length || !document.getElementById("dojo-list-row-0")) {
          stopDojoListRadio();
          const rb2 = document.getElementById("btn-dojo-list-radio");
          if (rb2) { rb2.innerHTML = _dojoWc("📻 全頁連唸"); rb2.className = "sanrio-btn px-2.5 py-1 rounded-full text-[11px] font-black border bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]"; }
          return;
        }
        cards.forEach(el => el.classList.remove("ring-2", "ring-pink-400", "bg-pink-50/70"));
        const c = cards[idx];
        c.classList.add("ring-2", "ring-pink-400", "bg-pink-50/70");
        try { c.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
        const wordEn = c.getAttribute("data-list-en") || "";
        if (wordEn && typeof speakText === "function") speakText(wordEn, "en-US", rateVal);
        idx += 1;
        window._dojoListRadioTimer = setTimeout(playNext, rateVal <= 0.76 ? 2600 : 1900);
      };
      playNext();
    };
    const btnListRadio = document.getElementById("btn-dojo-list-radio");
    if (btnListRadio) btnListRadio.onclick = () => {
      SFX.click();
      if (window._dojoListRadioRunning) {
        stopDojoListRadio();
        if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
        btnListRadio.innerHTML = _dojoWc("📻 全頁連唸");
        btnListRadio.className = "sanrio-btn px-2.5 py-1 rounded-full text-[11px] font-black border bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]";
      } else {
        startDojoListRadio(0.88);
      }
    };
    const btnListRadioSlow = document.getElementById("btn-dojo-list-radio-slow");
    if (btnListRadioSlow) btnListRadioSlow.onclick = () => { SFX.click(); startDojoListRadio(0.48); };
    const btnFAll = document.getElementById("btn-dojo-list-filter-all");
    if (btnFAll) btnFAll.onclick = () => { SFX.click(); stopDojoListRadio(); window._dojoListFilter = "all"; openEnglishDojoModal(activeSt.stageNum, true); };
    const btnFTodo = document.getElementById("btn-dojo-list-filter-todo");
    if (btnFTodo) btnFTodo.onclick = () => { SFX.click(); stopDojoListRadio(); window._dojoListFilter = "unspoken"; openEnglishDojoModal(activeSt.stageNum, true); };
    document.querySelectorAll(".dojo-list-tap-area").forEach(el => el.addEventListener("click", () => {
      const wEn = el.getAttribute("data-list-tap") || "";
      if (wEn && typeof speakText === "function") speakText(wEn, "en-US", 0.88);
      if (_dojoMaskMode !== "none" && wEn) {
        if (!window._dojoListPeekSet) window._dojoListPeekSet = new Set();
        if (window._dojoListPeekSet.has(wEn)) window._dojoListPeekSet.delete(wEn);
        else window._dojoListPeekSet.add(wEn);
        openEnglishDojoModal(activeSt.stageNum, true);
      }
    }));

    // v6.5.6 Bind "布丁狗一起玩", "魔法口袋", and "🎬 開演！" sequential Theater playback
    const stopTheaterPlay = () => {
      window._dojoTheaterPlaying = false;
      if (window._dojoTheaterTimer) { clearTimeout(window._dojoTheaterTimer); window._dojoTheaterTimer = null; }
      document.querySelectorAll(".dojo-dlg-row").forEach(el => el.classList.remove("ring-2", "ring-pink-400", "bg-pink-50/70"));
      const tp = document.getElementById("btn-dojo-theater-play");
      if (tp) { tp.innerHTML = _dojoWc("🎬 開演！"); tp.className = "sanrio-btn px-3 py-1.5 rounded-full bg-gradient-to-r from-[#FCE1EC] to-[#F5C5D9] hover:from-[#FAD9E6] hover:to-[#F2B5CF] border border-[#E49BB2] text-[#7A1F42] text-xs font-black shadow-xs flex items-center gap-1 whitespace-nowrap border border-[#E49BB2]"; }
    };
    stopTheaterPlay();
    const btnTheaterPlay = document.getElementById("btn-dojo-theater-play");
    if (btnTheaterPlay) {
      btnTheaterPlay.onclick = () => {
        SFX.click();
        if (window._dojoTheaterPlaying) {
          stopTheaterPlay();
          if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
          return;
        }
        const rows = Array.from(document.querySelectorAll(".dojo-dlg-row"));
        if (!rows.length) return;
        window._dojoTheaterPlaying = true;
        btnTheaterPlay.textContent = "■ 停演";
        btnTheaterPlay.className = "sanrio-btn px-3 py-1.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-xs font-black shadow-xs flex items-center gap-1 whitespace-nowrap animate-pulse border border-[#EA9AA8]";
        let ri = 0;
        const playRow = () => {
          if (!window._dojoTheaterPlaying || ri >= rows.length || !document.getElementById("dojo-dlg-row-0")) {
            stopTheaterPlay();
            return;
          }
          rows.forEach(el => el.classList.remove("ring-2", "ring-pink-400", "bg-pink-50/70"));
          const r = rows[ri];
          r.classList.add("ring-2", "ring-pink-400", "bg-pink-50/70");
          const avEl = document.getElementById(`dojo-av-${ri}`);
          if (avEl) { avEl.classList.add("animate-bounce"); setTimeout(() => avEl.classList.remove("animate-bounce"), 950); }
          const lineEn = r.getAttribute("data-dlg-en") || "";
          if (lineEn && typeof speakText === "function") speakText(lineEn, "en-US", 0.88);
          // Estimate natural duration by word count + 0.9s pause
          const wordCnt = Math.max(3, lineEn.split(/\s+/).filter(Boolean).length);
          const waitMs = Math.min(5800, Math.max(2200, wordCnt * 420 + 950));
          ri += 1;
          window._dojoTheaterTimer = setTimeout(playRow, waitMs);
        };
        playRow();
      };
    }
    const btnPlayPurin = document.getElementById("btn-dojo-play-purin");
    if (btnPlayPurin) btnPlayPurin.onclick = () => {
      SFX.click();
      stopDojoListRadio();
      if (typeof openPurinPlayQuizModal === "function") {
        openPurinPlayQuizModal({ words: vocabList, grade: gNum, mode: "dojo" });
      }
    };
    const btnOpenMagicPocket = document.getElementById("btn-dojo-open-magic-pocket");
    if (btnOpenMagicPocket) btnOpenMagicPocket.onclick = () => {
      SFX.click();
      stopDojoListRadio();
      stopTheaterPlay();
      if (typeof openMagicPocketModal === "function") openMagicPocketModal({ fromCottage: false, returnStageNum: activeSt.stageNum });
    };

    // Zero-HP 3-question warmup
    const wuDoneSet = new Set();
    const wuTotal = (les.warmup || []).length;
    const cheers = ["🍮 軟綿綿滿分！布丁狗幫你拍拍手～", "🐾 帕恰狗給你一個超級擊掌！", "✨ 太神啦！語感越來越棒囉！"];
    document.querySelectorAll(".btn-dojo-wu").forEach(b => b.addEventListener("click", () => {
      const wi = Number(b.dataset.wuIdx);
      const oi = Number(b.dataset.optIdx);
      const wObj = (les.warmup || [])[wi];
      if (!wObj || wuDoneSet.has(wi)) return;
      const fb = document.getElementById(`dojo-wu-fb-${wi}`);
      if (oi === wObj.ans) {
        SFX.win();
        wuDoneSet.add(wi);
        b.className = "btn-dojo-wu sanrio-btn py-2 px-2.5 rounded-xl border-2 border-emerald-500 bg-emerald-100 text-xs font-black text-emerald-900 text-left";
        if (fb) {
          fb.className = "text-xs font-bold px-2.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-800";
          fb.innerHTML = _dojoWc(`✅ ${cheers[wi % cheers.length]}`);
        }
        if (wuDoneSet.size >= wuTotal) {
          const pKey = `${activeGrade}_${activeSt.id}`;
          dj.progress[pKey] = (dj.progress[pKey] || 0) + 1;
          if (!_dojoPortalGrade) dj.warmupStageId = `${CLOUD_GRADE}_${activeSt.id}`;
          let rTxt = `🌟 暖身完成！本關已累積練功 ${dj.progress[pKey]} 次${!_dojoPortalGrade ? "，下一場挑戰獲得 經驗 +15% 熱身加成！" : "！"}`;
          if ((dj.dailyReward.count || 0) < 2) {
            dj.dailyReward.count = (dj.dailyReward.count || 0) + 1;
            state.stars = (state.stars || 0) + 15;
            state.bondExp = (state.bondExp || 0) + 2;
            if (typeof addPetEggProgress === "function") addPetEggProgress(1);
            rTxt = `🎉 練功元氣達成！獲得 +15⭐、孵蛋 +1、友誼 +2${!_dojoPortalGrade ? "，且挑戰本關經驗 +15%！" : "！"}`;
          }
          saveState();
          renderHUD();
          if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.6 } });
          const compBox = document.getElementById("dojo-wu-complete");
          const rEl = document.getElementById("dojo-wu-reward-txt");
          if (rEl) rEl.innerHTML = _dojoWc(rTxt);
          if (compBox) compBox.classList.remove("hidden");
          const goBtn = document.getElementById("btn-dojo-go-battle");
          if (goBtn) goBtn.onclick = () => { SFX.click(); _dojoPortalGrade = ""; closeModal(true); startStage(activeSt.id); };
          const pbBtn = document.getElementById("btn-dojo-portal-back");
          if (pbBtn) pbBtn.onclick = () => { SFX.click(); _dojoPortalGrade = ""; openEnglishDojoModal(1, false); };
        }
      } else {
        if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
        b.className = "btn-dojo-wu sanrio-btn py-2 px-2.5 rounded-xl border-2 border-rose-300 bg-rose-50 text-xs font-black text-rose-700 text-left";
        if (fb) {
          fb.className = "text-xs font-bold px-2.5 py-1.5 rounded-xl bg-amber-100 text-amber-900";
          fb.innerHTML = _dojoWc(`💡 沒關係不扣血！小提示：${escapeHtmlSafe(wObj.hint || "再試試看另一個選項喔！")}`);
        }
      }
    }));
  }
}

function openSpecialHubModal(activeTab = null) {
  const wrongCnt = (state.wrongBank || []).length;
  const dueWrongCnt = (typeof getDueWrongEntries === "function") ? getDueWrongEntries().length : wrongCnt;
  const bestFloor = state.bestTowerFloor || 0;
  const dungeonCnt = (state.dungeons || []).filter(d => !d.archived).length;
  const vocabDeckCnt = (state.vocabDecks || []).filter(d => !d.archived).length;
  const spRem = (typeof getSpecialFullQuotaLeft === "function") ? getSpecialFullQuotaLeft() : 3;
  const pocketCnt = (ensureEnglishDojoState().pocket || []).length;

  // v6.9.1 Plan B: 智慧動態預設（有到期錯題先開「考前練功」，已清完則直開「遊戲派對」）
  const validTabs = ["study", "party", "ai"];
  const curTab = (activeTab && validTabs.includes(activeTab)) ? activeTab : (dueWrongCnt > 0 ? "study" : "party");

  const tabMeta = [
    { id: "study", icon: "./assets/images/icons/icon_mode_target.webp", label: "自主練功", activeCls: "bg-gradient-to-r from-[#FDECC8] to-[#FCE0E6] text-[#7A3B1E] border-[#E3AE88] shadow-2xs", badge: dueWrongCnt > 0 ? dueWrongCnt : 0 },
    { id: "party", icon: "./assets/images/icons/icon_mode_party.webp", label: "遊戲派對", activeCls: "bg-gradient-to-r from-[#E4DDF8] to-[#FBDCE9] text-[#532E78] border-[#C2A4DF] shadow-2xs", badge: 0 },
    { id: "ai", icon: "./assets/images/icons/icon_mode_camera.webp", label: "AI 拍照館", activeCls: "bg-gradient-to-r from-[#F5DCF7] to-[#DFEAFA] text-[#5B2E7A] border-[#CCA3DE] shadow-2xs", badge: 0 }
  ];

  const tabsHtml = tabMeta.map(t => {
    const isAct = t.id === curTab;
    const badgeHtml = t.badge > 0
      ? `<span class="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-black leading-none ${isAct ? "bg-white text-rose-600" : "bg-[#FDE2E6] text-[#8E2D3D] animate-pulse"}">${t.badge > 99 ? "99+" : t.badge}</span>`
      : "";
    return `<button type="button" data-hub-tab="${t.id}" class="hub-tab-btn sanrio-btn py-2 px-1.5 rounded-2xl border-2 text-xs sm:text-[13px] font-black flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${isAct ? t.activeCls : "bg-white border-pink-200 text-stone-700 hover:bg-pink-50"}"><img decoding="sync" src="${t.icon}" alt="" class="w-4 h-4 object-contain shrink-0" /><span>${t.label}</span>${badgeHtml}</button>`;
  }).join("");

  let panelHtml = "";
  if (curTab === "study") {
    panelHtml = `
      <div class="space-y-2.5">
        <button id="hub-go-starlight-exam" class="sanrio-btn w-full p-3 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 flex items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center gap-2.5 text-left min-w-0">
            <img decoding="sync" src="./assets/images/icons/icon_mode_target.webp" alt="星光自選挑戰" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-amber-950 whitespace-nowrap">星光自選挑戰</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 whitespace-nowrap">自選 1–6 關單元練習</span>
              </div>
              <div class="text-[11px] font-bold text-stone-600 truncate">自由挑選單元・10/20 題輕鬆練＋小夥伴成長紀錄！</div>
            </div>
          </div>
          <span class="text-xs font-black text-amber-800 shrink-0 whitespace-nowrap">開始 ➜</span>
        </button>

        <button id="hub-go-purify" class="sanrio-btn w-full p-3 rounded-2xl border-2 ${dueWrongCnt > 0 ? "border-rose-400 bg-gradient-to-r from-rose-50 via-pink-50 to-purple-50 hover:from-rose-100 hover:to-purple-100" : "border-purple-300 bg-gradient-to-r from-purple-50 via-white to-pink-50 hover:bg-purple-100"} flex items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center gap-2.5 text-left min-w-0">
            <img decoding="sync" src="./assets/images/icons/icon_mode_clock.webp" alt="記憶小鬧鐘" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-purple-900 whitespace-nowrap">記憶小鬧鐘</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${dueWrongCnt > 0 ? "bg-rose-100 border border-rose-300 text-rose-900" : "bg-purple-100 border border-purple-300 text-purple-900"} whitespace-nowrap">${dueWrongCnt > 0 ? `今日到期 ${dueWrongCnt} 題` : (wrongCnt > 0 ? `共 ${wrongCnt} 題待記` : "錯題全清空 ✨")}</span>
              </div>
              <div class="text-[11px] font-bold text-stone-600 truncate">1→3→7 天間隔記憶複習・每日首輪 +20⭐/+25 經驗！</div>
            </div>
          </div>
          <span class="text-xs font-black ${dueWrongCnt > 0 ? "text-rose-700" : "text-purple-700"} shrink-0 whitespace-nowrap">暖身 ➜</span>
        </button>

        <button id="hub-go-en-dojo" class="sanrio-btn w-full p-3 rounded-2xl border-2 border-sky-300 bg-gradient-to-r from-sky-50 via-amber-50 to-pink-50 hover:from-sky-100 hover:to-pink-100 flex items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center gap-2.5 text-left min-w-0">
            <img decoding="sync" src="./assets/images/icons/icon_mode_school.webp" alt="星光英文練功房" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-sky-900 whitespace-nowrap">星光英文練功房</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-900 whitespace-nowrap">對應 1–6 關教學</span>
                <span id="hub-sp-pocket-pill" class="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 whitespace-nowrap">🎒 口袋 ${pocketCnt}</span>
              </div>
              <div class="text-[11px] font-bold text-stone-600 truncate">拆音字卡＋布丁小劇場＋零扣血暖身，練完再戰經驗 +15%！</div>
            </div>
          </div>
          <span class="text-xs font-black text-sky-700 shrink-0 whitespace-nowrap">練功 ➜</span>
        </button>
      </div>`;
  } else if (curTab === "party") {
    panelHtml = `
      <div class="grid grid-cols-2 gap-2.5">
        <button id="hub-go-tower" class="sanrio-btn p-3 rounded-2xl border-2 border-[#D0D3EE] bg-[#FFFDF9] hover:bg-indigo-50/60 flex flex-col items-center justify-center gap-1 text-center shadow-2xs">
          <img decoding="sync" src="./assets/images/icons/icon_mode_tower.webp" alt="星光無限塔" class="w-12 h-12 object-contain drop-shadow-xs" />
          <span class="text-sm font-black text-indigo-900 whitespace-nowrap">星光無限塔</span>
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E4E7FA] text-[#3B3F8A]">最高第 ${bestFloor} 層</span>
        </button>

        <button id="hub-go-coop" class="sanrio-btn p-3 rounded-2xl border-2 border-[#C2E2DA] bg-[#FFFDF9] hover:bg-teal-50/60 flex flex-col items-center justify-center gap-1 text-center shadow-2xs">
          <img decoding="sync" src="./assets/images/icons/icon_mode_party.webp" alt="雙人派對＆連線" class="w-12 h-12 object-contain drop-shadow-xs" />
          <span class="text-sm font-black text-teal-900 whitespace-nowrap">雙人派對＆連線</span>
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#D7F0E9] text-[#1D5C50]">同機5玩法＋連線對戰</span>
        </button>

        <button id="hub-go-monopoly" class="sanrio-btn p-3 rounded-2xl border-2 border-[#EED2DC] bg-[#FFFDF9] hover:bg-pink-50/60 flex flex-col items-center justify-center gap-1 text-center shadow-2xs">
          <img decoding="sync" src="./assets/images/icons/icon_mode_monopoly.webp" alt="三麗鷗大富翁" class="w-12 h-12 object-contain drop-shadow-xs" />
          <span class="text-sm font-black text-pink-900 whitespace-nowrap">三麗鷗大富翁</span>
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FCE2EB] text-[#8A2F50]">完賽 ${state.monopolyClears || 0} 局</span>
        </button>

        <button id="hub-go-tf" class="sanrio-btn p-3 rounded-2xl border-2 border-[#F0CFD4] bg-[#FFFDF9] hover:bg-rose-50/60 flex flex-col items-center justify-center gap-1 text-center shadow-2xs">
          <img decoding="sync" src="./assets/images/icons/icon_mode_blitz.webp" alt="是非快打作戰" class="w-12 h-12 object-contain drop-shadow-xs" />
          <span class="text-sm font-black text-rose-900 whitespace-nowrap">是非快打作戰</span>
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D]">最高 ${state.bestTfScore || 0} 題</span>
        </button>

        <button id="hub-go-match" class="sanrio-btn p-3 rounded-2xl border-2 border-[#ECDAB8] bg-[#FFFDF9] hover:bg-amber-50/60 flex flex-col items-center justify-center gap-1 text-center shadow-2xs">
          <img decoding="sync" src="./assets/images/icons/icon_mode_memory.webp" alt="知識配對連連看" class="w-12 h-12 object-contain drop-shadow-xs" />
          <span class="text-sm font-black text-amber-900 whitespace-nowrap">知識配對連連看</span>
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FDEFD1] text-[#7A4B0E]">過關 ${state.matchClears || 0} 次</span>
        </button>

        <button id="hub-go-math" class="sanrio-btn p-3 rounded-2xl border-2 border-[#C5DFEE] bg-[#FFFDF9] hover:bg-sky-50/60 flex flex-col items-center justify-center gap-1 text-center shadow-2xs">
          <img decoding="sync" src="./assets/images/icons/icon_mode_math.webp" alt="數學心算大鍵盤" class="w-12 h-12 object-contain drop-shadow-xs" />
          <span class="text-sm font-black text-sky-900 whitespace-nowrap">數學心算大鍵盤</span>
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#DCF0FA] text-[#1D5475]">最高 ${state.bestMathScore || 0} 題</span>
        </button>

        <button id="hub-go-en-camp" class="sanrio-btn col-span-2 p-3 rounded-2xl border-2 border-[#DCCCF0] bg-gradient-to-r from-[#F9F6FF] via-[#FFFDF9] to-[#F3F8FF] hover:from-[#F2ECFF] hover:to-[#EBF3FF] flex items-center justify-between gap-2 shadow-2xs">
          <div class="flex items-center gap-2.5 text-left min-w-0">
            <img decoding="sync" src="./assets/images/icons/icon_park_training.webp" alt="英文互動特訓營" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-violet-900 whitespace-nowrap">英文互動特訓營</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EDE3FA] text-[#553185] whitespace-nowrap">6 款基本功特訓</span>
              </div>
              <div class="text-[11px] font-bold text-stone-600 truncate">句型火車、文法偵探、3 階聽寫、分類、口說、聽力拼字！</div>
            </div>
          </div>
          <span class="text-xs font-black text-violet-700 shrink-0 whitespace-nowrap">進入 ➜</span>
        </button>

        <button id="hub-go-en-playground" class="sanrio-btn col-span-2 p-3 rounded-2xl border-2 border-[#F4C4D8] bg-gradient-to-r from-[#FFF6FA] via-[#FFFDF9] to-[#FFF8EA] hover:from-[#FDECF4] hover:to-[#FEF1D8] flex items-center justify-between gap-2 shadow-2xs">
          <div class="flex items-center gap-2.5 text-left min-w-0">
            <img decoding="sync" src="./assets/images/icons/icon_stage_circus.webp" alt="英文趣味遊樂場" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-[#7A2044] whitespace-nowrap">英文趣味遊樂場</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FCE2EC] text-[#8E2A54] whitespace-nowrap">${(() => { const pg = (typeof ensureEnPlaygroundState === "function") ? ensureEnPlaygroundState() : null; const rem = pg ? Math.max(0, 3 - (pg.dailyPlays || 0)) : 3; return rem > 0 ? `今日高友誼 ${rem}/3 局` : `印章 ${pg ? (Object.keys(pg.stamps?.bakery || {}).length + Object.keys(pg.stamps?.blocks || {}).length) : 0}/6`; })()}</span>
              </div>
              <div class="text-[11px] font-bold text-stone-600 truncate">甜點點餐、句子積木，陪小夥伴玩英文賺高友誼！</div>
            </div>
          </div>
          <span class="text-xs font-black text-[#B6416E] shrink-0 whitespace-nowrap">出發 ➜</span>
        </button>
      </div>`;
  } else {
    panelHtml = `
      <div class="space-y-2.5">
        <div class="px-3 py-2 rounded-2xl bg-fuchsia-50/80 border border-fuchsia-200 text-[11px] font-bold text-fuchsia-900">
          ✨ 拍下課本、習作或學習單，AI 幫你秒變專屬 RPG 關卡與單字本！
        </div>
        <button id="hub-go-dungeon" class="sanrio-btn w-full p-3.5 rounded-2xl border-2 border-fuchsia-300 bg-gradient-to-r from-fuchsia-50 via-pink-50 to-amber-50 hover:from-fuchsia-100 hover:to-amber-100 flex items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center gap-2.5 text-left min-w-0">
            <img decoding="sync" src="./assets/images/icons/icon_mode_scroll.webp" alt="AI 拍照專屬副本館" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-fuchsia-900 whitespace-nowrap">AI 拍照專屬副本館</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-fuchsia-100 border border-fuchsia-300 text-fuchsia-900 whitespace-nowrap">已有 ${dungeonCnt} 座</span>
              </div>
              <div class="text-[11px] font-bold text-stone-600 truncate">拍課本或練習單自動變 RPG 關卡，隨時挑重點練！</div>
            </div>
          </div>
          <span class="text-xs font-black text-fuchsia-700 shrink-0 whitespace-nowrap">進入 ➜</span>
        </button>

        <button id="hub-go-vocab-dojo" class="sanrio-btn w-full p-3.5 rounded-2xl border-2 border-indigo-300 bg-gradient-to-r from-sky-50 via-indigo-50 to-purple-50 hover:from-sky-100 hover:to-purple-100 flex items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center gap-2.5 text-left min-w-0">
            <img decoding="sync" src="./assets/images/icons/icon_mode_book.webp" alt="AI 拍照英文單字道場" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-indigo-900 whitespace-nowrap">AI 拍照英文單字道場</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 border border-indigo-300 text-indigo-900 whitespace-nowrap">已有 ${vocabDeckCnt} 本</span>
              </div>
              <div class="text-[11px] font-bold text-stone-600 truncate">拍課本單字自動建本，帶讀＋闖關＋連動特訓！</div>
            </div>
          </div>
          <span class="text-xs font-black text-indigo-700 shrink-0 whitespace-nowrap">進入 ➜</span>
        </button>
      </div>`;
  }

  showModal("⚔️ 特別挑戰中心", `
    <div class="space-y-2.5">
      <div class="px-3 py-1.5 rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50 to-pink-50 border border-amber-300 flex items-center justify-between gap-2">
        <span class="text-xs font-black text-amber-900 truncate">⚡ 今日滿星挑戰${spRem > 0 ? "・前3場大星星" : "・已全收齊🎉"}</span>
        <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-amber-300 text-[11px] font-black text-amber-800 shrink-0 whitespace-nowrap">
          <span>${"⭐".repeat(Math.max(0, Math.min(3, spRem)))}${"☆".repeat(Math.max(0, 3 - Math.min(3, spRem)))}</span>
          <span>剩 ${spRem} 次</span>
        </span>
      </div>

      <div class="grid grid-cols-3 gap-1.5">${tabsHtml}</div>

      ${panelHtml}

      <button id="hub-go-guide" class="sanrio-btn w-full py-2 rounded-2xl border-2 border-sky-200 bg-sky-50/80 hover:bg-sky-100 text-sky-800 font-black text-xs">📖 查看特別挑戰規則與獎勵說明</button>
    </div>
  `, false, { closeLabel: "🗺️ 返回地圖" });

  document.querySelectorAll(".hub-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      openSpecialHubModal(btn.getAttribute("data-hub-tab"));
    });
  });

  const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener("click", fn); };
  bind("hub-go-dungeon", () => { SFX.click(); openDungeonHub(); });
  bind("hub-go-vocab-dojo", () => { SFX.click(); openVocabDojoHub(); });
  const spPocketPill = document.getElementById("hub-sp-pocket-pill");
  if (spPocketPill) spPocketPill.addEventListener("click", (ev) => { ev.stopPropagation(); SFX.click(); if (typeof openMagicPocketModal === "function") openMagicPocketModal({ fromCottage: false }); });
  bind("hub-go-en-dojo", () => { SFX.click(); openEnglishDojoModal(1); });
  bind("hub-go-starlight-exam", () => { SFX.click(); openStarlightExamModal(); });
  bind("hub-go-purify", () => { SFX.click(); openMemoryAlarmModal(); });
  bind("hub-go-tower", () => { SFX.click(); closeModal(); startTowerMode(); });
  bind("hub-go-tf", () => { SFX.click(); openTfLauncher(); });
  bind("hub-go-match", () => { SFX.click(); openMatchLauncher(); });
  bind("hub-go-math", () => { SFX.click(); openMathKeypadLauncher(); });
  bind("hub-go-en-camp", () => { SFX.click(); if (typeof openEnglishTrainingCampHub === "function") openEnglishTrainingCampHub(); else openSpellingLauncher(); });
  bind("hub-go-en-playground", () => { SFX.click(); if (typeof openEnglishPlaygroundHub === "function") openEnglishPlaygroundHub(); });
  bind("hub-go-monopoly", () => { SFX.click(); openMonopolyGame(); });
  bind("hub-go-coop", () => { SFX.click(); openCoopLauncher(); });
  bind("hub-go-guide", () => { SFX.click(); openGuideModal("tower"); });
}

// ====== MODE 1: 60s TRUE/FALSE BLITZ (是非快打大作戰) ======
let tfState = null;

function cleanMiniPrompt(str) {
  return String(str || "")
    .replace(/^【[^】]+】\s*/g, "")
    .replace(/^(情境英文單字：|英文表達測驗：|英文表達練習：|小勇者英文挑戰：|英文說說看：|形近字辨析：|多音字試煉：)/g, "")
    .trim();
}

function openTfLauncher() {
  stopTfTimer();
  const subjs = ["全五科", "國語", "數學", "自然", "社會", "英文"];
  showModal("⚡ 是非快打大作戰", `
    <div class="space-y-3.5 text-center">
      <img src="${ASSETS.iconModalTfBlitz}" alt="是非快打大作戰" decoding="sync" class="w-20 h-20 mx-auto object-contain drop-shadow-sm" />
      <div class="text-sm font-black text-rose-800">選擇挑戰科目，60 秒內快速判斷答案對不對！</div>
      <p class="text-xs text-stone-600">已自動過濾雙重否定陷阱題！每 5 連對觸發 <b>🔥 熱力時間 +3 秒</b>，單場最高 +75 ⭐ / +120 經驗！</p>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
        ${subjs.map(s => `
          <button data-tf-subj="${s}" class="tf-start-btn sanrio-btn py-2.5 px-3 rounded-2xl border-2 border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-900 font-black text-sm">${s}</button>
        `).join("")}
      </div>
    </div>
  `, false, { backToSpecial: true });
  document.querySelectorAll(".tf-start-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      startTfGame(btn.dataset.tfSubj);
    });
  });
}

async function startTfGame(subj) {
  stopTfTimer();
  if (subj === "全五科" && typeof ensureAllSubjectBanksLoaded === "function") {
    await ensureAllSubjectBanksLoaded(CLOUD_GRADE);
  } else if (subj && subj !== "全五科" && typeof ensureSubjectBankLoaded === "function") {
    await ensureSubjectBankLoaded(CLOUD_GRADE, subj);
  }
  const listenStemRe = /🔊|點喇叭|聽英文|聽延伸單字|聽聽看|慢速聽/;
  const srcStages = subj === "全五科" ? STAGES : STAGES.filter(s => s.subject === subj);
  const rawAll = srcStages.flatMap(s => (s.questions || []).filter(q => !q.listenOnly && !listenStemRe.test(String(q.q || ""))).map(q => ({ ...q, subject: s.subject })));
  const multiChoiceOnlyRe = /下列哪|以下哪|以下何者|下列何者|何者|哪一個|哪個|哪一項|哪一種|哪一位|哪一句|哪幾個|哪兩個|哪三個/;
  const filtered = rawAll.filter(q => !isDoubleNegativeQuestion(q.q) && !multiChoiceOnlyRe.test(String(q.q || "")));
  const pool = shuffle(filtered.length >= 10 ? filtered : rawAll);
  if (!pool.length) {
    if (typeof showToast === "function") showToast("目前這個科目還沒有可玩的是非題庫喔，先換別科試試吧！");
    openTfLauncher();
    return;
  }
  tfState = {
    subj,
    pool,
    idx: 0,
    timeLeft: 60,
    score: 0,
    wrong: 0,
    wrongStreak: 0,
    combo: 0,
    maxCombo: 0,
    locked: false,
    curIsTrue: true,
    curCorrectText: ""
  };

  const _tfWc = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") : s;
  showModal(`⚡ 是非快打｜${subj}`, `
    <div class="space-y-3">
      <div class="flex items-center justify-between gap-2 bg-rose-50 border-2 border-rose-200 rounded-2xl px-3.5 py-2 text-xs sm:text-sm font-black">
        <span id="tf-timer" class="text-rose-600">${_tfWc("⏱️ 60 秒")}</span>
        <span id="tf-combo" class="text-amber-600">${_tfWc("🔥 0 連對")}</span>
        <span id="tf-score" class="text-emerald-700">${_tfWc("⭐ 答對 0 題")}</span>
      </div>
      <div class="p-4 rounded-2xl bg-white border-2 border-pink-200 shadow-sm space-y-2.5 min-h-[155px] flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <span id="tf-tag" class="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-700">題目</span>
          <button id="tf-speak-btn" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-black">${_tfWc("🔊 唸題")}</button>
        </div>
        <div id="tf-q-text" class="text-base sm:text-lg font-black text-stone-800 leading-relaxed"></div>
        <div id="tf-prop-wrap" class="p-2.5 rounded-xl bg-amber-50 border-2 border-amber-200 text-base sm:text-lg font-black text-amber-900">
          答案：<span id="tf-prop-ans" class="text-pink-600"></span>
        </div>
      </div>
      <div id="tf-fb" class="min-h-[28px] text-center text-xs sm:text-sm font-black"></div>
      <div class="grid grid-cols-2 gap-3">
        <button id="btn-tf-true" class="sanrio-btn py-4 rounded-2xl bg-[#D6F3E6] hover:bg-[#C6ECDC] text-[#16543E] font-black text-lg sm:text-xl shadow-md border-2 border-[#79C7A6]">○ 正確</button>
        <button id="btn-tf-false" class="sanrio-btn py-4 rounded-2xl bg-[#FDE2E6] hover:bg-[#FAD0D7] text-[#8E2D3D] font-black text-lg sm:text-xl shadow-md border-2 border-[#EA9AA8]">✕ 錯誤</button>
      </div>
    </div>
  `, false, { backTo: "tf", gameMode: true });

  const renderNextTf = () => {
    if (!tfState) return;
    const q = tfState.pool[tfState.idx % tfState.pool.length];
    tfState.idx += 1;
    tfState.locked = false;
    const corrText = q.opts[q.ans];
    const wrongOpts = q.opts.filter((_, i) => i !== q.ans);
    const isTrue = Math.random() < 0.5;
    const shownAns = isTrue ? corrText : wrongOpts[Math.floor(Math.random() * wrongOpts.length)];
    const fmt = formatTfPromptHtml(q.q, shownAns);
    tfState.curIsTrue = isTrue;
    tfState.curCorrectText = corrText;
    tfState.curFullSpeak = fmt.speakText;

    const tagEl = document.getElementById("tf-tag");
    const qEl = document.getElementById("tf-q-text");
    const propWrap = document.getElementById("tf-prop-wrap");
    const propEl = document.getElementById("tf-prop-ans");
    const fbEl = document.getElementById("tf-fb");
    if (tagEl) tagEl.textContent = `${q.subject}｜${q.tag || "快問快答"}`;
    if (qEl) qEl.innerHTML = fmt.qHtml;
    if (fmt.inline) {
      if (propWrap) propWrap.classList.add("hidden");
    } else {
      if (propWrap) propWrap.classList.remove("hidden");
      if (propEl) propEl.textContent = shownAns;
    }
    if (fbEl) fbEl.textContent = "";
  };

  const answerTf = (choice) => {
    if (!tfState || tfState.locked || tfState.timeLeft <= 0) return;
    const curTf = tfState;
    tfState.locked = true;
    const ok = (choice === tfState.curIsTrue);
    const fbEl = document.getElementById("tf-fb");
    if (ok) {
      SFX.attack();
      tfState.score += 1;
      tfState.combo += 1;
      tfState.wrongStreak = 0;
      if (tfState.combo > tfState.maxCombo) tfState.maxCombo = tfState.combo;
      let feverMsg = "";
      if (tfState.combo > 0 && tfState.combo % 5 === 0) {
        tfState.timeLeft += 3;
        SFX.win();
        const tEl = document.getElementById("tf-timer");
        if (tEl) tEl.textContent = `⏱️ ${tfState.timeLeft} 秒`;
        feverMsg = " 🔥 熱力時間 +3 秒！";
      }
      if (fbEl) { fbEl.className = "min-h-[28px] text-center text-xs sm:text-sm font-black text-emerald-600"; fbEl.textContent = `🎉 答對了！（🔥 ${tfState.combo} 連對）${feverMsg}`; }
    } else {
      SFX.hit();
      tfState.wrong += 1;
      tfState.wrongStreak = (tfState.wrongStreak || 0) + 1;
      tfState.combo = 0;
      const penSec = tfState.wrongStreak >= 2 ? 4 : 2;
      tfState.timeLeft = Math.max(0, tfState.timeLeft - penSec);
      const tEl = document.getElementById("tf-timer");
      if (tEl) {
        tEl.innerHTML = `⏱️ ${tfState.timeLeft} 秒 <span class="ml-0.5 px-1.5 py-0.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-[10px] align-middle border border-[#EA9AA8]">-${penSec}秒</span>`;
        setTimeout(() => {
          const curEl = document.getElementById("tf-timer");
          if (curEl && tfState === curTf) curEl.textContent = `⏱️ ${tfState.timeLeft} 秒`;
        }, 850);
      }
      if (fbEl) { fbEl.className = "min-h-[28px] text-center text-xs sm:text-sm font-black text-rose-600"; fbEl.textContent = `❌ 哎呀！正確答案是「${tfState.curCorrectText}」（時間 -${penSec} 秒）`; }
    }
    const cEl = document.getElementById("tf-combo");
    const sEl = document.getElementById("tf-score");
    if (cEl) cEl.innerHTML = _tfWc(`🔥 ${tfState.combo} 連對`);
    if (sEl) sEl.innerHTML = _tfWc(`⭐ 答對 ${tfState.score} 題`);
    if (tfState.timeLeft <= 0) {
      setTimeout(() => { if (tfState === curTf) finishTf(); }, 350);
      return;
    }
    setTimeout(() => {
      if (tfState === curTf && tfState.timeLeft > 0 && document.getElementById("tf-q-text")) renderNextTf();
    }, ok ? 420 : 980);
  };

  const finishTf = () => {
    stopTfTimer();
    if (!tfState) return;
    const st = tfState;
    tfState = null;
    SFX.win();
    const totalAns = st.score + st.wrong;
    const acc = totalAns > 0 ? st.score / totalAns : 0;
    const antiSpam = (totalAns >= 4 && acc < 0.6);
    let rawStars = Math.min(75, st.score * 3);
    let eggProg = Math.min(6, Math.floor(st.score / 3));
    let expWon = Math.min(120, st.score * 4);
    if (antiSpam) {
      rawStars = Math.max(2, Math.round(rawStars * 0.5));
      eggProg = Math.floor(eggProg * 0.5);
      expWon = Math.max(2, Math.round(expWon * 0.5));
    }
    const revStars = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(rawStars) : rawStars;
    const starsWon = (typeof applySpecialQuotaStars === "function") ? applySpecialQuotaStars(revStars) : revStars;
    state.stars += starsWon;
    state.totalCorrect = (state.totalCorrect || 0) + st.score;
    if (typeof addPetEggProgress === "function" && eggProg > 0) addPetEggProgress(eggProg);
    state.bondExp = (state.bondExp || 0) + 3;
    if (!antiSpam && st.score > (state.bestTfScore || 0)) state.bestTfScore = st.score;
    grantExp(expWon);
    saveState();
    renderHUD();
    const accPct = Math.round(acc * 100);
    showModal("🏆 是非快打結算", (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
      <div class="text-center space-y-3 py-1">
        ${typeof renderVictoryStageBannerHtml === "function" ? renderVictoryStageBannerHtml({ badgeImg: ASSETS.badgePerfect }) : `<img src="${ASSETS.badgePerfect}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />`}
        <div class="text-lg font-black text-rose-700">60 秒挑戰完成！（${st.subj}｜正確率 ${accPct}%）</div>
        ${antiSpam ? `<div class="p-2 rounded-xl bg-amber-50 border border-amber-300 text-xs font-black text-amber-800">💡 正確率未達 60%，星星、經驗與孵蛋獎勵減半且不計入最高紀錄，看清楚題目再按喔！</div>` : ""}
        <div class="grid grid-cols-3 gap-2 text-xs font-black">
          <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-stone-500">答對</div><div class="text-lg text-emerald-700">${st.score} 題</div></div>
          <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-stone-500">最高連對</div><div class="text-lg text-amber-700">${st.maxCombo}</div></div>
          <div class="p-2.5 rounded-2xl bg-pink-50 border border-pink-200"><div class="text-stone-500">獲得獎勵</div><div class="text-xs sm:text-sm leading-tight text-pink-700"><div>+${starsWon} ⭐</div><div class="text-[11px] text-amber-700">+${expWon} 經驗${eggProg > 0 ? `｜🥚+${eggProg}` : ""}</div></div></div>
        </div>
        <div class="grid grid-cols-2 gap-2 pt-1">
          <button id="btn-tf-again" class="sanrio-btn py-2.5 rounded-2xl bg-[#FCE1EC] hover:bg-[#F9D0E2] border-2 border-[#E39BB8] text-[#7D2B4C] font-black text-sm">🔄 再打一場</button>
          <button id="btn-tf-hub" class="sanrio-btn py-2.5 rounded-2xl bg-[#F5F2EE] hover:bg-[#EAE5DF] border-2 border-[#DCD5CC] text-stone-700 font-black text-sm">返回挑戰中心</button>
        </div>
      </div>
    `), false, { lockClose: true, hideFontBtn: true });
    document.getElementById("btn-tf-again").addEventListener("click", () => { SFX.click(); closeModal(true); if (maybeTriggerPendingEyeRest()) return; startTfGame(st.subj); });
    document.getElementById("btn-tf-hub").addEventListener("click", () => { SFX.click(); closeModal(true); if (maybeTriggerPendingEyeRest()) return; openSpecialHubModal(); });
  };

  document.getElementById("btn-tf-true").addEventListener("click", () => answerTf(true));
  document.getElementById("btn-tf-false").addEventListener("click", () => answerTf(false));
  document.getElementById("tf-speak-btn").addEventListener("click", () => { if (tfState && tfState.curFullSpeak) speakText(tfState.curFullSpeak); });

  renderNextTf();
  tfTimerId = setInterval(() => {
    if (!tfState) { stopTfTimer(); return; }
    tfState.timeLeft -= 1;
    const tEl = document.getElementById("tf-timer");
    if (tEl) tEl.textContent = `⏱️ ${tfState.timeLeft} 秒`;
    if (tfState.timeLeft <= 0) finishTf();
  }, 1000);
}


// ====== MODE 3: MATH MENTAL KEYPAD (數學心算大鍵盤) ======
let mathState = null;

function generateMentalMathProblem(level) {
  const isG1 = CLOUD_GRADE === "G1";
  const isG2 = CLOUD_GRADE === "G2";
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  if (isG1) {
    // Grade 1: strictly within 20 add/sub & no-carry tens/ones (NO mul/div)
    if (level === "easy") {
      if (randInt(0, 1) === 0) {
        const a = randInt(1, 6), b = randInt(1, 10 - a);
        return { expr: `${a} + ${b}`, ans: a + b, tag: "10以內加法" };
      } else {
        const a = randInt(3, 10), b = randInt(1, a - 1);
        return { expr: `${a} - ${b}`, ans: a - b, tag: "10以內減法" };
      }
    } else if (level === "normal") {
      if (randInt(0, 1) === 0) {
        const a = randInt(5, 12), b = randInt(2, Math.min(9, 20 - a));
        return { expr: `${a} + ${b}`, ans: a + b, tag: "20以內加法" };
      } else {
        const a = randInt(10, 19), b = randInt(2, Math.min(9, a - 1));
        return { expr: `${a} - ${b}`, ans: a - b, tag: "20以內減法" };
      }
    } else {
      const t = randInt(0, 2);
      if (t === 0) {
        const tens = randInt(1, 4) * 10, u = randInt(1, 4), b = randInt(1, 5), a = tens + u;
        return { expr: `${a} + ${b}`, ans: a + b, tag: "不進位加法" };
      } else if (t === 1) {
        const tens = randInt(1, 4) * 10, u = randInt(5, 9), b = randInt(1, u - 1), a = tens + u;
        return { expr: `${a} - ${b}`, ans: a - b, tag: "不退位減法" };
      } else {
        const a = randInt(5, 11), b = randInt(2, Math.min(7, 18 - a)), c = randInt(1, Math.min(6, a + b - 2));
        return { expr: `${a} + ${b} - ${c}`, ans: a + b - c, tag: "20以內連算" };
      }
    }
  }

  if (isG2) {
    if (level === "easy") {
      const t = randInt(0, 2);
      if (t === 0) {
        const a = randInt(3, 12), b = randInt(2, Math.min(9, 20 - a));
        return { expr: `${a} + ${b}`, ans: a + b, tag: "20以內加法" };
      } else if (t === 1) {
        const b = randInt(2, 9), ans = randInt(2, 11), a = b + ans;
        return { expr: `${a} - ${b}`, ans, tag: "20以內減法" };
      } else {
        const a = randInt(2, 5), b = randInt(2, 9);
        return { expr: `${a} × ${b}`, ans: a * b, tag: "基礎乘法" };
      }
    } else if (level === "normal") {
      const t = randInt(0, 2);
      if (t === 0) {
        const a = randInt(14, 58), b = randInt(12, Math.min(39, 99 - a));
        return { expr: `${a} + ${b}`, ans: a + b, tag: "100以內加法" };
      } else if (t === 1) {
        const a = randInt(35, 95), b = randInt(12, a - 8);
        return { expr: `${a} - ${b}`, ans: a - b, tag: "100以內減法" };
      } else {
        const a = randInt(2, 9), b = randInt(2, 9);
        return { expr: `${a} × ${b}`, ans: a * b, tag: "九九乘法" };
      }
    } else {
      const t = randInt(0, 2);
      if (t === 0) {
        const a = randInt(15, 45), b = randInt(10, 30), c = randInt(5, 20);
        return { expr: `${a} + ${b} - ${c}`, ans: a + b - c, tag: "加減兩步驟" };
      } else if (t === 1) {
        const a = randInt(4, 9), b = randInt(4, 9), c = randInt(3, 15);
        return { expr: `${a} × ${b} + ${c}`, ans: a * b + c, tag: "乘加挑戰" };
      } else {
        const a = randInt(6, 9), b = randInt(6, 9);
        return { expr: `${a} × ${b}`, ans: a * b, tag: "高階九九乘法" };
      }
    }
  } else {
    // Grade 3-6
    if (level === "easy") {
      const t = randInt(0, 3);
      if (t === 0) {
        const a = randInt(25, 89), b = randInt(15, 79);
        return { expr: `${a} + ${b}`, ans: a + b, tag: "兩位數加法" };
      } else if (t === 1) {
        const a = randInt(45, 99), b = randInt(14, a - 10);
        return { expr: `${a} - ${b}`, ans: a - b, tag: "兩位數減法" };
      } else if (t === 2) {
        const a = randInt(3, 9), b = randInt(4, 9);
        return { expr: `${a} × ${b}`, ans: a * b, tag: "九九乘法" };
      } else {
        const b = randInt(3, 9), ans = randInt(3, 9), a = b * ans;
        return { expr: `${a} ÷ ${b}`, ans, tag: "整除除法" };
      }
    } else if (level === "normal") {
      const t = randInt(0, 3);
      if (t === 0) {
        const a = randInt(120, 480), b = randInt(45, 290);
        return { expr: `${a} + ${b}`, ans: a + b, tag: "三位數加法" };
      } else if (t === 1) {
        const a = randInt(12, 39), b = randInt(3, 9);
        return { expr: `${a} × ${b}`, ans: a * b, tag: "二位×一位" };
      } else if (t === 2) {
        const b = randInt(3, 9), ans = randInt(11, 25), a = b * ans;
        return { expr: `${a} ÷ ${b}`, ans, tag: "三位÷一位" };
      } else {
        const a = randInt(12, 35), b = randInt(3, 9), c = randInt(2, 8);
        return { expr: `${a} + ${b} × ${c}`, ans: a + b * c, tag: "先乘除後加減" };
      }
    } else {
      const t = randInt(0, 3);
      if (t === 0) {
        const a = randInt(12, 29), b = randInt(11, 19);
        return { expr: `${a} × ${b}`, ans: a * b, tag: "二位×二位" };
      } else if (t === 1) {
        const b = randInt(4, 9), ans = randInt(21, 55), a = b * ans;
        return { expr: `${a} ÷ ${b}`, ans, tag: "大數除法" };
      } else if (t === 2) {
        const a = randInt(4, 9), b = randInt(12, 25), c = randInt(10, 40);
        return { expr: `${a} × ${b} - ${c}`, ans: a * b - c, tag: "四則混合" };
      } else {
        const a = randInt(250, 750), b = randInt(85, 240);
        return { expr: `${a} - ${b}`, ans: a - b, tag: "三位數減法" };
      }
    }
  }
}

function getMentalMathTip(expr, ans) {
  const s = String(expr || "");
  const mAdd = s.match(/^(\d+)\s*\+\s*(\d+)$/);
  if (mAdd) {
    const a = Number(mAdd[1]), b = Number(mAdd[2]);
    const bTens = Math.floor(b / 10) * 10, bOnes = b % 10;
    if (bTens > 0 && bOnes > 0) return `先加整十：${a} + ${bTens} = ${a + bTens}，再加 ${bOnes} = ${ans}`;
    return `把個位和十位分開加，答案就是 ${ans}！`;
  }
  const mSub = s.match(/^(\d+)\s*[−-]\s*(\d+)$/);
  if (mSub) {
    const a = Number(mSub[1]), b = Number(mSub[2]);
    const bTens = Math.floor(b / 10) * 10, bOnes = b % 10;
    if (bTens > 0 && bOnes > 0) return `先減整十：${a} − ${bTens} = ${a - bTens}，再減 ${bOnes} = ${ans}`;
    return `用「借位或補數」檢查，${ans} + ${b} = ${a}！`;
  }
  const mMul = s.match(/^(\d+)\s*×\s*(\d+)$/);
  if (mMul) {
    const a = Number(mMul[1]), b = Number(mMul[2]);
    if (a <= 9 && b <= 9) return `背九九乘法口訣：${a} × ${b} = ${ans}！`;
    const aTens = Math.floor(a / 10) * 10, aOnes = a % 10;
    if (aTens > 0 && aOnes > 0 && b <= 9) return `拆成 (${aTens}×${b}) + (${aOnes}×${b}) = ${aTens*b} + ${aOnes*b} = ${ans}`;
  }
  const mDiv = s.match(/^(\d+)\s*÷\s*(\d+)$/);
  if (mDiv) return `想乘法反推：${mDiv[2]} × ${ans} = ${mDiv[1]}！`;
  return `記住口訣「先乘除、後加減」，再算一次就對囉！`;
}

function genFocusedMentalMath(level, focus = "all") {
  const isG1 = CLOUD_GRADE === "G1";
  const isG2 = CLOUD_GRADE === "G2";
  if (focus === "all") return generateMentalMathProblem(level);
  const r = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  if (focus === "addsub" || (isG1 && (focus === "mul" || focus === "div"))) {
    if (isG1) {
      if (level === "easy") {
        if (Math.random() < 0.5) { const a = r(1, 6), b = r(1, 10 - a); return { expr: `${a} + ${b}`, ans: a + b }; }
        const a = r(3, 10), b = r(1, a - 1); return { expr: `${a} − ${b}`, ans: a - b };
      }
      if (level === "normal") {
        if (Math.random() < 0.5) { const a = r(5, 12), b = r(2, Math.min(9, 20 - a)); return { expr: `${a} + ${b}`, ans: a + b }; }
        const a = r(10, 19), b = r(2, Math.min(9, a - 1)); return { expr: `${a} − ${b}`, ans: a - b };
      }
      if (Math.random() < 0.5) { const t = r(1, 4) * 10, u = r(1, 4), b = r(1, 5); return { expr: `${t + u} + ${b}`, ans: t + u + b }; }
      const t = r(1, 4) * 10, u = r(5, 9), b = r(1, u - 1); return { expr: `${t + u} − ${b}`, ans: t + u - b };
    }
    if (isG2) {
      if (level === "easy") {
        if (Math.random() < 0.5) { const a = r(3, 12), b = r(2, Math.min(9, 20 - a)); return { expr: `${a} + ${b}`, ans: a + b }; }
        const a = r(10, 20), b = r(2, a - 2); return { expr: `${a} − ${b}`, ans: a - b };
      }
      if (Math.random() < 0.5) { const a = r(12, 58), b = r(8, Math.min(40, 99 - a)); return { expr: `${a} + ${b}`, ans: a + b }; }
      const a = r(25, 95), b = r(8, a - 6); return { expr: `${a} − ${b}`, ans: a - b };
    }
    const maxN = level === "easy" ? 80 : (level === "normal" ? 250 : 500);
    if (Math.random() < 0.5) { const a = r(5, maxN), b = r(4, Math.max(10, Math.floor(maxN * 0.8))); return { expr: `${a} + ${b}`, ans: a + b }; }
    const a = r(15, maxN), b = r(3, a - 2); return { expr: `${a} − ${b}`, ans: a - b };
  }
  if (focus === "mul") {
    if (isG2) {
      if (level === "easy") { const a = r(2, 5), b = r(2, 9); return { expr: `${a} × ${b}`, ans: a * b }; }
      if (level === "normal") { const a = r(2, 9), b = r(2, 9); return { expr: `${a} × ${b}`, ans: a * b }; }
      const a = r(6, 9), b = r(6, 9); return { expr: `${a} × ${b}`, ans: a * b };
    }
    if (level === "easy") { const a = r(2, 9), b = r(2, 9); return { expr: `${a} × ${b}`, ans: a * b }; }
    if (level === "normal") { const a = r(11, 35), b = r(2, 9); return { expr: `${a} × ${b}`, ans: a * b }; }
    const a = r(12, 29), b = r(6, 15); return { expr: `${a} × ${b}`, ans: a * b };
  }
  // div (G3+)
  const b = r(2, 9);
  const q = level === "easy" ? r(2, 9) : (level === "normal" ? r(6, 18) : r(12, 35));
  return { expr: `${b * q} ÷ ${b}`, ans: q };
}

function openMathKeypadLauncher() {
  stopMathTimer();
  const isG1 = CLOUD_GRADE === "G1";
  const isG2 = CLOUD_GRADE === "G2";
  const levels = isG1 ? [
    { key: "easy", icon: "🌱", title: "基礎暖身", desc: "10 以內加減法" },
    { key: "normal", icon: "⭐", title: "一年級進階", desc: "20 以內進退位加減" },
    { key: "hard", icon: "🔥", title: "心算大師", desc: "不進退位二位±一位、20 以內連算" }
  ] : isG2 ? [
    { key: "easy", icon: "🌱", title: "基礎暖身", desc: "20 以內加減、2~5 乘法" },
    { key: "normal", icon: "⭐", title: "二年級進階", desc: "100 以內加減、九九乘法" },
    { key: "hard", icon: "🔥", title: "心算大師", desc: "兩步驟加減＆乘加挑戰" }
  ] : [
    { key: "easy", icon: "🌱", title: "基礎暖身", desc: "兩位數加減、九九乘除" },
    { key: "normal", icon: "⭐", title: CLOUD_GRADE === "G3" ? "三年級進階" : "年級進階", desc: "三位數加減、二位×一位、整除除法" },
    { key: "hard", icon: "🔥", title: "心算大師", desc: "二位×二位、大數除法、四則混合" }
  ];
  const focusList = isG1
    ? [["all","🌈 綜合"],["addsub","➕ 純加減"]]
    : isG2
      ? [["all","🌈 綜合"],["addsub","➕ 純加減"],["mul","✖️ 純乘法"]]
      : [["all","🌈 綜合"],["addsub","➕ 純加減"],["mul","✖️ 純乘法"],["div","➗ 純除法"]];
  let focus = state._mathFocus || "all";
  if (!focusList.some(([k]) => k === focus)) { focus = "all"; state._mathFocus = "all"; }
  const autoPass = state._mathAutoPass !== false;

  showModal("🧮 數學心算大鍵盤", `
    <div class="space-y-3 text-center">
      <div class="p-2.5 rounded-2xl bg-sky-50 border border-sky-200 text-left text-xs space-y-1">
        <div class="flex items-center justify-between">
          <span class="font-black text-sky-900">📖 3 步驟馬上上手</span>
          <button id="btn-math-rule-speak" class="sanrio-btn px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black">🔊 唸規則</button>
        </div>
        <div class="text-stone-700 font-bold">1️⃣ 60 秒內用數字大鍵盤算出答案（每 5 連對熱力時間 +3 秒！）</div>
        <div class="text-stone-700 font-bold">2️⃣ 開啟「⚡ 自動秒過」打對數字瞬間過關；答錯會教速算小撇步！</div>
        <div class="text-stone-700 font-bold">3️⃣ 每題 +4⭐（上限 90⭐）＋ 孵蛋進度＋ 3 星光友誼！</div>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-1.5">
        ${focusList.map(([k, lbl]) => `<button data-m-focus="${k}" class="m-focus-btn px-2.5 py-1 rounded-full border text-xs font-black ${focus === k ? 'bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]' : 'bg-white text-sky-800 border-sky-200'}">${lbl}</button>`).join("")}
        <button id="btn-m-autopass" class="px-2.5 py-1 rounded-full border text-xs font-black ${autoPass ? 'bg-[#D3F1E5] text-[#154F3B] border-[#76C2A5]' : 'bg-stone-100 text-stone-600 border-stone-300'}">${autoPass ? '⚡ 自動秒過 ON' : '⚡ 手動按送出'}</button>
      </div>

      <div class="space-y-2 text-left">
        ${levels.map(lv => `
          <button data-math-lv="${lv.key}" class="math-start-btn sanrio-btn w-full p-3 rounded-2xl border-2 border-sky-300 bg-sky-50 hover:bg-sky-100 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <span class="text-2xl">${lv.icon}</span>
              <div>
                <div class="text-sm font-black text-sky-900">${lv.title}</div>
                <div class="text-xs text-stone-600">${lv.desc}</div>
              </div>
            </div>
            <span class="text-xs font-black text-sky-700 whitespace-nowrap">開始 ➜</span>
          </button>
        `).join("")}
      </div>
    </div>
  `, false, { backToSpecial: true });
  document.getElementById("btn-math-rule-speak").addEventListener("click", () => speakText("六十秒內用數字大鍵盤算出答案！連續答對五題會多送三秒喔！答錯還會教你速算小撇步！"));
  document.querySelectorAll(".m-focus-btn").forEach(b => b.addEventListener("click", () => { SFX.click(); state._mathFocus = b.dataset.mFocus; openMathKeypadLauncher(); }));
  document.getElementById("btn-m-autopass").addEventListener("click", () => { SFX.click(); state._mathAutoPass = !autoPass; openMathKeypadLauncher(); });
  document.querySelectorAll(".math-start-btn").forEach(btn => {
    btn.addEventListener("click", () => { SFX.click(); startMathKeypadGame(btn.dataset.mathLv, focus, autoPass); });
  });
}

function startMathKeypadGame(level, focus = "all", autoPass = true) {
  stopMathTimer();
  const lvNames = { easy: "基礎暖身", normal: "年級進階", hard: "心算大師" };
  const focusNames = { all: "綜合", addsub: "純加減", mul: "純乘法", div: "純除法" };
  mathState = {
    level, focus, autoPass,
    lvLabel: `${lvNames[level] || "心算"}・${focusNames[focus] || "綜合"}`,
    timeLeft: 60, score: 0, wrong: 0, combo: 0, maxCombo: 0,
    input: "", locked: false,
    cur: genFocusedMentalMath(level, focus)
  };

  showModal(`🧮 心算大鍵盤｜${mathState.lvLabel}`, `
    <div class="space-y-2.5">
      <div id="math-top-bar" class="flex items-center justify-between gap-2 bg-sky-50 border-2 border-sky-200 rounded-2xl px-3.5 py-2 text-xs sm:text-sm font-black">
        <span id="math-timer" class="text-rose-600 text-base">⏱️ 60 秒</span>
        <span id="math-combo" class="text-amber-600">🔥 0 連對</span>
        <span id="math-score" class="text-emerald-700">✅ 答對 0 題</span>
      </div>
      <div class="p-4 rounded-2xl bg-gradient-to-br from-sky-50 via-white to-pink-50 border-2 border-sky-200 text-center space-y-2">
        <div id="math-expr" class="text-3xl sm:text-4xl font-black text-stone-800 tracking-wide">${mathState.cur.expr} = ?</div>
        <div id="math-input-box" class="mx-auto max-w-[200px] min-h-[48px] px-4 py-1.5 rounded-2xl bg-white border-2 border-pink-300 text-2xl sm:text-3xl font-black text-pink-600 flex items-center justify-center shadow-inner">_</div>
        <div id="math-fb" class="min-h-[26px] text-xs sm:text-sm font-black"></div>
      </div>
      <div class="grid grid-cols-3 gap-2">
        ${[1,2,3,4,5,6,7,8,9].map(n => `<button data-num="${n}" class="math-key sanrio-btn py-3 rounded-2xl bg-white border-2 border-sky-200 hover:bg-sky-50 text-xl font-black text-stone-800 shadow-sm">${n}</button>`).join("")}
        <button id="math-key-del" class="sanrio-btn py-3 rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-900 font-black text-sm">⌫ 刪除</button>
        <button data-num="0" class="math-key sanrio-btn py-3 rounded-2xl bg-white border-2 border-sky-200 hover:bg-sky-50 text-xl font-black text-stone-800 shadow-sm">0</button>
        <button id="math-key-ok" class="sanrio-btn py-3 rounded-2xl bg-[#D6F3E6] hover:bg-[#D6F3E6] text-[#16543E] font-black text-base shadow border border-[#79C7A6]">✅ 送出</button>
      </div>
    </div>
  `, false, { backTo: "math", gameMode: true });

  const syncInputBox = () => {
    const box = document.getElementById("math-input-box");
    if (box && mathState) box.textContent = mathState.input || "_";
  };

  const nextProblem = () => {
    if (!mathState) return;
    mathState.cur = genFocusedMentalMath(mathState.level, mathState.focus);
    mathState.input = "";
    mathState.locked = false;
    const exEl = document.getElementById("math-expr");
    const fbEl = document.getElementById("math-fb");
    if (exEl) exEl.textContent = `${mathState.cur.expr} = ?`;
    if (fbEl) fbEl.textContent = "";
    syncInputBox();
  };

  const submitMath = () => {
    if (!mathState || mathState.locked || !mathState.input) return;
    const curMath = mathState;
    mathState.locked = true;
    const val = parseInt(mathState.input, 10);
    const fbEl = document.getElementById("math-fb");
    if (val === mathState.cur.ans) {
      SFX.attack();
      mathState.score += 1;
      mathState.combo += 1;
      if (mathState.combo > mathState.maxCombo) mathState.maxCombo = mathState.combo;
      let fever = "";
      if (mathState.combo % 5 === 0) {
        mathState.timeLeft += 3;
        SFX.win();
        fever = " 🔥 熱力時間 +3秒！";
        const tEl = document.getElementById("math-timer");
        if (tEl) tEl.textContent = `⏱️ ${mathState.timeLeft} 秒`;
      }
      if (fbEl) fbEl.innerHTML = `<span class="text-emerald-600">✅ 答對！${mathState.cur.expr} = ${mathState.cur.ans}${fever}</span>`;
    } else {
      SFX.hit();
      mathState.wrong += 1;
      mathState.combo = 0;
      const tip = getMentalMathTip(mathState.cur.expr, mathState.cur.ans);
      if (fbEl) fbEl.innerHTML = `<span class="text-rose-600">❌ 正解是 ${mathState.cur.ans}｜💡 ${escapeHtmlSafe(tip)}</span>`;
    }
    const sEl = document.getElementById("math-score");
    const cEl = document.getElementById("math-combo");
    if (sEl) sEl.textContent = `✅ 答對 ${mathState.score} 題`;
    if (cEl) cEl.textContent = `🔥 ${mathState.combo} 連對`;
    setTimeout(() => { if (mathState === curMath && document.getElementById("math-expr")) nextProblem(); }, val === curMath.cur.ans ? 300 : 1250);
  };

  const finishMath = () => {
    stopMathTimer();
    const st = mathState;
    mathState = null;
    if (!st) return;
    const tot = st.score + st.wrong;
    const acc = tot > 0 ? st.score / tot : 0;
    const antiSpam = (tot >= 4 && acc < 0.5);
    let rawMathStars = Math.min(90, st.score * 4);
    let mathEgg = Math.min(3, Math.floor(st.score / 5));
    let expWon = Math.min(140, st.score * 6);
    if (antiSpam) {
      rawMathStars = Math.max(2, Math.round(rawMathStars * 0.5));
      mathEgg = Math.floor(mathEgg * 0.5);
      expWon = Math.max(2, Math.round(expWon * 0.5));
    }
    const revMathStars = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(rawMathStars) : rawMathStars;
    const starsWon = (typeof applySpecialQuotaStars === "function") ? applySpecialQuotaStars(revMathStars) : revMathStars;
    state.stars += starsWon;
    state.bondExp = (state.bondExp || 0) + 3;
    state.totalCorrect = (state.totalCorrect || 0) + st.score;
    if (typeof addPetEggProgress === "function" && mathEgg > 0) addPetEggProgress(mathEgg);
    grantExp(expWon);
    if (!antiSpam && st.score > (state.bestMathScore || 0)) state.bestMathScore = st.score;
    saveState();
    renderHUD();
    SFX.win();
    showModal("🏆 心算大鍵盤結算", (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
      <div class="text-center space-y-3 py-1">
        ${typeof renderVictoryStageBannerHtml === "function" ? renderVictoryStageBannerHtml({ badgeImg: ASSETS.badgePerfect }) : `<img src="${ASSETS.badgePerfect}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />`}
        <div class="text-lg font-black text-sky-800">60 秒心算完成！（${st.lvLabel}｜正確率 ${Math.round(acc*100)}%）</div>
        ${antiSpam ? `<div class="p-2 rounded-xl bg-amber-50 border border-amber-300 text-xs font-black text-amber-800">💡 正確率未達 50%，星星、經驗與孵蛋獎勵減半且不計入最高紀錄，看準題目再算喔！</div>` : ""}
        <div class="grid grid-cols-3 gap-2 text-xs font-black">
          <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-stone-500">答對</div><div class="text-lg text-emerald-700">${st.score} 題</div></div>
          <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-stone-500">最高連對</div><div class="text-lg text-amber-700">${st.maxCombo}</div></div>
          <div class="p-2.5 rounded-2xl bg-pink-50 border border-pink-200"><div class="text-stone-500">獲得獎勵</div><div class="text-xs sm:text-sm leading-tight text-pink-700"><div>+${starsWon} ⭐</div><div class="text-[11px] text-amber-700">+${expWon} 經驗${mathEgg > 0 ? `｜🥚+${mathEgg}` : ""}</div></div></div>
        </div>
        <div class="grid grid-cols-2 gap-2 pt-1">
          <button id="btn-math-again" class="sanrio-btn py-2.5 rounded-2xl bg-[#E8F4FA] hover:bg-[#D5EAF5] border-2 border-[#A6CEE3] text-[#1A5276] font-black text-sm">🔄 再算一場</button>
          <button id="btn-math-hub" class="sanrio-btn py-2.5 rounded-2xl bg-[#F5F2EE] hover:bg-[#EAE5DF] border-2 border-[#DCD5CC] text-stone-700 font-black text-sm">返回挑戰中心</button>
        </div>
      </div>
    `), false, { lockClose: true, hideFontBtn: true });
    document.getElementById("btn-math-again").addEventListener("click", () => { SFX.click(); closeModal(true); if (maybeTriggerPendingEyeRest()) return; startMathKeypadGame(st.level, st.focus, st.autoPass); });
    document.getElementById("btn-math-hub").addEventListener("click", () => { SFX.click(); closeModal(true); if (maybeTriggerPendingEyeRest()) return; openSpecialHubModal(); });
  };

  const pushDigit = (d) => {
    if (!mathState || mathState.locked) return;
    if (mathState.input.length >= 5) return;
    SFX.click();
    mathState.input += String(d);
    syncInputBox();
    // Auto-pass ONLY when exact match (wrong digits can still be edited with Backspace!)
    if (mathState.autoPass && mathState.input.length === String(mathState.cur.ans).length && parseInt(mathState.input, 10) === mathState.cur.ans) {
      submitMath();
    }
  };
  const delDigit = () => { if (!mathState || mathState.locked) return; SFX.click(); mathState.input = mathState.input.slice(0, -1); syncInputBox(); };

  document.querySelectorAll(".math-key").forEach(btn => btn.addEventListener("click", () => pushDigit(btn.dataset.num)));
  document.getElementById("math-key-del").addEventListener("click", delDigit);
  document.getElementById("math-key-ok").addEventListener("click", submitMath);

  mathKeyHandler = (e) => {
    if (!mathState) return;
    if (e.key >= "0" && e.key <= "9") { e.preventDefault(); pushDigit(e.key); }
    else if (e.key === "Backspace") { e.preventDefault(); delDigit(); }
    else if (e.key === "Enter") { e.preventDefault(); submitMath(); }
  };
  window.addEventListener("keydown", mathKeyHandler);

  mathTimerId = setInterval(() => {
    if (!mathState) { stopMathTimer(); return; }
    mathState.timeLeft -= 1;
    if (mathState.timeLeft <= 5 && mathState.timeLeft > 0) SFX.click();
    const tEl = document.getElementById("math-timer");
    if (tEl) {
      tEl.textContent = `⏱️ ${mathState.timeLeft} 秒`;
      if (mathState.timeLeft <= 10) tEl.className = "px-2 py-0.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-base animate-pulse border border-[#EA9AA8]";
    }
    if (mathState.timeLeft <= 0) finishMath();
  }, 1000);
}

// ====== MODE 4: ENGLISH LISTENING & SPELLING (英文聽力＆字母拼字) ======
const SPELL_BANK_G1 = [
  { w: "CAT", zh: "小貓", icon: "🐱", theme: "animal" }, { w: "DOG", zh: "小狗", icon: "🐶", theme: "animal" },
  { w: "PIG", zh: "小豬", icon: "🐷", theme: "animal" }, { w: "SUN", zh: "太陽", icon: "☀️", theme: "animal" },
  { w: "BEE", zh: "蜜蜂", icon: "🐝", theme: "animal" }, { w: "ANT", zh: "螞蟻", icon: "🐜", theme: "animal" },
  { w: "COW", zh: "乳牛", icon: "🐮", theme: "animal" }, { w: "FOX", zh: "狐狸", icon: "🦊", theme: "animal" },
  { w: "EGG", zh: "雞蛋", icon: "🥚", theme: "food" }, { w: "TEA", zh: "茶", icon: "🍵", theme: "food" },
  { w: "CUP", zh: "杯子", icon: "☕", theme: "food" }, { w: "PIE", zh: "派", icon: "🥧", theme: "food" },
  { w: "HAM", zh: "火腿", icon: "🍖", theme: "food" }, { w: "JAM", zh: "果醬", icon: "🍓", theme: "food" },
  { w: "RED", zh: "紅色", icon: "🔴", theme: "school" }, { w: "PEN", zh: "筆", icon: "🖊️", theme: "school" },
  { w: "BAG", zh: "書包", icon: "🎒", theme: "school" }, { w: "ONE", zh: "數字一", icon: "1️⃣", theme: "school" },
  { w: "TWO", zh: "數字二", icon: "2️⃣", theme: "school" }, { w: "SIX", zh: "數字六", icon: "6️⃣", theme: "school" },
  { w: "TEN", zh: "數字十", icon: "🔟", theme: "school" }, { w: "DAD", zh: "爸爸", icon: "👨", theme: "school" },
  { w: "MOM", zh: "媽媽", icon: "👩", theme: "school" }, { w: "BOY", zh: "男孩", icon: "👦", theme: "school" }
];
const SPELL_BANK_G5 = [
  { w: "SPRING", zh: "春天", icon: "🌸", theme: "animal" }, { w: "SUMMER", zh: "夏天", icon: "☀️", theme: "animal" },
  { w: "AUTUMN", zh: "秋天", icon: "🍁", theme: "animal" }, { w: "WINTER", zh: "冬天", icon: "❄️", theme: "animal" },
  { w: "CLOUDY", zh: "多雲的", icon: "☁️", theme: "animal" }, { w: "SNOWY", zh: "下雪的", icon: "🌨️", theme: "animal" },
  { w: "HIKING", zh: "健行", icon: "🥾", theme: "animal" }, { w: "CAMPING", zh: "露營", icon: "⛺", theme: "animal" },
  { w: "BAKERY", zh: "麵包店", icon: "🥐", theme: "food" }, { w: "MARKET", zh: "市場", icon: "🏪", theme: "food" },
  { w: "DINNER", zh: "晚餐", icon: "🍽️", theme: "food" }, { w: "DESSERT", zh: "甜點", icon: "🍮", theme: "food" },
  { w: "STATION", zh: "車站", icon: "🚉", theme: "food" }, { w: "SUBWAY", zh: "捷運", icon: "🚇", theme: "food" },
  { w: "MUSEUM", zh: "博物館", icon: "🏛️", theme: "school" }, { w: "LIBRARY", zh: "圖書館", icon: "📚", theme: "school" },
  { w: "SCIENCE", zh: "自然科學", icon: "🔬", theme: "school" }, { w: "HISTORY", zh: "歷史", icon: "📜", theme: "school" },
  { w: "TUESDAY", zh: "星期二", icon: "📅", theme: "school" }, { w: "FRIDAY", zh: "星期五", icon: "🎉", theme: "school" },
  { w: "SOCCER", zh: "足球", icon: "⚽", theme: "school" }, { w: "TENNIS", zh: "網球", icon: "🎾", theme: "school" },
  { w: "GUITAR", zh: "吉他", icon: "🎸", theme: "school" }, { w: "PIANO", zh: "鋼琴", icon: "🎹", theme: "school" }
];
const SPELL_BANK_G6 = [
  { w: "PLANET", zh: "行星", icon: "🪐", theme: "animal" }, { w: "NATURE", zh: "大自然", icon: "🌿", theme: "animal" },
  { w: "EARTH", zh: "地球", icon: "🌍", theme: "animal" }, { w: "ENERGY", zh: "能源", icon: "⚡", theme: "animal" },
  { w: "RECYCLE", zh: "回收", icon: "♻️", theme: "animal" }, { w: "PROTECT", zh: "保護", icon: "🛡️", theme: "animal" },
  { w: "ISLAND", zh: "島嶼", icon: "🏝️", theme: "animal" }, { w: "OCEAN", zh: "海洋", icon: "🌊", theme: "animal" },
  { w: "AIRPORT", zh: "機場", icon: "🛫", theme: "food" }, { w: "TICKET", zh: "車票門票", icon: "🎫", theme: "food" },
  { w: "CAMERA", zh: "相機", icon: "📷", theme: "food" }, { w: "LUGGAGE", zh: "行李", icon: "🧳", theme: "food" },
  { w: "HEALTHY", zh: "健康的", icon: "🥗", theme: "food" }, { w: "CLINIC", zh: "診所", icon: "🏥", theme: "food" },
  { w: "COUNTRY", zh: "國家", icon: "🗺️", theme: "school" }, { w: "CULTURE", zh: "文化", icon: "🏮", theme: "school" },
  { w: "ARTIST", zh: "藝術家", icon: "🎨", theme: "school" }, { w: "WRITER", zh: "作家", icon: "✍️", theme: "school" },
  { w: "PILOT", zh: "機師", icon: "✈️", theme: "school" }, { w: "DENTIST", zh: "牙醫", icon: "🦷", theme: "school" },
  { w: "JANUARY", zh: "一月", icon: "🗓️", theme: "school" }, { w: "OCTOBER", zh: "十月", icon: "🎃", theme: "school" },
  { w: "FUTURE", zh: "未來", icon: "🚀", theme: "school" }, { w: "DREAM", zh: "夢想", icon: "💭", theme: "school" }
];

const SPELL_BANK_G2 = [
  { w: "CAT", zh: "貓咪", icon: "🐱", theme: "animal" },
  { w: "DOG", zh: "小狗", icon: "🐶", theme: "animal" },
  { w: "PIG", zh: "小豬", icon: "🐷", theme: "animal" },
  { w: "BIRD", zh: "小鳥", icon: "🐦", theme: "animal" },
  { w: "FISH", zh: "小魚", icon: "🐟", theme: "animal" },
  { w: "DUCK", zh: "鴨子", icon: "🦆", theme: "animal" },
  { w: "FROG", zh: "青蛙", icon: "🐸", theme: "animal" },
  { w: "BEAR", zh: "小熊", icon: "🐻", theme: "animal" },
  { w: "LION", zh: "獅子", icon: "🦁", theme: "animal" },
  { w: "STAR", zh: "星星", icon: "⭐", theme: "animal" },
  { w: "SUN", zh: "太陽", icon: "☀️", theme: "animal" },
  { w: "MOON", zh: "月亮", icon: "🌙", theme: "animal" },
  { w: "TREE", zh: "大樹", icon: "🌳", theme: "animal" },
  { w: "RAIN", zh: "下雨", icon: "🌧️", theme: "animal" },
  { w: "APPLE", zh: "蘋果", icon: "🍎", theme: "food" },
  { w: "CAKE", zh: "蛋糕", icon: "🍰", theme: "food" },
  { w: "MILK", zh: "牛奶", icon: "🥛", theme: "food" },
  { w: "EGG", zh: "雞蛋", icon: "🥚", theme: "food" },
  { w: "PEAR", zh: "梨子", icon: "🍐", theme: "food" },
  { w: "RICE", zh: "米飯", icon: "🍚", theme: "food" },
  { w: "TEA", zh: "茶", icon: "🍵", theme: "food" },
  { w: "CUP", zh: "杯子", icon: "☕", theme: "food" },
  { w: "HAT", zh: "帽子", icon: "🧢", theme: "food" },
  { w: "BED", zh: "床", icon: "🛏️", theme: "food" },
  { w: "CAR", zh: "汽車", icon: "🚗", theme: "food" },
  { w: "BUS", zh: "公車", icon: "🚌", theme: "food" },
  { w: "BALL", zh: "球", icon: "⚽", theme: "food" },
  { w: "BOOK", zh: "書本", icon: "📖", theme: "school" },
  { w: "PEN", zh: "原子筆", icon: "🖊️", theme: "school" },
  { w: "BAG", zh: "書包", icon: "🎒", theme: "school" },
  { w: "DESK", zh: "書桌", icon: "🪑", theme: "school" },
  { w: "RED", zh: "紅色", icon: "🔴", theme: "school" },
  { w: "BLUE", zh: "藍色", icon: "🔵", theme: "school" },
  { w: "PINK", zh: "粉紅色", icon: "🩷", theme: "school" },
  { w: "ONE", zh: "數字一", icon: "1️⃣", theme: "school" },
  { w: "TWO", zh: "數字二", icon: "2️⃣", theme: "school" },
  { w: "FIVE", zh: "數字五", icon: "5️⃣", theme: "school" },
  { w: "TEN", zh: "數字十", icon: "🔟", theme: "school" },
  { w: "HAND", zh: "手", icon: "✋", theme: "school" },
  { w: "EYE", zh: "眼睛", icon: "👀", theme: "school" }
];

const SPELL_BANK_G3 = [
  { w: "TIGER", zh: "老虎", icon: "🐯", theme: "animal" },
  { w: "ZEBRA", zh: "斑馬", icon: "🦓", theme: "animal" },
  { w: "PANDA", zh: "熊貓", icon: "🐼", theme: "animal" },
  { w: "HORSE", zh: "馬", icon: "🐴", theme: "animal" },
  { w: "SHEEP", zh: "綿羊", icon: "🐑", theme: "animal" },
  { w: "RABBIT", zh: "兔子", icon: "🐰", theme: "animal" },
  { w: "TURTLE", zh: "烏龜", icon: "🐢", theme: "animal" },
  { w: "MONKEY", zh: "猴子", icon: "🐵", theme: "animal" },
  { w: "CLOUD", zh: "白雲", icon: "☁️", theme: "animal" },
  { w: "GRASS", zh: "青草", icon: "🌿", theme: "animal" },
  { w: "SUNNY", zh: "晴朗的", icon: "☀️", theme: "animal" },
  { w: "RAINY", zh: "下雨的", icon: "🌧️", theme: "animal" },
  { w: "FLOWER", zh: "花朵", icon: "🌸", theme: "animal" },
  { w: "RIVER", zh: "河流", icon: "🏞️", theme: "animal" },
  { w: "MANGO", zh: "芒果", icon: "🥭", theme: "food" },
  { w: "PEACH", zh: "水蜜桃", icon: "🍑", theme: "food" },
  { w: "LEMON", zh: "檸檬", icon: "🍋", theme: "food" },
  { w: "GRAPE", zh: "葡萄", icon: "🍇", theme: "food" },
  { w: "BREAD", zh: "麵包", icon: "🍞", theme: "food" },
  { w: "SALAD", zh: "沙拉", icon: "🥗", theme: "food" },
  { w: "WATER", zh: "水", icon: "💧", theme: "food" },
  { w: "JUICE", zh: "果汁", icon: "🧃", theme: "food" },
  { w: "PIZZA", zh: "披薩", icon: "🍕", theme: "food" },
  { w: "COOKIE", zh: "餅乾", icon: "🍪", theme: "food" },
  { w: "HOUSE", zh: "房子", icon: "🏠", theme: "food" },
  { w: "TRAIN", zh: "火車", icon: "🚆", theme: "food" },
  { w: "PLANE", zh: "飛機", icon: "✈️", theme: "food" },
  { w: "TRUCK", zh: "卡車", icon: "🚚", theme: "food" },
  { w: "CHAIR", zh: "椅子", icon: "🪑", theme: "school" },
  { w: "TABLE", zh: "桌子", icon: "🛋️", theme: "school" },
  { w: "RULER", zh: "尺", icon: "📏", theme: "school" },
  { w: "CLOCK", zh: "時鐘", icon: "⏰", theme: "school" },
  { w: "GREEN", zh: "綠色", icon: "🟢", theme: "school" },
  { w: "WHITE", zh: "白色", icon: "⚪", theme: "school" },
  { w: "BLACK", zh: "黑色", icon: "⚫", theme: "school" },
  { w: "SEVEN", zh: "數字七", icon: "7️⃣", theme: "school" },
  { w: "EIGHT", zh: "數字八", icon: "8️⃣", theme: "school" },
  { w: "HAPPY", zh: "開心的", icon: "😊", theme: "school" },
  { w: "TIRED", zh: "累的", icon: "😴", theme: "school" },
  { w: "SMILE", zh: "微笑", icon: "😄", theme: "school" }
];

const SPELL_BANK_G4 = [
  { w: "RABBIT", zh: "兔子", icon: "🐰", theme: "animal" },
  { w: "MONKEY", zh: "猴子", icon: "🐵", theme: "animal" },
  { w: "TIGER", zh: "老虎", icon: "🐯", theme: "animal" },
  { w: "PANDA", zh: "熊貓", icon: "🐼", theme: "animal" },
  { w: "TURTLE", zh: "烏龜", icon: "🐢", theme: "animal" },
  { w: "WHALE", zh: "鯨魚", icon: "🐳", theme: "animal" },
  { w: "FLOWER", zh: "花朵", icon: "🌸", theme: "animal" },
  { w: "CLOUD", zh: "白雲", icon: "☁️", theme: "animal" },
  { w: "SUNNY", zh: "晴朗的", icon: "☀️", theme: "animal" },
  { w: "WINDY", zh: "起風的", icon: "🌬️", theme: "animal" },
  { w: "RAINY", zh: "下雨的", icon: "🌧️", theme: "animal" },
  { w: "RIVER", zh: "河流", icon: "🏞️", theme: "animal" },
  { w: "FOREST", zh: "森林", icon: "🌲", theme: "animal" },
  { w: "PLANET", zh: "行星", icon: "🪐", theme: "animal" },
  { w: "BANANA", zh: "香蕉", icon: "🍌", theme: "food" },
  { w: "ORANGE", zh: "柳橙", icon: "🍊", theme: "food" },
  { w: "GRAPE", zh: "葡萄", icon: "🍇", theme: "food" },
  { w: "BREAD", zh: "麵包", icon: "🍞", theme: "food" },
  { w: "PIZZA", zh: "披薩", icon: "🍕", theme: "food" },
  { w: "JUICE", zh: "果汁", icon: "🧃", theme: "food" },
  { w: "WATER", zh: "水", icon: "💧", theme: "food" },
  { w: "COOKIE", zh: "餅乾", icon: "🍪", theme: "food" },
  { w: "CANDY", zh: "糖果", icon: "🍬", theme: "food" },
  { w: "LUNCH", zh: "午餐", icon: "🍱", theme: "food" },
  { w: "DINNER", zh: "晚餐", icon: "🍽️", theme: "food" },
  { w: "MARKET", zh: "市場", icon: "🏪", theme: "food" },
  { w: "TRAIN", zh: "火車", icon: "🚆", theme: "food" },
  { w: "BICYCLE", zh: "腳踏車", icon: "🚲", theme: "food" },
  { w: "SCHOOL", zh: "學校", icon: "🏫", theme: "school" },
  { w: "PENCIL", zh: "鉛筆", icon: "✏️", theme: "school" },
  { w: "RULER", zh: "尺", icon: "📏", theme: "school" },
  { w: "ERASER", zh: "橡皮擦", icon: "🧽", theme: "school" },
  { w: "MUSIC", zh: "音樂", icon: "🎵", theme: "school" },
  { w: "FRIEND", zh: "朋友", icon: "🤝", theme: "school" },
  { w: "FAMILY", zh: "家人", icon: "👨‍👩‍👧", theme: "school" },
  { w: "HAPPY", zh: "開心的", icon: "😊", theme: "school" },
  { w: "YELLOW", zh: "黃色", icon: "💛", theme: "school" },
  { w: "PURPLE", zh: "紫色", icon: "💜", theme: "school" },
  { w: "MONDAY", zh: "星期一", icon: "📅", theme: "school" },
  { w: "SUNDAY", zh: "星期日", icon: "🌈", theme: "school" }
];

// ====== 🔤 157-WORD TAIWAN ELEMENTARY PHONICS DICTIONARY + RULE FALLBACK + SLOW TTS ======
function getEnSlowRate() {
  const p = (state && state.enSlowPreset) || "std";
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || "");
  if (isIOS) {
    if (p === "slow") return 0.36;
    if (p === "fast") return 0.48;
    return 0.40;
  }
  if (p === "slow") return 0.48;
  if (p === "fast") return 0.62;
  return 0.52;
}
function getEnNormRate() {
  return 0.94;
}
function speakSlow(text) {
  if (soundMuted) return;
  try {
    const s = String(text || "").trim();
    if (!s) return;
    const _fallbackSlowTts = () => {
      try { if (typeof _enAudioPlayer !== "undefined" && _enAudioPlayer && !_enAudioPlayer.paused) _enAudioPlayer.pause(); } catch (e) {}
      if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;
      let ttsSafe = s
        .replace(/\b([A-Za-z])\.([A-Za-z])\./g, "$1 $2")
        .replace(/\b([A-Za-z])\.([A-Za-z])\b/g, "$1 $2")
        .replace(/\s+/g, " ")
        .trim();
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || "");
      if (isIOS && /\s/.test(ttsSafe)) {
        ttsSafe = ttsSafe.split(/\s+/).join(", ");
      }
      const u = new SpeechSynthesisUtterance(", " + ttsSafe);
      u.lang = "en-US";
      u.rate = getEnSlowRate();
      const isAndroid = /Android/i.test(navigator.userAgent || "");
      const v = (!isAndroid && typeof pickBestTtsVoice === "function") ? pickBestTtsVoice("en-US", true) : null;
      if (v) u.voice = v;
      u.volume = 1.0;
      _dispatchSafeTts(u);
    };
    if (typeof _tryPlayEnMp3 === "function" && _tryPlayEnMp3(s, true, _fallbackSlowTts)) return;
    _fallbackSlowTts();
  } catch (e) {}
}

const PHONICS_DICT = {
  AIRPORT: ["air-port", "air 發 /ɛr/，or 發 /ɔr/"],
  ANT: ["a-n-t", "短母音 a 發 /æ/，子音群 nt 連讀"],
  APPLE: ["ap-ple", "短母音 a 發 /æ/，字尾 le 發 /əl/"],
  ARTIST: ["ar-tist", "ar 發 /ɑr/，短母音 i 發 /ɪ/"],
  AUTUMN: ["au-tumn", "⭐ 常見例外字：au 發 /ɔ/，字尾 n 不發音！"],
  BAG: ["b-a-g", "標準 CVC 短母音 a 發 /æ/"],
  BAKERY: ["ba-ker-y", "a 開音節發長音 /e/，er 發 /ɚ/，y 發 /i/"],
  BALL: ["b-all", "字群 all 固定發 /ɔl/"],
  BANANA: ["ba-na-na", "中間 na 重音發 /æ/，前後 a 輕唸 /ə/"],
  BEAR: ["b-ear", "⭐ 常見例外字：這裡的 ear 發 /ɛr/（跟 pear 一樣）"],
  BED: ["b-e-d", "標準 CVC 短母音 e 發 /ɛ/"],
  BEE: ["b-ee", "雙母音 ee 固定發長音 /i/"],
  BICYCLE: ["bi-cy-cle", "i 發長音 /aɪ/，c 遇 y 發 /s/，cle 發 /kəl/"],
  BIRD: ["b-ir-d", "ir 組合發捲舌 /ɝ/"],
  BLACK: ["bl-a-ck", "bl 複合子音，a 發 /æ/，ck 合發 /k/"],
  BLUE: ["bl-ue", "bl 複合子音，ue 發長音 /u/"],
  BOOK: ["b-oo-k", "oo 在 k 前發短音 /ʊ/"],
  BOY: ["b-oy", "雙母音 oy 固定發 /ɔɪ/"],
  BREAD: ["br-ea-d", "⭐ 常見例外字：ea 這裡發短音 /ɛ/"],
  BUS: ["b-u-s", "標準 CVC 短母音 u 發 /ʌ/"],
  CAKE: ["c-a-ke", "Magic E！字尾 e 不發音，讓 a 發長音 /e/"],
  CAMERA: ["cam-er-a", "短母音 a 發 /æ/，er 輕唸 /ɚ/"],
  CAMPING: ["camp-ing", "短母音 a 發 /æ/，字尾 ing 發 /ɪŋ/"],
  CANDY: ["can-dy", "短母音 a 發 /æ/，字尾 y 發長音 /i/"],
  CAR: ["c-ar", "ar 組合發捲舌 /ɑr/"],
  CAT: ["c-a-t", "標準 CVC 短母音 a 發 /æ/"],
  CHAIR: ["ch-air", "ch 發 /tʃ/，air 發 /ɛr/"],
  CLINIC: ["clin-ic", "cl 複合子音，兩個 i 都發短音 /ɪ/"],
  CLOCK: ["cl-o-ck", "cl 複合子音，o 發 /ɑ/，ck 合發 /k/"],
  CLOUD: ["cl-ou-d", "cl 複合子音，ou 發 /aʊ/"],
  CLOUDY: ["cloud-y", "ou 發 /aʊ/，字尾 y 發 /i/"],
  COOKIE: ["cook-ie", "oo 發短音 /ʊ/，字尾 ie 發 /i/"],
  COUNTRY: ["coun-try", "⭐ 常見例外字：ou 這裡發短音 /ʌ/"],
  COW: ["c-ow", "ow 組合發 /aʊ/"],
  CULTURE: ["cul-ture", "短母音 u 發 /ʌ/，字尾 ture 發 /tʃɚ/"],
  CUP: ["c-u-p", "標準 CVC 短母音 u 發 /ʌ/"],
  DAD: ["d-a-d", "標準 CVC 短母音 a 發 /æ/"],
  DENTIST: ["den-tist", "短母音 e 發 /ɛ/，短母音 i 發 /ɪ/"],
  DESK: ["d-e-sk", "短母音 e 發 /ɛ/，sk 連讀"],
  DESSERT: ["des-sert", "重音在第二音節 sert，er 發 /ɝ/"],
  DINNER: ["din-ner", "短母音 i 發 /ɪ/，雙 n 只發一次，er 發 /ɚ/"],
  DOG: ["d-o-g", "標準 CVC 短母音 o 發 /ɔ/ 或 /ɑ/"],
  DREAM: ["dr-ea-m", "dr 複合子音，ea 發長音 /i/"],
  DUCK: ["d-u-ck", "短母音 u 發 /ʌ/，ck 合發 /k/"],
  EARTH: ["ear-th", "⭐ 常見例外字：ear 發 /ɝ/，th 輕咬舌"],
  EGG: ["e-gg", "短母音 e 發 /ɛ/，雙 g 只發一次 /g/"],
  EIGHT: ["eigh-t", "⭐ 常見例外字：gh 不發音，eigh 發長音 /e/"],
  ENERGY: ["en-er-gy", "e 發 /ɛ/，er 發 /ɚ/，g 遇 y 發 /dʒ/"],
  ERASER: ["e-ra-ser", "a 發長音 /e/，er 發 /ɚ/"],
  EYE: ["eye", "⭐ 常見例外字：整字發長音 /aɪ/（像兩隻眼睛夾著鼻子 y）"],
  FAMILY: ["fam-i-ly", "短母音 a 發 /æ/，字尾 y 發 /i/"],
  FISH: ["f-i-sh", "短母音 i 發 /ɪ/，sh 發「噓」/ʃ/"],
  FIVE: ["f-i-ve", "Magic E！字尾 e 不發音，讓 i 發長音 /aɪ/"],
  FLOWER: ["flow-er", "fl 複合子音，ow 發 /aʊ/，er 發 /ɚ/"],
  FOREST: ["for-est", "or 發 /ɔr/，e 輕唸 /ɪ/"],
  FOX: ["f-o-x", "短母音 o 發 /ɑ/，x 發 /ks/"],
  FRIDAY: ["Fri-day", "Fr 複合子音，i 發長音 /aɪ/，ay 發 /e/"],
  FRIEND: ["fr-ie-nd", "⭐ 常見例外字：ie 這裡發短音 /ɛ/"],
  FROG: ["fr-o-g", "fr 複合子音，短母音 o 發 /ɑ/"],
  FUTURE: ["fu-ture", "u 發長音 /ju/，字尾 ture 發 /tʃɚ/"],
  GRAPE: ["gr-a-pe", "gr 複合子音，Magic E 讓 a 發長音 /e/"],
  GRASS: ["gr-a-ss", "gr 複合子音，短母音 a 發 /æ/，雙 s 合發 /s/"],
  GREEN: ["gr-ee-n", "gr 複合子音，ee 發長音 /i/"],
  GUITAR: ["gui-tar", "⭐ 常見例外字：u 不發音，ar 重音發 /ɑr/"],
  HAM: ["h-a-m", "標準 CVC 短母音 a 發 /æ/"],
  HAND: ["h-a-nd", "短母音 a 發 /æ/，nd 連讀"],
  HAPPY: ["hap-py", "短母音 a 發 /æ/，雙 p 合發，字尾 y 發 /i/"],
  HAT: ["h-a-t", "標準 CVC 短母音 a 發 /æ/"],
  HEALTHY: ["heal-thy", "ea 發短音 /ɛ/，th 輕咬舌，y 發 /i/"],
  HIKING: ["hik-ing", "原字 hike 去掉 Magic E 加 ing，i 維持長音 /aɪ/"],
  HISTORY: ["his-to-ry", "短母音 i 發 /ɪ/，字尾 y 發 /i/"],
  HORSE: ["h-or-se", "or 發 /ɔr/，字尾 se 發 /s/"],
  HOUSE: ["h-ou-se", "ou 發 /aʊ/，字尾 se 發 /s/"],
  ISLAND: ["is-land", "⭐ 常見例外字：s 完全不發音！唸起來像 eye-land"],
  JAM: ["j-a-m", "標準 CVC 短母音 a 發 /æ/"],
  JANUARY: ["Jan-u-ar-y", "a 發 /æ/，u 發 /ju/，ar 發 /ɛr/，y 發 /i/"],
  JUICE: ["j-ui-ce", "ui 發長音 /u/，ce 發 /s/"],
  LEMON: ["lem-on", "短母音 e 發 /ɛ/，on 輕唸 /ən/"],
  LIBRARY: ["li-brar-y", "i 發長音 /aɪ/，ar 發 /ɛr/，y 發 /i/"],
  LION: ["li-on", "i 發長音 /aɪ/，on 輕唸 /ən/"],
  LUGGAGE: ["lug-gage", "短母音 u 發 /ʌ/，字尾 age 輕唸 /ɪdʒ/"],
  LUNCH: ["l-u-n-ch", "短母音 u 發 /ʌ/，ch 發 /tʃ/"],
  MANGO: ["man-go", "短母音 a 發 /æ/，字尾 o 發長音 /o/"],
  MARKET: ["mar-ket", "ar 發 /ɑr/，et 輕唸 /ɪt/"],
  MILK: ["m-i-lk", "短母音 i 發 /ɪ/，lk 連讀"],
  MOM: ["m-o-m", "標準 CVC 短母音 o 發 /ɑ/"],
  MONDAY: ["Mon-day", "⭐ 常見例外字：o 發短音 /ʌ/，ay 發 /e/"],
  MONKEY: ["mon-key", "⭐ 常見例外字：o 發短音 /ʌ/，ey 發 /i/"],
  MOON: ["m-oo-n", "雙母音 oo 發長音 /u/"],
  MUSEUM: ["mu-se-um", "u 發 /ju/，e 發長音 /i/，um 發 /əm/"],
  MUSIC: ["mu-sic", "u 發長音 /ju/，s 這裡發 /z/，i 發 /ɪ/"],
  NATURE: ["na-ture", "a 開音節發長音 /e/，字尾 ture 發 /tʃɚ/"],
  OCEAN: ["o-cean", "⭐ 常見例外字：o 發 /o/，cean 發 /ʃən/"],
  OCTOBER: ["Oc-to-ber", "o 發 /ɑ/，重音 to 發 /o/，er 發 /ɚ/"],
  ONE: ["one", "⭐ 常見例外字：發音像 won /wʌn/"],
  ORANGE: ["or-ange", "or 發 /ɔr/，ge 發 /dʒ/"],
  PANDA: ["pan-da", "短母音 a 發 /æ/，字尾 a 輕唸 /ə/"],
  PEACH: ["p-ea-ch", "ea 發長音 /i/，ch 發 /tʃ/"],
  PEAR: ["p-ear", "⭐ 常見例外字：ear 發 /ɛr/（跟 bear 同組）"],
  PEN: ["p-e-n", "標準 CVC 短母音 e 發 /ɛ/"],
  PENCIL: ["pen-cil", "e 發 /ɛ/，c 遇 i 發 /s/"],
  PIANO: ["pi-an-o", "i 發 /i/，a 發 /æ/，字尾 o 發 /o/"],
  PIE: ["p-ie", "雙母音 ie 發長音 /aɪ/"],
  PIG: ["p-i-g", "標準 CVC 短母音 i 發 /ɪ/"],
  PILOT: ["pi-lot", "i 開音節發長音 /aɪ/，ot 輕唸 /ət/"],
  PINK: ["p-i-nk", "短母音 i 發 /ɪ/，nk 發 /ŋk/"],
  PIZZA: ["piz-za", "⭐ 常見例外字：義大利外來字，zz 發 /ts/"],
  PLANE: ["pl-a-ne", "pl 複合子音，Magic E 讓 a 發長音 /e/"],
  PLANET: ["plan-et", "pl 複合子音，短母音 a 發 /æ/"],
  PROTECT: ["pro-tect", "重音在第二音節 tect，e 發短音 /ɛ/"],
  PURPLE: ["pur-ple", "ur 發捲舌 /ɝ/，字尾 ple 發 /pəl/"],
  RABBIT: ["rab-bit", "短母音 a 發 /æ/，雙 b 只發一次，i 發 /ɪ/"],
  RAIN: ["r-ai-n", "雙母音 ai 發長音 /e/"],
  RAINY: ["rain-y", "ai 發長音 /e/，字尾 y 發 /i/"],
  RECYCLE: ["re-cy-cle", "re 發 /ri/，cy 發 /saɪ/，cle 發 /kəl/"],
  RED: ["r-e-d", "標準 CVC 短母音 e 發 /ɛ/"],
  RICE: ["r-i-ce", "Magic E 讓 i 發長音 /aɪ/，ce 發 /s/"],
  RIVER: ["riv-er", "短母音 i 發 /ɪ/，字尾 er 發 /ɚ/"],
  RULER: ["ru-ler", "u 發長音 /u/，字尾 er 發 /ɚ/"],
  SALAD: ["sal-ad", "短母音 a 發 /æ/，字尾 ad 輕唸 /əd/"],
  SCHOOL: ["sch-oo-l", "⭐ 常見例外字：ch 發 /k/，oo 發長音 /u/"],
  SCIENCE: ["sci-ence", "⭐ 常見例外字：sc 合發 /s/，i 發 /aɪ/"],
  SEVEN: ["sev-en", "短母音 e 發 /ɛ/，en 輕唸 /ən/"],
  SHEEP: ["sh-ee-p", "sh 發「噓」/ʃ/，ee 發長音 /i/"],
  SIX: ["s-i-x", "短母音 i 發 /ɪ/，x 發 /ks/"],
  SMILE: ["sm-i-le", "sm 複合子音，Magic E 讓 i 發長音 /aɪ/"],
  SNOWY: ["snow-y", "sn 複合子音，ow 發 /o/，字尾 y 發 /i/"],
  SOCCER: ["soc-cer", "短母音 o 發 /ɑ/，cc 發 /k/，er 發 /ɚ/"],
  SPRING: ["spr-ing", "spr 三子音連讀，字尾 ing 發 /ɪŋ/"],
  STAR: ["st-ar", "st 複合子音，ar 發捲舌 /ɑr/"],
  STATION: ["sta-tion", "a 發長音 /e/，字尾 tion 固定發 /ʃən/"],
  SUBWAY: ["sub-way", "短母音 u 發 /ʌ/，ay 發長音 /e/"],
  SUMMER: ["sum-mer", "短母音 u 發 /ʌ/，雙 m 合發，er 發 /ɚ/"],
  SUN: ["s-u-n", "標準 CVC 短母音 u 發 /ʌ/"],
  SUNDAY: ["Sun-day", "短母音 u 發 /ʌ/，ay 發長音 /e/"],
  SUNNY: ["sun-ny", "短母音 u 發 /ʌ/，雙 n 合發，y 發 /i/"],
  TABLE: ["ta-ble", "a 開音節發長音 /e/，字尾 ble 發 /bəl/"],
  TEA: ["t-ea", "雙母音 ea 發長音 /i/"],
  TEN: ["t-e-n", "標準 CVC 短母音 e 發 /ɛ/"],
  TENNIS: ["ten-nis", "短母音 e 發 /ɛ/，雙 n 合發，i 發 /ɪ/"],
  TICKET: ["tick-et", "短母音 i 發 /ɪ/，ck 合發 /k/"],
  TIGER: ["ti-ger", "i 開音節發長音 /aɪ/，er 發 /ɚ/"],
  TIRED: ["ti-red", "i 發長音 /aɪ/，red 輕唸 /ɚd/"],
  TRAIN: ["tr-ai-n", "tr 複合子音，ai 發長音 /e/"],
  TREE: ["tr-ee", "tr 複合子音，ee 發長音 /i/"],
  TRUCK: ["tr-u-ck", "tr 複合子音，u 發 /ʌ/，ck 合發 /k/"],
  TUESDAY: ["Tues-day", "ue 發長音 /u/，ay 發 /e/"],
  TURTLE: ["tur-tle", "ur 發捲舌 /ɝ/，字尾 tle 發 /təl/"],
  TWO: ["t-wo", "⭐ 常見例外字：w 不發音，整字發 /tu/"],
  WATER: ["wa-ter", "⭐ 常見例外字：a 在 w 後發 /ɔ/，er 發 /ɚ/"],
  WHALE: ["wh-a-le", "wh 發 /w/，Magic E 讓 a 發長音 /e/"],
  WHITE: ["wh-i-te", "wh 發 /w/，Magic E 讓 i 發長音 /aɪ/"],
  WINDY: ["wind-y", "短母音 i 發 /ɪ/，字尾 y 發 /i/"],
  WINTER: ["win-ter", "短母音 i 發 /ɪ/，字尾 er 發 /ɚ/"],
  WRITER: ["wri-ter", "⭐ wr 的 w 不發音！i 發長音 /aɪ/，er 發 /ɚ/"],
  YELLOW: ["yel-low", "短母音 e 發 /ɛ/，ow 發長音 /o/"],
  ZEBRA: ["ze-bra", "e 開音節發長音 /i/，br 連讀"]
};

function getPhonicsInfo(word) {
  const up = String(word || "").trim().toUpperCase();
  if (PHONICS_DICT[up]) return { syl: PHONICS_DICT[up][0], tip: PHONICS_DICT[up][1] };
  // Rule-based fallback for any other English word
  const lower = up.toLowerCase();
  const hints = [];
  if (/ee|ea/.test(lower)) hints.push("ee/ea 常發長音 /i/");
  if (/oo/.test(lower)) hints.push("oo 常發 /u/ 或 /ʊ/");
  if (/sh/.test(lower)) hints.push("sh 發 /ʃ/");
  if (/ch/.test(lower)) hints.push("ch 發 /tʃ/");
  if (/th/.test(lower)) hints.push("th 輕咬舌頭發音");
  if (/ar|er|ir|or|ur/.test(lower)) hints.push("母音+r 為捲舌音");
  if (/[aeiou][bcdfghjklmnpqrstvwxyz]e$/.test(lower)) hints.push("字尾 Magic E 不發音，前母音發長音");
  return {
    syl: lower.split("").join("-"),
    tip: hints.length ? hints.join("，") : "跟著慢速發音，把每個字母的聲音連起來拼！"
  };
}

function openSpellingLauncher() {
  const selTheme = state._spellTheme || "all";
  const wrongBank = Array.isArray(state.spellWrongBank) ? state.spellWrongBank : [];
  const themes = [
    ["all", "🌈 全主題"],
    ["animal", "🐾 動物自然"],
    ["food", "🍎 食物日常"],
    ["school", "🏫 學校生活"]
  ];
  showModal("🎧 英文聽力＆拼字", `
    <div class="space-y-3 text-center">
      <div class="p-2.5 rounded-2xl bg-violet-50 border border-violet-200 text-left text-xs flex items-center justify-between gap-2">
        <div class="font-bold text-stone-700 leading-snug">先選主題再選玩法！支援 <b>🔊 正常 / 🐢 慢速</b> 雙語速與 <b>自然發音法</b> 拆解教學～</div>
        <button id="btn-sp-rule-speak" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black">🔊 唸規則</button>
      </div>

      <!-- 4 Symmetrical Theme Pills -->
      <div class="grid grid-cols-4 gap-1.5">
        ${themes.map(([k, lbl]) => `
          <button data-sp-th="${k}" class="sp-th-pill sanrio-btn py-1.5 px-1 rounded-xl border-2 text-[11px] font-black whitespace-nowrap ${selTheme === k ? 'bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2] shadow-sm' : 'bg-white text-violet-800 border-violet-200 hover:bg-violet-50'}">${lbl}</button>
        `).join("")}
      </div>

      <!-- 3 Clear Mode Cards (All Support Every Theme!) -->
      <div class="space-y-2 text-left">
        <button id="btn-sp-go-flash" class="sanrio-btn w-full p-3 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50 hover:from-amber-100 hover:to-yellow-100 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <span class="text-2xl">🃏</span>
            <div>
              <div class="text-sm font-black text-amber-900">自然發音閃卡暖身（先聽再玩！）</div>
              <div class="text-xs text-stone-600">逐字看音節拆解＋發音口訣＋慢速跟讀，讀完 8 張送 +10⭐</div>
            </div>
          </div>
          <span class="text-xs font-black text-amber-800 shrink-0">預習 ➜</span>
        </button>

        <button id="btn-sp-go-listen" class="sanrio-btn w-full p-3 rounded-2xl border-2 border-sky-300 bg-sky-50 hover:bg-sky-100 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <span class="text-2xl">👂</span>
            <div>
              <div class="text-sm font-black text-sky-900">聽力選答（+4⭐ / 題，最高 42⭐）</div>
              <div class="text-xs text-stone-600">聽正常／慢速英文發音選出中文意思，全對零失誤 +10⭐</div>
            </div>
          </div>
          <span class="text-xs font-black text-sky-700 shrink-0">開始 ➜</span>
        </button>

        <button id="btn-sp-go-spell" class="sanrio-btn w-full p-3 rounded-2xl border-2 border-violet-300 bg-violet-50 hover:bg-violet-100 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <span class="text-2xl">🔤</span>
            <div>
              <div class="text-sm font-black text-violet-900">聽音拼字積木（+5⭐ / 題，最高 50⭐）</div>
              <div class="text-xs text-stone-600">看音節拼出單字積木！附自然發音提示與挑戰後重溫</div>
            </div>
          </div>
          <span class="text-xs font-black text-violet-700 shrink-0">挑戰 ➜</span>
        </button>

        ${wrongBank.length > 0 ? `
          <button id="btn-sp-go-wrong" class="sanrio-btn w-full p-3 rounded-2xl border-2 border-rose-400 bg-gradient-to-r from-rose-50 to-pink-50 hover:from-rose-100 hover:to-pink-100 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <span class="text-2xl">🔥</span>
              <div>
                <div class="text-sm font-black text-rose-800">英文單字特訓營（待練 ${wrongBank.length} 字）</div>
                <div class="text-xs text-stone-600">專攻曾經拼錯或聽錯的單字，答對一次即自動消滅！</div>
              </div>
            </div>
            <span class="text-xs font-black text-rose-700 shrink-0">特訓 ➜</span>
          </button>` : ""}
      </div>
    </div>
  `, false, { backTo: "arcade" });

  document.getElementById("btn-sp-rule-speak").addEventListener("click", () => speakText("先選上方主題，建議先用自然發音閃卡預習八個單字，再挑戰聽力選答或聽音拼字積木！還沒拼對的字會收進英文單字特訓營喔！"));
  document.querySelectorAll(".sp-th-pill").forEach(b => b.addEventListener("click", () => { SFX.click(); state._spellTheme = b.dataset.spTh; openSpellingLauncher(); }));
  document.getElementById("btn-sp-go-flash").addEventListener("click", () => { SFX.click(); startPhonicsFlashcards(selTheme); });
  document.getElementById("btn-sp-go-listen").addEventListener("click", () => { SFX.click(); startSpellingGame("listen", selTheme); });
  document.getElementById("btn-sp-go-spell").addEventListener("click", () => { SFX.click(); startSpellingGame("spell", selTheme); });
  const wBtn = document.getElementById("btn-sp-go-wrong");
  if (wBtn) wBtn.addEventListener("click", () => { SFX.click(); startSpellingGame("spell", "wrong_bank"); });
}

function startPhonicsFlashcards(theme = "all") {
  const spellMap = { G1: SPELL_BANK_G1, G2: SPELL_BANK_G2, G3: SPELL_BANK_G3, G4: SPELL_BANK_G4, G5: SPELL_BANK_G5, G6: SPELL_BANK_G6 };
  const fullBank = spellMap[CLOUD_GRADE] || SPELL_BANK_G4;
  const filtered = theme === "all" ? fullBank : fullBank.filter(x => x.theme === theme);
  const deck = shuffle(filtered).slice(0, 8);
  let idx = 0;

  const renderCard = () => {
    const item = deck[idx];
    const ph = getPhonicsInfo(item.w);
    const isLast = idx >= deck.length - 1;
    showModal(`🃏 自然發音閃卡（${idx + 1}/${deck.length}）`, `
      <div class="space-y-3 text-center">
        <div class="p-5 rounded-3xl bg-gradient-to-br from-amber-50 via-white to-violet-50 border-2 border-amber-300 shadow-sm space-y-2.5">
          <div class="text-5xl">${item.icon}</div>
          <div class="text-3xl sm:text-4xl font-black tracking-wider text-violet-900">${item.w}</div>
          <div class="inline-block px-3 py-1 rounded-full bg-pink-100 border border-pink-300 text-pink-700 text-sm font-black">音節：${escapeHtmlSafe(ph.syl)}</div>
          <div class="text-lg font-black text-stone-800">${item.zh}</div>
          <div class="p-2.5 rounded-2xl bg-white/90 border border-violet-200 text-xs sm:text-sm font-bold text-stone-700">🔤 ${escapeHtmlSafe(ph.tip)}</div>
          <div class="flex justify-center gap-2 pt-1">
            <button id="fc-play" class="sanrio-btn px-4 py-2 rounded-full bg-[#D7EFFA] text-[#1A5478] text-xs sm:text-sm font-black shadow border border-[#7DBBE0]">🔊 正常念</button>
            <button id="fc-slow" class="sanrio-btn px-4 py-2 rounded-full bg-[#D4F0EA] text-[#145549] text-xs sm:text-sm font-black shadow border border-[#7AC2B4]">🐢 慢速跟讀</button>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button id="fc-prev" ${idx === 0 ? "disabled" : ""} class="sanrio-btn py-2.5 rounded-2xl border-2 font-black text-sm ${idx === 0 ? 'bg-stone-100 border-stone-200 text-stone-400' : 'bg-white border-amber-300 text-amber-900'}">◀ 上一字</button>
          <button id="fc-next" class="sanrio-btn py-2.5 rounded-2xl bg-[#EAE0FA] hover:bg-[#EAE0FA] text-[#4C2A78] font-black text-sm shadow border border-[#B99BE2]">${isLast ? "🎉 完成預習！" : "下一字 ▶"}</button>
        </div>
      </div>
    `, false, { backTo: "spell_solo", gameMode: true });
    document.getElementById("fc-play").addEventListener("click", () => speakText(item.w.toLowerCase()));
    document.getElementById("fc-slow").addEventListener("click", () => speakSlow(item.w.toLowerCase()));
    document.getElementById("fc-prev").addEventListener("click", () => { if (idx > 0) { SFX.click(); idx -= 1; renderCard(); } });
    document.getElementById("fc-next").addEventListener("click", () => {
      SFX.click();
      if (!isLast) { idx += 1; renderCard(); return; }
      const today = getTodayStr();
      let bonusMsg = "預習完成！馬上用這批單字挑戰拼字吧！";
      if (state.lastFlashRewardDate !== today) {
        state.lastFlashRewardDate = today;
        const rew = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(10) : 10;
        state.stars += rew;
        saveState(); renderHUD();
        bonusMsg = `🎉 今日首次預習完成，獲得獎勵 +${rew} ⭐！`;
      }
      SFX.win();
      showModal("🎉 自然發音預習完成！", `
        <div class="text-center space-y-3 py-2">
          <img src="${ASSETS.iconModalPhonicsCards}" alt="自然發音預習完成" decoding="sync" class="w-20 h-20 mx-auto object-contain drop-shadow-sm" />
          <div class="text-base font-black text-violet-900">${bonusMsg}</div>
          <div class="space-y-2">
            <button id="fc-go-spell" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#ECE2FB] hover:bg-[#E1D2F8] border-2 border-[#C8AFE8] text-[#4E2F7A] font-black text-sm shadow-2xs">🔤 馬上玩拼字（+5⭐/題）</button>
            <button id="fc-go-listen" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#DCF0FC] hover:bg-[#CBE7F9] border-2 border-[#9AC9E8] text-[#1E4F75] font-black text-sm shadow-2xs">👂 馬上練聽力（+4⭐/題）</button>
            <button id="fc-back-sp" class="sanrio-btn w-full py-2 rounded-2xl bg-stone-100 border border-stone-300 text-stone-700 font-black text-xs">返回英文選單</button>
          </div>
        </div>
      `, false, { backToSpecial: true, lockClose: true });
      document.getElementById("fc-go-spell").addEventListener("click", () => { SFX.click(); startSpellingGame("spell", theme); });
      document.getElementById("fc-go-listen").addEventListener("click", () => { SFX.click(); startSpellingGame("listen", theme); });
      document.getElementById("fc-back-sp").addEventListener("click", () => { SFX.click(); openSpellingLauncher(); });
    });
  };
  renderCard();
}

function startSpellingGame(mode, theme) {
  if (window._spellNextTimer) { clearTimeout(window._spellNextTimer); window._spellNextTimer = null; }
  const mySpellGen = (window._spellGameGen = (window._spellGameGen || 0) + 1);
  const spellMap = { G1: SPELL_BANK_G1, G2: SPELL_BANK_G2, G3: SPELL_BANK_G3, G4: SPELL_BANK_G4, G5: SPELL_BANK_G5, G6: SPELL_BANK_G6 };
  const fullBank = spellMap[CLOUD_GRADE] || SPELL_BANK_G4;
  const filtered = theme === "wrong_bank"
    ? (Array.isArray(state.spellWrongBank) ? state.spellWrongBank : [])
    : (theme === "all" ? fullBank : fullBank.filter(x => x.theme === theme));
  const list = shuffle(filtered.length ? filtered : fullBank).slice(0, 8);
  const sp = {
    mode, theme, list, idx: 0, correct: 0, mistakes: 0,
    hintUsed: false, chosenIdx: [], tiles: [], locked: false, wrongWords: []
  };

  const renderRound = () => {
    if (window._spellNextTimer) { clearTimeout(window._spellNextTimer); window._spellNextTimer = null; }
    if (sp.idx >= sp.list.length) {
      const perfect = sp.mistakes === 0;
      const perStar = sp.mode === "spell" ? 5 : 4;
      const perExp = sp.mode === "spell" ? 8 : 6;
      const rawSpellStars = sp.correct * perStar + (perfect ? 10 : 0);
      const revSpellStars = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(rawSpellStars) : rawSpellStars;
      let starsWon = (typeof applySpecialQuotaStars === "function") ? applySpecialQuotaStars(revSpellStars) : revSpellStars;
      const expWon = sp.correct * perExp;
      const spellEgg = Math.min(3, Math.floor(sp.correct / 3));
      state.stars += starsWon;
      state.bondExp = (state.bondExp || 0) + 3;
      const cinnSpellBonus = (state.cinnamonUnlocked && state.hero === "cinnamon" && perfect && starsWon > 0) ? 5 : 0;
      if (cinnSpellBonus > 0) {
        state.stars = (state.stars || 0) + cinnSpellBonus;
        starsWon += cinnSpellBonus;
      }
      state.totalCorrect = (state.totalCorrect || 0) + sp.correct;
      if (typeof addPetEggProgress === "function" && spellEgg > 0) addPetEggProgress(spellEgg);
      grantExp(expWon);
      state.spellClears = (state.spellClears || 0) + 1;
      saveState();
      renderHUD();
      SFX.win();

      const wrongReviewHtml = sp.wrongWords.length ? `
        <details class="text-left rounded-2xl border-2 border-violet-200 bg-violet-50/70 p-2.5">
          <summary class="cursor-pointer text-xs font-black text-violet-900 flex items-center justify-between gap-2">
            <span>🔤 本場重溫＆自然發音複習（${sp.wrongWords.length} 字）</span>
            <span class="shrink-0 whitespace-nowrap px-2 py-0.5 rounded-full bg-violet-200 text-violet-900 text-[10px]">展開</span>
          </summary>
          <div class="mt-2 space-y-1.5 max-h-40 overflow-y-auto">
            ${sp.wrongWords.map(w => {
              const ph = getPhonicsInfo(w.w);
              return `<div class="p-2 rounded-xl bg-white border border-violet-100 text-xs flex items-center justify-between gap-2">
                <div><div class="font-black text-violet-900">${w.icon} ${w.w}（${w.zh}）｜<span class="text-pink-600">${ph.syl}</span></div><div class="text-[11px] text-stone-600">${escapeHtmlSafe(ph.tip)}</div></div>
                <button data-sp-rep="${w.w}" class="sp-rep-btn shrink-0 px-2 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-black">🔊</button>
              </div>`;
            }).join("")}
          </div>
        </details>` : `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-700">🌟 太強了！全部單字一次搞定！</div>`;

      showModal("🏆 英文挑戰通關！", `
        <div class="text-center space-y-3 py-1">
          ${state.cinnamonUnlocked
            ? `<div class="flex flex-col items-center gap-1"><img decoding="sync" src="${HEROES.cinnamon.img}" class="w-16 h-16 object-contain sprite-cutout" alt="大耳狗加油" />${cinnSpellBonus > 0 ? `<span class="px-2.5 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-800 text-[11px] font-black">☁️ 大耳狗隊長全對加碼 +${cinnSpellBonus} ⭐！</span>` : `<span class="text-[11px] font-black text-sky-700">☁️ 大耳狗：「英文唸得越來越棒囉！」</span>`}</div>`
            : `<img src="${ASSETS.iconModalHeadphones}" alt="英文挑戰通關" decoding="sync" class="w-20 h-20 mx-auto object-contain drop-shadow-sm" />`
          }
          <div class="text-lg font-black text-violet-800">${perfect ? "零失誤完美通關！" : "完成 8 題英文訓練！"}</div>
          <div class="grid grid-cols-3 gap-2 text-xs font-black">
            <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-stone-500">答對</div><div class="text-lg text-emerald-700">${sp.correct}/${sp.list.length}</div></div>
            <div class="p-2.5 rounded-2xl bg-rose-50 border border-rose-200"><div class="text-stone-500">失誤次數</div><div class="text-lg text-rose-700">${sp.mistakes} 次</div></div>
            <div class="p-2.5 rounded-2xl bg-pink-50 border border-pink-200"><div class="text-stone-500">獲得獎勵</div><div class="text-xs sm:text-sm leading-tight text-pink-700"><div>+${starsWon} ⭐</div><div class="text-[11px] text-amber-700">+${expWon} 經驗${spellEgg > 0 ? `｜🥚+${spellEgg}` : ""}</div></div></div>
          </div>
          ${wrongReviewHtml}
          <div class="flex justify-center gap-2 pt-1">
            <button id="btn-sp-again" class="sanrio-btn px-5 py-2.5 rounded-2xl bg-[#EAE0FA] text-[#4C2A78] font-black text-sm border border-[#B99BE2]">🔄 再玩一局</button>
            <button id="btn-sp-hub" class="sanrio-btn px-4 py-2.5 rounded-2xl bg-stone-200 text-stone-700 font-black text-sm">返回挑戰中心</button>
          </div>
        </div>
      `, false, { lockClose: true });
      document.querySelectorAll(".sp-rep-btn").forEach(b => b.addEventListener("click", () => speakSlow(b.dataset.spRep.toLowerCase())));
      document.getElementById("btn-sp-again").addEventListener("click", () => { SFX.click(); closeModal(true); if (maybeTriggerPendingEyeRest()) return; startSpellingGame(mode, theme); });
      document.getElementById("btn-sp-hub").addEventListener("click", () => { SFX.click(); closeModal(true); if (maybeTriggerPendingEyeRest()) return; openSpecialHubModal(); });
      return;
    }

    const item = sp.list[sp.idx];
    const ph = getPhonicsInfo(item.w);
    sp.locked = false;
    sp.hintUsed = false;

    if (sp.mode === "listen") {
      const distractors = shuffle(fullBank.filter(x => x.w !== item.w)).slice(0, 3);
      const opts = shuffle([item, ...distractors]);
      showModal(`👂 英文聽力選答（${sp.idx + 1}/${sp.list.length}）`, `
        <div class="space-y-3 text-center">
          <div class="p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-2">
            <div class="text-xs font-black text-sky-700">點擊喇叭聽單字，選出正確的意思！</div>
            <div class="flex justify-center gap-2">
              <button id="sp-play-btn" class="sanrio-btn px-5 py-2.5 rounded-full bg-[#D7EFFA] hover:bg-[#D7EFFA] text-[#1A5478] font-black text-sm shadow border border-[#7DBBE0]">🔊 正常念</button>
              <button id="sp-slow-btn" class="sanrio-btn px-5 py-2.5 rounded-full bg-[#D4F0EA] hover:bg-[#D4F0EA] text-[#145549] font-black text-sm shadow border border-[#7AC2B4]">🐢 慢速念</button>
            </div>
          </div>
          <div id="sp-fb" class="min-h-[38px] text-xs sm:text-sm font-black"></div>
          <div class="grid grid-cols-2 gap-2.5">
            ${opts.map(o => `
              <button data-opt-w="${o.w}" class="sp-listen-opt sanrio-btn p-3.5 rounded-2xl bg-white border-2 border-violet-200 hover:bg-violet-50 flex flex-col items-center gap-1 shadow-sm">
                <span class="text-3xl">${o.icon}</span>
                <span class="text-base font-black text-stone-800">${o.zh}</span>
              </button>
            `).join("")}
          </div>
        </div>
      `, false, { backTo: "spell_solo", gameMode: true });
      document.getElementById("sp-play-btn").addEventListener("click", () => speakText(item.w.toLowerCase()));
      document.getElementById("sp-slow-btn").addEventListener("click", () => speakSlow(item.w.toLowerCase()));
      document.querySelectorAll(".sp-listen-opt").forEach(btn => {
        btn.addEventListener("click", () => {
          if (sp.locked) return;
          sp.locked = true;
          const ok = btn.dataset.optW === item.w;
          const fb = document.getElementById("sp-fb");
          if (ok) {
            SFX.attack(); sp.correct += 1;
            if (Array.isArray(state.spellWrongBank)) state.spellWrongBank = state.spellWrongBank.filter(x => x.w !== item.w);
            if (fb) fb.innerHTML = `<div class="text-emerald-700">✅ 答對！<b>${item.w}</b>（${item.zh}）｜<span class="text-pink-600">${ph.syl}</span></div><div class="text-[11px] text-stone-600">🔤 ${escapeHtmlSafe(ph.tip)}</div>`;
          } else {
            SFX.hit(); sp.mistakes += 1;
            if (!sp.wrongWords.some(x => x.w === item.w)) sp.wrongWords.push(item);
            if (!Array.isArray(state.spellWrongBank)) state.spellWrongBank = [];
            if (!state.spellWrongBank.some(x => x.w === item.w)) state.spellWrongBank.push(item);
            if (fb) fb.innerHTML = `<div class="text-rose-600">❌ 正解是 <b>${item.w}</b>（${item.zh}）｜<span class="text-pink-600">${ph.syl}</span></div><div class="text-[11px] text-stone-600">🔤 ${escapeHtmlSafe(ph.tip)}</div>`;
          }
          if (window._spellNextTimer) clearTimeout(window._spellNextTimer);
          window._spellNextTimer = setTimeout(() => {
            window._spellNextTimer = null;
            if (window._spellGameGen !== mySpellGen || !document.getElementById("sp-fb")) return;
            sp.idx += 1; renderRound();
          }, ok ? 1050 : 1600);
        });
      });
    } else {
      sp.tiles = shuffle(item.w.split(""));
      sp.chosenIdx = [];
      const drawSpellUI = () => {
        showModal(`🔤 聽音拼字積木（${sp.idx + 1}/${sp.list.length}）`, `
          <div class="space-y-3 text-center">
            <div class="p-3 rounded-2xl bg-violet-50 border-2 border-violet-200 space-y-1.5">
              <div class="text-4xl leading-none">${item.icon}</div>
              <div class="text-base sm:text-lg font-black text-violet-900">${item.zh}（共 ${item.w.length} 個字母）</div>
              <div class="flex justify-center gap-2 pt-0.5">
                <button id="sp-play-btn" class="sanrio-btn px-4 py-1.5 rounded-full bg-[#D7EFFA] text-[#1A5478] text-xs font-black border border-[#7DBBE0]">🔊 正常念</button>
                <button id="sp-slow-btn" class="sanrio-btn px-4 py-1.5 rounded-full bg-[#D4F0EA] text-[#145549] text-xs font-black border border-[#7AC2B4]">🐢 慢速念</button>
              </div>
              ${sp.hintUsed ? `<div class="text-xs font-black text-amber-800 bg-amber-100 rounded-xl px-2.5 py-1">💡 音節拆解：<b>${escapeHtmlSafe(ph.syl)}</b>（${escapeHtmlSafe(ph.tip)}）</div>` : ""}
            </div>
            <div class="flex flex-wrap justify-center gap-1.5">
              ${item.w.split("").map((_, i) => {
                const chosenTi = sp.chosenIdx[i];
                const ch = chosenTi !== undefined ? sp.tiles[chosenTi] : "";
                return `<button data-slot="${i}" class="sp-slot w-11 h-12 rounded-xl border-2 text-xl font-black ${ch ? "bg-pink-100 border-pink-400 text-pink-800" : "bg-stone-50 border-dashed border-stone-300 text-stone-400"}">${ch || "_"}</button>`;
              }).join("")}
            </div>
            <div id="sp-fb" class="min-h-[32px] text-xs sm:text-sm font-black"></div>
            <div class="flex flex-wrap justify-center gap-2">
              ${sp.tiles.map((ch, i) => {
                const used = sp.chosenIdx.includes(i);
                return `<button data-tile="${i}" ${used ? "disabled" : ""} class="sp-tile sanrio-btn w-12 h-12 rounded-xl border-2 text-xl font-black ${used ? "bg-stone-100 border-stone-200 text-stone-300 opacity-40" : "bg-white border-violet-300 hover:bg-violet-50 text-violet-900 shadow-sm"}">${ch}</button>`;
              }).join("")}
            </div>
            <div class="flex justify-center gap-2 pt-1">
              <button id="sp-hint-btn" class="sanrio-btn px-3.5 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black">💡 自然發音提示</button>
              <button id="sp-clear-btn" class="sanrio-btn px-3.5 py-1.5 rounded-xl bg-stone-100 border border-stone-300 text-stone-700 text-xs font-black">🔄 重拼</button>
            </div>
          </div>
        `, false, { backTo: "spell_solo", gameMode: true });
        document.getElementById("sp-play-btn").addEventListener("click", () => speakText(item.w.toLowerCase()));
        document.getElementById("sp-slow-btn").addEventListener("click", () => speakSlow(item.w.toLowerCase()));
        document.getElementById("sp-clear-btn").addEventListener("click", () => { if (!sp.locked) { SFX.click(); sp.chosenIdx = []; drawSpellUI(); } });
        document.getElementById("sp-hint-btn").addEventListener("click", () => {
          if (sp.locked) return;
          SFX.click();
          sp.hintUsed = true;
          speakSlow(item.w.toLowerCase());
          const firstChar = item.w[0];
          const idxInTiles = sp.tiles.findIndex(c => c === firstChar);
          if (idxInTiles >= 0 && sp.chosenIdx.length === 0) sp.chosenIdx = [idxInTiles];
          drawSpellUI();
        });
        document.querySelectorAll(".sp-slot").forEach(btn => btn.addEventListener("click", () => {
          if (sp.locked) return;
          const si = parseInt(btn.dataset.slot, 10);
          if (si < sp.chosenIdx.length) { SFX.click(); sp.chosenIdx.splice(si, 1); drawSpellUI(); }
        }));
        document.querySelectorAll(".sp-tile").forEach(btn => btn.addEventListener("click", () => {
          if (sp.locked) return;
          const ti = parseInt(btn.dataset.tile, 10);
          if (sp.chosenIdx.includes(ti) || sp.chosenIdx.length >= item.w.length) return;
          SFX.click(); sp.chosenIdx.push(ti);
          if (sp.chosenIdx.length === item.w.length) {
            const built = sp.chosenIdx.map(k => sp.tiles[k]).join("");
            drawSpellUI();
            const fb = document.getElementById("sp-fb");
            if (built === item.w) {
              sp.locked = true; sp.correct += 1; SFX.attack(); speakText(item.w.toLowerCase());
              if (Array.isArray(state.spellWrongBank)) state.spellWrongBank = state.spellWrongBank.filter(x => x.w !== item.w);
              if (fb) fb.innerHTML = `<div class="text-emerald-700">✅ 太棒了！<b>${item.w}</b>（${ph.syl}）</div><div class="text-[11px] text-stone-600">🔤 ${escapeHtmlSafe(ph.tip)}</div>`;
              if (window._spellNextTimer) clearTimeout(window._spellNextTimer);
              window._spellNextTimer = setTimeout(() => {
                window._spellNextTimer = null;
                if (window._spellGameGen !== mySpellGen || !document.getElementById("sp-fb")) return;
                sp.idx += 1; renderRound();
              }, 1250);
            } else {
              sp.mistakes += 1; SFX.hit();
              if (!sp.wrongWords.some(x => x.w === item.w)) sp.wrongWords.push(item);
            if (!Array.isArray(state.spellWrongBank)) state.spellWrongBank = [];
            if (!state.spellWrongBank.some(x => x.w === item.w)) state.spellWrongBank.push(item);
              if (fb) fb.innerHTML = `<span class="text-rose-600">💡 拼成 ${built} 了，按「💡 自然發音提示」或重拼試試！</span>`;
            }
          } else drawSpellUI();
        }));
      };
      drawSpellUI();
    }
  };
  renderRound();
}

// ====== MODE 5: SANRIO 16-TILE KNOWLEDGE MONOPOLY (三麗鷗知識大富翁) ======
const MONOPOLY_TILES = [
  { idx: 0,  r: 1, c: 1, type: "start",   icon: "🚩", img: "./assets/images/icons/icon_mode_monopoly.webp", label: "起點",   cls: "border-amber-400 text-amber-900 bg-amber-50/85" },
  { idx: 1,  r: 1, c: 2, type: "quiz",    subj: "國語", icon: "🌸", img: "./assets/images/icons/icon_subj_chinese.webp", label: "國語",   cls: "border-pink-300 text-pink-900 bg-white/80" },
  { idx: 2,  r: 1, c: 3, type: "quiz",    subj: "數學", icon: "📐", img: "./assets/images/icons/icon_subj_math.webp", label: "數學",   cls: "border-sky-300 text-sky-900 bg-white/80" },
  { idx: 3,  r: 1, c: 4, type: "lucky",   icon: "🎁", img: "./assets/images/icons/icon_mono_gift.webp", label: "幸運盒", cls: "border-rose-300 text-rose-800 bg-rose-50/85" },
  { idx: 4,  r: 1, c: 5, type: "quiz",    subj: "自然", icon: "🌿", img: "./assets/images/icons/icon_subj_science.webp", label: "自然",   cls: "border-emerald-300 text-emerald-900 bg-white/80" },
  { idx: 5,  r: 2, c: 5, type: "quiz",    subj: "社會", icon: "⛵", img: "./assets/images/icons/icon_subj_social.webp", label: "社會",   cls: "border-amber-300 text-amber-900 bg-white/80" },
  { idx: 6,  r: 3, c: 5, type: "quiz",    subj: "英文", icon: "🪄", img: "./assets/images/icons/icon_subj_english.webp", label: "英文",   cls: "border-violet-300 text-violet-900 bg-white/80" },
  { idx: 7,  r: 4, c: 5, type: "tea",     icon: "🍮", img: "./assets/images/tea/tea_purin_01.webp", label: "下午茶", cls: "border-orange-300 text-orange-900 bg-orange-50/85" },
  { idx: 8,  r: 5, c: 5, type: "double",  icon: "👑", img: "./assets/images/icons/icon_mono_crown.webp", label: "雙倍站", cls: "border-yellow-400 text-amber-900 bg-yellow-50/90" },
  { idx: 9,  r: 5, c: 4, type: "quiz",    subj: "國語", icon: "🌸", img: "./assets/images/icons/icon_subj_chinese.webp", label: "國語",   cls: "border-pink-300 text-pink-900 bg-white/80" },
  { idx: 10, r: 5, c: 3, type: "quiz",    subj: "數學", icon: "📐", img: "./assets/images/icons/icon_subj_math.webp", label: "數學",   cls: "border-sky-300 text-sky-900 bg-white/80" },
  { idx: 11, r: 5, c: 2, type: "chance",  icon: "✨", img: "./assets/images/icons/icon_mono_sparkle.webp", label: "機會卡", cls: "border-purple-300 text-purple-900 bg-purple-50/85" },
  { idx: 12, r: 5, c: 1, type: "quiz",    subj: "自然", icon: "🌿", img: "./assets/images/icons/icon_subj_science.webp", label: "自然",   cls: "border-emerald-300 text-emerald-900 bg-white/80" },
  { idx: 13, r: 4, c: 1, type: "quiz",    subj: "社會", icon: "⛵", img: "./assets/images/icons/icon_subj_social.webp", label: "社會",   cls: "border-amber-300 text-amber-900 bg-white/80" },
  { idx: 14, r: 3, c: 1, type: "quiz",    subj: "英文", icon: "🪄", img: "./assets/images/icons/icon_subj_english.webp", label: "英文",   cls: "border-violet-300 text-violet-900 bg-white/80" },
  { idx: 15, r: 2, c: 1, type: "rainbow", icon: "🌈", img: "./assets/images/icons/icon_mono_rainbow.webp", label: "彩虹橋", cls: "border-pink-400 text-pink-900 bg-pink-50/90" }
];

let monoState = null;

function openMonopolyGame() {
  stopMonopolyTimers();
  if (typeof ensureAllSubjectBanksLoaded === "function") ensureAllSubjectBanksLoaded(CLOUD_GRADE);
  monoState = {
    pos: 0,
    rollsLeft: 8,
    earnedStars: 0,
    earnedExp: 0,
    correctCount: 0,
    stamped: {},
    busy: false,
    lastDice: "🎲",
    pochaccoShieldUsed: false,
    cinnRainbowUsed: false,
    log: state.cinnamonUnlocked
      ? `點擊「擲骰前進」，和布丁狗、帕恰狗＆${(typeof resolveHeroStoryText === "function") ? resolveHeroStoryText("{{CIN_ZH}}") : "雲朵好友"}一起遊玩 16 格星光地圖！`
      : "點擊「擲骰前進」，和布丁狗＆帕恰狗一起遊玩 16 格星光地圖！"
  };
  renderMonopolyBoard();
}

function renderMonopolyBoard(activeQuizHtml) {
  if (!monoState) return;
  const heroImg = (typeof getHeroSkinImg === "function") ? getHeroSkinImg(state.hero, state.activeSkin || "default") : HEROES[state.hero].img;
  const wcMono = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s) : s;
  const starStampHtml = (typeof renderStickerIconHtml === "function") ? renderStickerIconHtml("⭐", "w-3.5 h-3.5") : "⭐";
  const buildTileInner = (t, isHere, isStamped) => `
    ${isStamped ? `<span class="absolute top-0.5 right-0.5 leading-none drop-shadow">${starStampHtml}</span>` : ""}
    ${isHere
      ? `<img src="${heroImg}" alt="hero" class="w-[62%] max-w-[44px] h-[62%] max-h-[44px] object-contain drop-shadow animate-bounce shrink-0" />
         <span class="${typeof getAdaptiveFontClass === "function" ? getAdaptiveFontClass(t.label, "boardTile") : "text-[9px]"} font-black leading-none -mt-0.5 text-pink-700 px-1 py-0.5 rounded-full shadow-sm whitespace-nowrap max-w-full truncate" style="background:rgba(255,255,255,0.92);">${t.label}</span>`
      : `${t.img ? `<img src="${t.img}" alt="${t.label}" class="w-[58%] max-w-[40px] h-[58%] max-h-[40px] object-contain drop-shadow-xs shrink-0" />` : `<span class="text-xl sm:text-2xl leading-none drop-shadow-sm">${t.icon}</span>`}
         <span class="${typeof getAdaptiveFontClass === "function" ? getAdaptiveFontClass(t.label, "boardTile") : "text-[9.5px]"} font-black text-stone-800 leading-none mt-0.5 whitespace-nowrap px-1 py-0.5 rounded-full shadow-2xs max-w-full truncate" style="background:rgba(255,255,255,0.88);">${t.label}</span>`
    }
  `;
  const buildTileCls = (isHere) => `relative min-w-0 min-h-0 overflow-hidden rounded-2xl ${isHere ? "ring-[3px] ring-pink-400/90 bg-white/55 scale-[1.03] z-10 shadow-md" : "bg-transparent"} flex flex-col items-center justify-center p-0.5 text-center transition-all select-none`;
  const tilesHtml = MONOPOLY_TILES.map(t => {
    const isHere = monoState.pos === t.idx;
    const isStamped = !!monoState.stamped[t.idx];
    const sig = `${isHere ? 1 : 0}:${isStamped ? 1 : 0}`;
    return `<div data-mono-tile="${t.idx}" data-mono-sig="${sig}" style="grid-row:${t.r}; grid-column:${t.c};" class="${buildTileCls(isHere)}">${buildTileInner(t, isHere, isStamped)}</div>`;
  }).join("");

  const statusHtml = `
    <span class="text-pink-800 whitespace-nowrap">${wcMono(`🎲 剩餘 ${monoState.rollsLeft} 次`)}</span>
    <span class="text-amber-700 whitespace-nowrap">${wcMono(`⭐ 本局 +${monoState.earnedStars}`)}</span>
    <span class="text-emerald-700 whitespace-nowrap">${wcMono(`🏅 蓋章 ${Object.keys(monoState.stamped).length} 格`)}</span>
  `;
  const centerDiceHtml = monoState.busy
    ? `<div class="px-3 py-1 rounded-full bg-white/90 border-2 border-pink-300 text-pink-700 font-black text-sm shadow-md animate-bounce">${wcMono(`🎲 骰出 ${monoState.lastDice} 點！`)}</div>`
    : "";
  const bottomHtml = activeQuizHtml ? activeQuizHtml : `
    <div class="p-2.5 rounded-2xl bg-amber-50/90 border border-amber-200 text-xs font-bold text-stone-700 text-center">${wcMono(monoState.log)}</div>
    <div class="flex items-center justify-center">
      ${monoState.rollsLeft > 0
        ? `<button id="btn-mono-roll" ${monoState.busy ? "disabled" : ""} class="sanrio-btn w-full max-w-[280px] py-3 rounded-2xl bg-gradient-to-r from-pink-100 to-rose-100 hover:from-pink-200 hover:to-rose-200 border-2 border-pink-300 text-pink-900 font-black text-base shadow-sm ${monoState.busy ? "opacity-60" : ""}">${wcMono("🎲 擲骰前進！")}</button>`
        : `<button id="btn-mono-finish" class="sanrio-btn w-full max-w-[280px] py-3 rounded-2xl bg-gradient-to-r from-amber-100 to-orange-100 hover:from-amber-200 hover:to-orange-200 border-2 border-amber-300 text-amber-950 font-black text-base shadow-sm">${wcMono("🏆 領取完賽獎勵！")}</button>`
      }
    </div>
  `;

  const existingShell = document.getElementById("mono-board-shell");
  if (existingShell) {
    const stEl = document.getElementById("mono-status-bar");
    const gridEl = document.getElementById("mono-tiles-grid");
    const botEl = document.getElementById("mono-bottom-panel");
    if (stEl) stEl.innerHTML = statusHtml;
    if (gridEl) {
      MONOPOLY_TILES.forEach(t => {
        const isHere = monoState.pos === t.idx;
        const isStamped = !!monoState.stamped[t.idx];
        const sig = `${isHere ? 1 : 0}:${isStamped ? 1 : 0}`;
        const el = gridEl.querySelector(`[data-mono-tile="${t.idx}"]`);
        if (el && el.getAttribute("data-mono-sig") !== sig) {
          el.setAttribute("data-mono-sig", sig);
          el.className = buildTileCls(isHere);
          el.innerHTML = buildTileInner(t, isHere, isStamped);
        }
      });
      const diceEl = document.getElementById("mono-dice-center");
      if (diceEl) diceEl.innerHTML = centerDiceHtml;
    }
    if (botEl) botEl.innerHTML = bottomHtml;
  } else {
    showModal("🎲 三麗鷗知識大富翁", `
      <div id="mono-board-shell" class="space-y-2.5">
        <div id="mono-status-bar" class="flex items-center justify-between gap-2 bg-pink-50 border-2 border-pink-200 rounded-2xl px-3 py-1.5 text-xs font-black">
          ${statusHtml}
        </div>

        <div class="relative mx-auto w-full max-w-[390px] aspect-square rounded-3xl overflow-hidden border-2 border-pink-300 shadow-md bg-[#fffaf2]"
             style="background-image:url('${ASSETS.monopolyBoard}'); background-size:100% 100%; background-position:center;">
          <div id="mono-tiles-grid" class="grid grid-cols-5 grid-rows-5" style="position:absolute; inset:3%; gap:2.2%;">
            ${tilesHtml}
            <div id="mono-dice-center" style="grid-row:2 / 5; grid-column:2 / 5;" class="pointer-events-none flex items-start justify-center pt-1">${centerDiceHtml}</div>
          </div>
        </div>

        <div id="mono-bottom-panel" class="space-y-2.5">
          ${bottomHtml}
        </div>
      </div>
    `, false, { backTo: "monopoly", gameMode: true });
  }

  const rollBtn = document.getElementById("btn-mono-roll");
  if (rollBtn) rollBtn.addEventListener("click", handleMonopolyRoll);
  const finBtn = document.getElementById("btn-mono-finish");
  if (finBtn) finBtn.addEventListener("click", finishMonopolyGame);
}

function handleMonopolyRoll() {
  if (!monoState || monoState.busy || monoState.rollsLeft <= 0) return;
  SFX.click();
  monoState.busy = true;
  monoState.rollsLeft -= 1;
  const steps = Math.floor(Math.random() * 6) + 1;
  monoState.lastDice = steps;

  let stepped = 0;
  const hop = () => {
    if (!monoState) return;
    stepped += 1;
    monoState.pos = (monoState.pos + 1) % 16;
    SFX.click();
    if (monoState.pos === 0 && stepped < steps) {
      const purinBonus = state.hero === "purin" ? 5 : 0;
      monoState.earnedStars += 15 + purinBonus;
      monoState.log = purinBonus
        ? "🚩 經過起點！獲得繞圈 +15 ⭐（🍮 布丁狗加碼 +5 ⭐）！"
        : "🚩 經過起點！獲得繞圈獎勵 +15 ⭐！";
    }
    renderMonopolyBoard();
    if (stepped < steps) {
      monopolyRollTimers.push(setTimeout(hop, 210));
    } else {
      monopolyRollTimers.push(setTimeout(() => {
        if (!monoState) return;
        monoState.busy = false;
        triggerMonopolyTile(MONOPOLY_TILES[monoState.pos]);
      }, 260));
    }
  };
  hop();
}

async function triggerMonopolyTile(tile) {
  if (!monoState) return;
  if (tile.type === "start") {
    monoState.earnedStars += 20;
    monoState.log = "🚩 剛好停在起點！布丁狗送上大紅包 +20 ⭐！";
    SFX.attack();
    renderMonopolyBoard();
    return;
  }
  if (tile.type === "tea") {
    const purinBonus = state.hero === "purin" ? 5 : 0;
    monoState.earnedStars += 10 + purinBonus;
    monoState.earnedExp += 15;
    state.bondExp = (state.bondExp || 0) + 2;
    monoState.stamped[tile.idx] = true;
    monoState.log = purinBonus
      ? "🍮 在布丁下午茶站休息！獲得 +10 ⭐（🍮 布丁狗加碼 +5 ⭐）、+15 經驗！"
      : "🍮 在布丁下午茶站休息！獲得 +10 ⭐、+15 經驗與 +2 星光友誼！";
    SFX.attack();
    renderMonopolyBoard();
    return;
  }
  if (tile.type === "lucky" || tile.type === "chance") {
    const events = [
      { msg: "🎁 布丁狗請吃焦糖布丁！直接獲得 +15 ⭐！", stars: 15, extraRoll: 0 },
      { msg: "🐾 帕恰狗在草地上撿到流星！獲得 +12 ⭐ 與 +20 經驗！", stars: 12, exp: 20, extraRoll: 0 },
      { msg: "✨ 抽到星光加速卡！免費再多獲得 +1 次擲骰機會！", stars: 5, extraRoll: 1 },
      { msg: "🎀 遇見三麗鷗好朋友加油打氣！獲得 +18 ⭐！", stars: 18, extraRoll: 0 }
    ];
    const ev = events[Math.floor(Math.random() * events.length)];
    const purinBonus = state.hero === "purin" ? 5 : 0;
    monoState.earnedStars += (ev.stars || 0) + purinBonus;
    monoState.earnedExp += ev.exp || 10;
    monoState.rollsLeft += ev.extraRoll || 0;
    monoState.stamped[tile.idx] = true;
    monoState.log = ev.msg + (purinBonus ? "（🍮 布丁狗隊長加碼 +5 ⭐！）" : "");
    SFX.attack();
    renderMonopolyBoard();
    return;
  }

  // Subject quiz / Double / Rainbow
  const isDouble = tile.type === "double";
  const isRainbow = tile.type === "rainbow";
  if (tile.subj && typeof ensureSubjectBankLoaded === "function") {
    await ensureSubjectBankLoaded(CLOUD_GRADE, tile.subj);
  } else if (typeof ensureAllSubjectBanksLoaded === "function") {
    await ensureAllSubjectBanksLoaded(CLOUD_GRADE);
  }
  if (!monoState) return;
  const srcStages = tile.subj ? STAGES.filter(s => s.subject === tile.subj) : STAGES;
  const pool = srcStages.flatMap(s => (s.questions || []).filter(q => !q.listenOnly).map(q => ({ ...q, subject: s.subject })));
  if (!pool.length) {
    monoState.log = "⚠️ 題庫載入中，請再擲一次骰子或稍候再試！";
    renderMonopolyBoard();
    return;
  }
  const q = pool[Math.floor(Math.random() * pool.length)];
  const rewardStar = isDouble ? 20 : (isRainbow ? 15 : 10);
  const rewardExp = isDouble ? 25 : 15;
  const titleBadge = isDouble ? "👑 雙倍站挑戰（+20⭐）" : (isRainbow ? "🌈 彩虹橋挑戰（+15⭐）" : `${tile.icon} ${tile.subj}站挑戰（+10⭐）`);

  const quizHtml = `
    <div class="p-3 rounded-2xl bg-white border-2 border-pink-300 shadow-sm space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-700">${titleBadge}</span>
        <button id="mono-speak-btn" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-black">🔊 唸題</button>
      </div>
      <div class="text-xs sm:text-sm font-black text-stone-800 leading-snug">${cleanMiniPrompt(q.q)}</div>
      <div id="mono-q-opts" class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        ${q.opts.map((opt, oi) => `
          <button data-oi="${oi}" class="mono-opt-btn sanrio-btn text-left px-3 py-2 rounded-xl border-2 border-pink-200 bg-pink-50/40 hover:bg-pink-100 text-xs font-black text-stone-800">
            ${["A","B","C","D"][oi]}. ${opt}
          </button>
        `).join("")}
      </div>
      <div id="mono-q-fb" class="text-xs font-bold text-center hidden"></div>
    </div>
  `;

  renderMonopolyBoard(quizHtml);
  const spk = document.getElementById("mono-speak-btn");
  if (spk) spk.addEventListener("click", () => speakText(cleanMiniPrompt(q.q)));

  let answered = false;
  document.querySelectorAll(".mono-opt-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (answered || !monoState) return;
      answered = true;
      const oi = parseInt(btn.dataset.oi, 10);
      const fb = document.getElementById("mono-q-fb");
      if (oi === q.ans) {
        SFX.attack();
        monoState.correctCount += 1;
        let extraStar = 0;
        let extraNote = "";
        if (state.hero === "cinnamon" && (tile.subj === "英文" || q.subject === "英文")) {
          extraStar += 8;
          extraNote += `｜☁️ ${(typeof resolveHeroStoryText === "function") ? resolveHeroStoryText("{{CIN_ZH}}") : "雲朵好友"}英文加碼 +8 ⭐`;
        }
        if (state.hero === "cinnamon" && isRainbow && !monoState.cinnRainbowUsed) {
          monoState.cinnRainbowUsed = true;
          monoState.rollsLeft += 1;
          extraNote += "｜☁️ 雲端飛躍 +1 骰子！";
        }
        monoState.earnedStars += rewardStar + extraStar;
        monoState.earnedExp += rewardExp;
        monoState.stamped[tile.idx] = true;
        btn.classList.add("bg-emerald-100", "border-emerald-400");
        monoState.log = `✅ ${tile.label}答對蓋章！獲得 +${rewardStar + extraStar} ⭐ / +${rewardExp} 經驗${extraNote}！`;
        if (fb) {
          fb.classList.remove("hidden");
          fb.innerHTML = `<span class="text-emerald-700">✅ 答對了！蓋上星星章並獲得 +${rewardStar + extraStar} ⭐${extraNote}！</span>`;
        }
      } else {
        SFX.hit();
        let pity = 2;
        let shieldNote = "";
        if (state.hero === "pochacco" && !monoState.pochaccoShieldUsed) {
          monoState.pochaccoShieldUsed = true;
          pity = 5;
          shieldNote = "（🛡️ 帕恰狗護盾發動，保留 +5 ⭐！）";
        }
        monoState.earnedStars += pity;
        btn.classList.add("bg-rose-100", "border-rose-400");
        monoState.log = `💡 ${tile.label}正解是「${q.opts[q.ans]}」，獲得鼓勵獎 +${pity} ⭐${shieldNote}`;
        if (fb) {
          fb.classList.remove("hidden");
          fb.innerHTML = `<span class="text-rose-700">❌ 正解是 ${q.opts[q.ans]}。${shieldNote || (q.exp || q.hint || "")}</span>`;
        }
      }
      monopolyRollTimers.push(setTimeout(() => {
        if (!monoState) return;
        renderMonopolyBoard();
      }, oi === q.ans ? 900 : 1800));
    });
  });
}

function finishMonopolyGame() {
  if (!monoState) return;
  stopMonopolyTimers();
  const st = monoState;
  monoState = null;
  const bonus = 20;
  const totalStars = st.earnedStars + bonus;
  const totalExp = st.earnedExp + 30;
  state.stars += totalStars;
  grantExp(totalExp);
  state.monopolyClears = (state.monopolyClears || 0) + 1;
  if (typeof recordSpecialPlayProgress === "function") recordSpecialPlayProgress("monopoly", st.correctCount || 0);
  saveState();
  renderHUD();
  SFX.win();

  showModal("🏆 大富翁冒險完賽！", (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="text-center space-y-3 py-1">
      ${typeof renderVictoryStageBannerHtml === "function" ? renderVictoryStageBannerHtml({ badgeImg: ASSETS.badgePerfect }) : `<img src="${ASSETS.badgePerfect}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />`}
      <div class="text-lg font-black text-pink-700">完成一趟三麗鷗 16 格星光之旅！</div>
      <div class="grid grid-cols-3 gap-2 text-xs font-black">
        <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-stone-500">答對題數</div><div class="text-lg text-emerald-700">${st.correctCount} 題</div></div>
        <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-stone-500">收集印章</div><div class="text-lg text-amber-700">${Object.keys(st.stamped).length} 格</div></div>
        <div class="p-2.5 rounded-2xl bg-pink-50 border border-pink-200"><div class="text-stone-500">總獲得</div><div class="text-xs sm:text-sm leading-tight text-pink-700"><div>+${totalStars} ⭐</div><div class="text-[11px] text-amber-700">+${totalExp} 經驗</div></div></div>
      </div>
      <p class="text-[11px] text-stone-500">（含完賽加碼 +20 ⭐ 與 +30 經驗）</p>
      <div class="grid grid-cols-2 gap-2 pt-1">
        <button id="btn-mono-again" class="sanrio-btn py-2.5 rounded-2xl bg-[#FCE1EC] hover:bg-[#F9D0E2] border-2 border-[#E39BB8] text-[#7D2B4C] font-black text-sm">🎲 再玩一局</button>
        <button id="btn-mono-back" class="sanrio-btn py-2.5 rounded-2xl bg-[#F5F2EE] hover:bg-[#EAE5DF] border-2 border-[#DCD5CC] text-stone-700 font-black text-sm">返回挑戰中心</button>
      </div>
    </div>
  `), false, { lockClose: true, hideFontBtn: true });
  document.getElementById("btn-mono-again").addEventListener("click", () => { SFX.click(); closeModal(true); if (maybeTriggerPendingEyeRest()) return; openMonopolyGame(); });
  document.getElementById("btn-mono-back").addEventListener("click", () => { SFX.click(); closeModal(true); if (maybeTriggerPendingEyeRest()) return; openSpecialHubModal(); });
}

// ====== MODE 2: KNOWLEDGE MATCH-PAIR (知識配對連連看 v4.3.0 精簡淨化＋大字＋發音) ======
function cleanMatchLeftPrompt(rawQ) {
  let s = cleanMiniPrompt(rawQ);
  // Extract quoted core term from verbose English/Chinese question templates
  let m = s.match(/^(?:英文)?單字「([^」]+)」的中文意思是(?:哪一個)?[？?]?$/);
  if (m) return m[1].trim();
  m = s.match(/^「([^」]+)」的英文(?:單字)?(?:應該怎麼說|是哪一個|是)[？?]?$/);
  if (m) return m[1].trim();
  m = s.match(/^情境對話[：:]\s*([^(（]+)(?:[（(][^）)]+[）)])?/);
  if (m) return "💬 " + m[1].trim();
  m = s.match(/^請問「([^」]+)」(?:的意思|是指|代表)[是為]?[？?]?$/);
  if (m) return m[1].trim();
  s = s.replace(/^(下列哪一個|下列何者|請問)(?:是|為|代表)?/, "").replace(/(?:是哪一個|應該怎麼說)[？?]?$/, "").trim();
  return s || cleanMiniPrompt(rawQ);
}

function buildCleanMatchPairs(subj, rng = Math.random) {
  const isAll = !subj || subj === "全科" || subj === "全五科" || subj === "數學";
  const isEnSubj = subj === "英文";
  const badMatchStemRe = /哪一句話|文法.*正確|完全正確|下列何者|何者正確|何者錯誤|何者不是|選出正確/;
  const badEnPhonicsRe = /發音|音節|子音|母音|哪個字|不同|相同|填空|底線|劃線|拼法|拼寫|複數|過去式|進行式|文法|時態|介系詞|代名詞|助動詞|____/;
  const isPureEn = (t) => /^[A-Za-z][A-Za-z0-9\s'?!.,-]{0,26}$/.test(String(t || "").replace(/^💬\s*/, "").trim());
  const modMap = window.SANRIO_SUBJECT_BANKS && window.SANRIO_SUBJECT_BANKS[CLOUD_GRADE];
  if (modMap) {
    const curPairs = [];
    const wantSubs = isAll ? ["國語", "社會", "自然"] : [subj];
    wantSubs.forEach(sb => {
      if (modMap[sb] && Array.isArray(modMap[sb].matchPairs)) {
        curPairs.push(...modMap[sb].matchPairs.filter(p => p && !badMatchStemRe.test(String(p.left || "")) && (!isEnSubj || !badEnPhonicsRe.test(String(p.left || "")))));
      }
    });
    if (curPairs.length >= 5) {
      const pickedPairs = seededShuffle(curPairs, rng).slice(0, 5);
      const mapped = pickedPairs.map((p, idx) => ({ id: idx, left: p.left, right: p.right, subject: p.tag || subj }));
      return { pairs: mapped, rightOrder: seededShuffle([...mapped], rng) };
    }
  }
  let srcStages = isAll ? STAGES.filter(s => s.subject !== "數學") : STAGES.filter(s => s.subject === subj);
  if (!srcStages.length) srcStages = STAGES.filter(s => s.subject !== "數學");
  const rawPool = seededShuffle(srcStages.flatMap(s => (s.questions || []).filter(q => !q.listenOnly && !badMatchStemRe.test(String(q.q || "")))), rng);
  const pairs = [];
  const usedA = new Set();
  const usedQ = new Set();
  if (isEnSubj) {
    for (const q of rawPool) {
      if (pairs.length >= 5) break;
      const rawQ = String(q.q || "");
      if (badEnPhonicsRe.test(rawQ)) continue;
      let leftTxt = cleanMatchLeftPrompt(rawQ).replace(/^「|」$/g, "").trim();
      let rightTxt = String(q.opts[q.ans] || "").trim();
      if (!leftTxt || !rightTxt || leftTxt.length > 22 || rightTxt.length > 22) continue;
      const leftEn = isPureEn(leftTxt);
      const rightEn = isPureEn(rightTxt);
      if (!leftEn && !rightEn) continue;
      if (usedA.has(rightTxt) || usedQ.has(leftTxt)) continue;
      usedA.add(rightTxt); usedQ.add(leftTxt);
      pairs.push({ id: pairs.length, left: leftTxt, right: rightTxt });
    }
    if (pairs.length < 5) {
      for (const q of rawPool) {
        if (pairs.length >= 5) break;
        const rawQ = String(q.q || "");
        if (badEnPhonicsRe.test(rawQ)) continue;
        const mQuote = rawQ.match(/[「"]([A-Za-z][A-Za-z\s'?!.-]{0,24})[」"]/);
        const rightTxt = String(q.opts[q.ans] || "").trim();
        if (mQuote && rightTxt && rightTxt.length <= 20 && !isPureEn(rightTxt)) {
          const leftTxt = mQuote[1].trim();
          if (!usedQ.has(leftTxt) && !usedA.has(rightTxt)) {
            usedQ.add(leftTxt); usedA.add(rightTxt);
            pairs.push({ id: pairs.length, left: leftTxt, right: rightTxt });
          }
        }
      }
    }
  }
  for (const maxQLen of [28, 55]) {
    for (const q of rawPool) {
      if (pairs.length >= 5) break;
      if (badMatchStemRe.test(String(q.q || ""))) continue;
      if (isEnSubj && maxQLen === 28 && badEnPhonicsRe.test(String(q.q || ""))) continue;
      const leftTxt = cleanMatchLeftPrompt(q.q);
      const rightTxt = String(q.opts[q.ans] || "").trim();
      if (!leftTxt || !rightTxt || badMatchStemRe.test(leftTxt) || leftTxt.length > maxQLen || rightTxt.length > 22) continue;
      if (usedA.has(rightTxt) || usedQ.has(leftTxt)) continue;
      usedA.add(rightTxt); usedQ.add(leftTxt);
      pairs.push({ id: pairs.length, left: leftTxt, right: rightTxt });
    }
  }
  return { pairs, rightOrder: seededShuffle([...pairs], rng) };
}

async function openMatchLauncher() {
  if (typeof ensureAllSubjectBanksLoaded === "function") await ensureAllSubjectBanksLoaded(CLOUD_GRADE);
  const modes = [
    { key: "英文", img: "./assets/images/icons/icon_subj_english.webp", label: "英文單字配對（附發音）", cls: "border-[#C7A8E8] bg-gradient-to-r from-[#F4ECFC] to-[#FBF5FF] hover:from-[#EADCF9] text-[#51297A]" },
    { key: "國語", img: "./assets/images/icons/icon_subj_chinese.webp", label: "國語詞義配對", cls: "border-[#E9A6BE] bg-gradient-to-r from-[#FCECF2] to-[#FFF5F8] hover:from-[#F9DCE7] text-[#7D2B4C]" },
    { key: "自然", img: "./assets/images/icons/icon_subj_science.webp", label: "自然原理配對", cls: "border-[#96D4B2] bg-gradient-to-r from-[#EAF8F0] to-[#F4FCF7] hover:from-[#D7F2E3] text-[#1D5A3D]" },
    { key: "社會", img: "./assets/images/icons/icon_subj_social.webp", label: "社會知識配對", cls: "border-[#99C8E8] bg-gradient-to-r from-[#EAF4FC] to-[#F4F9FE] hover:from-[#D8EBFA] text-[#1C5173]" },
    { key: "全科", img: "./assets/images/icons/icon_mono_rainbow.webp", label: "全科綜合配對", cls: "border-[#E5BD7E] bg-gradient-to-r from-[#FFF4DE] via-[#FCEAF1] to-[#EAF4FC] hover:from-[#FDE7C2] text-[#6E3B09] sm:col-span-2" }
  ];
  const _stepDot = (n) => `<span class="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#FCE0EC] border border-[#E6A3BE] text-[#7D2B4C] text-[10px] font-black mr-1 shrink-0">${n}</span>`;
  showModal("🃏 知識配對連連看", (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="space-y-3 text-center">
      <div class="p-2.5 rounded-2xl bg-[#FFFDF4] border border-[#EAD9B0] text-left text-xs space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="font-black text-amber-900 inline-flex items-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_mode_book.webp" alt="" class="w-4 h-4 object-contain" /><span>3 步驟馬上上手</span></span>
          <button id="btn-match-rule-speak" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-[#FFF0CC] hover:bg-[#FDE4AC] border border-[#E5C17B] text-[#7A4B0E] text-[11px] font-black">🔊 唸規則</button>
        </div>
        <div class="text-stone-700 font-bold flex items-start">${_stepDot(1)}<span>先點左邊卡片，再點右邊正確配對，5 組全消除過關！</span></div>
        <div class="text-stone-700 font-bold flex items-start">${_stepDot(2)}<span>英文卡片點選時會自動唸發音，也能隨時點「🔤 大字」放大！</span></div>
        <div class="text-stone-700 font-bold flex items-start">${_stepDot(3)}<span>過關 +25⭐（零失誤 +10⭐）＋ 40 經驗 ＋ 3 孵蛋！</span></div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
        ${modes.map(m => `<button data-match-subj="${m.key}" class="match-start-btn sanrio-btn py-2.5 px-3.5 rounded-2xl border-2 ${m.cls} font-black text-[15px] inline-flex items-center justify-center gap-2 shadow-2xs"><img decoding="sync" src="${m.img}" alt="" class="w-6 h-6 object-contain shrink-0" /><span>${m.label}</span></button>`).join("")}
      </div>
    </div>
  `), false, { backToSpecial: true, hideFontBtn: true });
  document.getElementById("btn-match-rule-speak").addEventListener("click", () => speakText("點選左邊題目再點右邊正確答案，把五組卡片全部消除就過關囉！零失誤還會多送十顆星星！"));
  document.querySelectorAll(".match-start-btn").forEach(btn => {
    btn.addEventListener("click", () => { SFX.click(); startMatchGame(btn.dataset.matchSubj); });
  });
}

function startMatchGame(subj) {
  if (window._matchRetryTimer) { clearTimeout(window._matchRetryTimer); window._matchRetryTimer = null; }
  const myMatchGen = (window._matchGameGen = (window._matchGameGen || 0) + 1);
  const { pairs, rightOrder } = buildCleanMatchPairs(subj);
  let selLeft = null, selRight = null, mistakes = 0, streak = 0;
  const matched = new Set();
  const tStart = Date.now();

  const isEnCardText = (t) => /^[A-Za-z][A-Za-z0-9\s'?!.,-]{1,28}$/.test(String(t || "").replace(/^💬\s*/, "").trim());
  const _spkrImg = `<img src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="" class="w-4 h-4 inline-block object-contain align-[-2px] mr-1 pointer-events-none" />`;
  const _chkImg = `<img src="./assets/images/icons/icon_ui_check.webp" alt="" class="w-4 h-4 inline-block object-contain align-[-2px] mr-0.5 pointer-events-none" />`;
  const renderBoard = (msg = "先點左邊題目，再點右邊正確答案進行配對！") => {
    const fc = getCoopFontClasses();
    showModal(`🃏 知識配對｜${subj}（${matched.size}/${pairs.length}）`, (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2 text-xs font-black bg-[#FFFDF4] border border-[#EAD9B0] rounded-xl px-3 py-1.5">
          <span class="text-emerald-700">✅ ${matched.size}/${pairs.length}${streak >= 2 ? ` 🔥${streak}連消` : ""}</span>
          <span class="text-rose-600">❌ 失誤 ${mistakes}</span>
          <button id="btn-match-font" class="sanrio-btn px-2 py-0.5 rounded-full bg-white border border-pink-300 text-pink-700 text-[11px] font-black">${fc.label}</button>
        </div>
        <div id="match-msg" class="text-center text-xs sm:text-sm font-black text-pink-700 min-h-[20px]">${msg}</div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-2">
            <div class="text-center text-xs font-black text-pink-600">📌 題目區</div>
            ${pairs.map(p => {
              const done = matched.has(p.id);
              const active = selLeft === p.id;
              const isEn = isEnCardText(p.left);
              return `<button data-m-left="${p.id}" ${done ? "disabled" : ""} class="m-left-btn w-full min-h-[60px] p-2.5 rounded-xl border-2 text-left ${fc.opt} font-black leading-snug transition-all ${done ? "bg-emerald-100 border-emerald-300 text-emerald-700 opacity-55 line-through" : (active ? "bg-pink-100 border-pink-500 ring-2 ring-pink-300 text-pink-900 scale-[1.02]" : "bg-white border-pink-200 hover:bg-pink-50 text-stone-800")}">${done ? _chkImg : (isEn ? _spkrImg : "")}${escapeHtmlSafe(p.left)}</button>`;
            }).join("")}
          </div>
          <div class="space-y-2">
            <div class="text-center text-xs font-black text-sky-600">✨ 答案區</div>
            ${rightOrder.map(p => {
              const done = matched.has(p.id);
              const active = selRight === p.id;
              const isEn = isEnCardText(p.right);
              return `<button data-m-right="${p.id}" ${done ? "disabled" : ""} class="m-right-btn w-full min-h-[60px] p-2.5 rounded-xl border-2 text-center ${fc.opt} font-black leading-snug transition-all ${done ? "bg-emerald-100 border-emerald-300 text-emerald-700 opacity-55" : (active ? "bg-sky-100 border-sky-500 ring-2 ring-sky-300 text-sky-900 scale-[1.02]" : "bg-amber-50/70 border-amber-200 hover:bg-amber-100 text-amber-950")}">${done ? _chkImg : (isEn ? _spkrImg : "")}${escapeHtmlSafe(p.right)}</button>`;
            }).join("")}
          </div>
        </div>
      </div>
    `), false, { backTo: "match_solo", gameMode: true });

    const fBtn = document.getElementById("btn-match-font");
    if (fBtn) fBtn.addEventListener("click", () => { SFX.click(); state.coopFontScale = (getCoopFontLevel() + 1) % 3; saveState(); renderBoard(msg); });

    const checkPair = () => {
      if (selLeft === null || selRight === null) return;
      if (selLeft === selRight) {
        SFX.attack();
        matched.add(selLeft);
        streak += 1;
        selLeft = null; selRight = null;
        if (matched.size >= pairs.length) {
          if (window._matchRetryTimer) { clearTimeout(window._matchRetryTimer); window._matchRetryTimer = null; }
          SFX.win();
          const sec = Math.max(1, Math.round((Date.now() - tStart) / 1000));
          const perfectBonus = mistakes === 0 ? 10 : 0;
          const rawMatchStars = 25 + perfectBonus;
          const revMatchStars = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(rawMatchStars) : rawMatchStars;
          const starsWon = (typeof applySpecialQuotaStars === "function") ? applySpecialQuotaStars(revMatchStars) : revMatchStars;
          state.stars += starsWon;
          state.matchClears = (state.matchClears || 0) + 1;
          state.totalCorrect = (state.totalCorrect || 0) + pairs.length;
          if (typeof addPetEggProgress === "function") addPetEggProgress(3);
          state.bondExp = (state.bondExp || 0) + 3;
          grantExp(40);
          saveState();
          renderHUD();
          showModal("🏆 配對連連看通關！", `
            <div class="text-center space-y-3 py-2">
              <img src="${ASSETS.badgePerfect}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />
              <div class="text-lg font-black text-amber-800">太神啦！全部 ${pairs.length} 組配對成功！</div>
              <p class="text-xs sm:text-sm font-bold text-stone-600">花費時間 ${sec} 秒｜失誤 ${mistakes} 次${perfectBonus ? "（🌟 完美零失誤 +10⭐！）" : ""}</p>
              <div class="inline-block px-4 py-2 rounded-2xl bg-amber-100 border-2 border-amber-300 text-sm font-black text-amber-900">獲得 +${starsWon} ⭐ ｜ +40 經驗 ｜ 🥚+3 ｜ +3 星光友誼</div>
              <div class="flex justify-center gap-2 pt-2">
                <button id="btn-match-again" class="sanrio-btn px-5 py-2.5 rounded-2xl bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] font-black text-sm">🔄 再玩一局（換新題）</button>
                <button id="btn-match-hub" class="sanrio-btn px-4 py-2.5 rounded-2xl bg-stone-200 text-stone-700 font-black text-sm">返回挑戰中心</button>
              </div>
            </div>
          `, false, { lockClose: true });
          document.getElementById("btn-match-again").addEventListener("click", () => { SFX.click(); closeModal(true); if (maybeTriggerPendingEyeRest()) return; startMatchGame(subj); });
          document.getElementById("btn-match-hub").addEventListener("click", () => { SFX.click(); closeModal(true); if (maybeTriggerPendingEyeRest()) return; openSpecialHubModal(); });
          return;
        }
        renderBoard(streak >= 2 ? `🔥 ${streak} 連消！繼續消除下一組～` : "🎉 配對成功！繼續消除下一組～");
      } else {
        SFX.hit();
        mistakes += 1; streak = 0;
        const badL = document.querySelector(`.m-left-btn[data-m-left="${selLeft}"]`);
        const badR = document.querySelector(`.m-right-btn[data-m-right="${selRight}"]`);
        if (badL) badL.classList.add("bg-rose-100", "border-rose-500");
        if (badR) badR.classList.add("bg-rose-100", "border-rose-500");
        const msgEl = document.getElementById("match-msg");
        if (msgEl) msgEl.textContent = "💭 好像不太對喔，換一張配配看！";
        selLeft = null; selRight = null;
        if (window._matchRetryTimer) clearTimeout(window._matchRetryTimer);
        window._matchRetryTimer = setTimeout(() => {
          window._matchRetryTimer = null;
          if (window._matchGameGen !== myMatchGen || !document.getElementById("match-msg")) return;
          renderBoard("💭 再仔細看看，點選正確的配對！");
        }, 380);
      }
    };

    document.querySelectorAll(".m-left-btn").forEach(b => b.addEventListener("click", () => {
      SFX.click();
      selLeft = Number(b.dataset.mLeft);
      const p = pairs.find(x => x.id === selLeft);
      if (p && isEnCardText(p.left)) speakText(p.left.replace(/^💬\s*/, "").trim());
      if (selRight !== null) checkPair(); else renderBoard("✨ 已選題目！請點右邊對應的答案");
    }));
    document.querySelectorAll(".m-right-btn").forEach(b => b.addEventListener("click", () => {
      SFX.click();
      selRight = Number(b.dataset.mRight);
      const p = pairs.find(x => x.id === selRight);
      if (p && isEnCardText(p.right)) speakText(p.right.replace(/^💬\s*/, "").trim());
      if (selLeft !== null) checkPair(); else renderBoard("✨ 已選答案！請點左邊對應的題目");
    }));
  };
  renderBoard();
}

function openGuideModal(tab = null) {
  const tabAlias = {
    start: "cottage",
    home: "cottage",
    pets: "cottage",
    stages: "battle",
    treasure: "battle",
    english: "study",
    tower: "play",
    coop: "play"
  };
  if (tab) guideTab = tabAlias[tab] || tab;
  if (!["cottage", "battle", "study", "play", "tips", "parent"].includes(guideTab)) guideTab = "cottage";

  const hasCinn = !!(state && state.cinnamonUnlocked);
  const cinName = hasCinn ? "大耳狗" : "雲朵好友";

  const tabs = [
    ["cottage", "🏠 小屋與萌寵"],
    ["battle", "⚔️ 冒險與變強"],
    ["study", "📖 字典與英文"],
    ["play", "🎮 挑戰與雙人"],
    ["tips", "⭐ 省星小秘訣"],
    ["parent", "🛡️ 家長專區"]
  ];

  const speechScripts = {
    cottage: "歡迎來到你的秘密基地！在冒險小屋裡，可以摸摸小夥伴、餵免費焦糖布丁，還能隨手拖曳擺家具！商店裡的家具、帽子和翅膀全部都是買了就變強，穿最喜歡的打扮就對了！別忘了孵寵物蛋，讓六隻小跟班陪你一起散步喔！",
    battle: "想變強打贏大魔王超簡單！每天先玩地圖上冒火的雙倍關，星星和經驗都會變兩倍！戰鬥中可以喊一次我超確定自信宣言，壓在黃金幸運題上答對還能觸發黃金大預言！打完關卡記得到百寶圖鑑點一鍵配裝，去特訓室認真練習還能零星星免費升級喔！",
    study: "寫作業遇到不會的國字或成語，隨時找布丁狗小字典，可以看田字格筆順、查多音字和成語！英文不會唸就進星光英文練功房，聽發音暖身完再去打關卡，經驗值直接加百分之十五！還有魔法寶箱可以找小夥伴陪你輕鬆玩喔！",
    play: "想換換口味玩小遊戲嗎？特別挑戰裡有星光無限塔，每五層打小鳳凰王抽祝福卡，每十層可以見好就收！還有三麗鷗大富翁、心算大鍵盤、是非快打，也能跟爸媽或同學在同一支手機面對面拔河，或輸入四碼房號連線對戰喔！",
    tips: "偷偷告訴你三個省星星大秘訣！第一，百寶圖鑑收滿二十五顆寶物，免費送第二格裝備槽！第二，擴建二號甜點吧，免費送第三個小跟班位子！第三，去星星樂園玩知識七折抽，答對一題只要兩百星，還會順便幫你重溫題目喔！",
    parent: "給爸媽的安心工具都在這裡！點畫面頂部可以切換標準、大字、特大三種護眼字體；打開冒險手冊裡的家長管理中心，可以查看每週學習週報、寄出爸媽驚喜鼓勵信，並設定四碼家長鎖、主修年級、護眼定時休息與好友信箱開關。登入雲端帳號後，換手機會自動比對新舊進度防止覆蓋；在特別挑戰裡還可以把課本和練習卷拍照變成專屬副本與單字本喔！"
  };

  const microBtn = (pid, label, cls = "bg-white hover:bg-pink-50 border-pink-300 text-pink-700") =>
    `<button type="button" data-guide-go="${pid}" class="guide-micro-portal sanrio-btn shrink-0 px-2.5 py-1 rounded-full border text-[11px] font-black whitespace-nowrap ${cls}">${label} ➜</button>`;

  const pages = {
    cottage: {
      buddy: { name: "🍮 布丁狗", img: ASSETS.avatarPurin, line: "累了就回小屋發呆、摸摸我們，這裡永遠是你的秘密基地！" },
      portal: { id: "cottage", label: "🏠 回冒險小屋看看小夥伴", cls: "bg-gradient-to-r from-[#FCE1EC] to-[#FBD5E6] hover:from-[#F9D2E2] hover:to-[#F7C4DB] border-2 border-[#E39BB8] text-[#7D2B4C]" },
      html: `
        <div class="space-y-2.5 text-xs sm:text-sm leading-relaxed">
          <div class="p-3 rounded-2xl bg-pink-50/90 border-2 border-pink-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-pink-800 text-sm">🍮 療癒互動・免費布丁＆拍立得</strong>
              ${microBtn("cottage", "去小屋", "bg-white border-pink-300 text-pink-700")}
            </div>
            <p class="text-stone-700">每天回小屋可領 <strong>1 份免費焦糖布丁</strong>，摸摸小夥伴就能加星光友誼！點右上 <strong>🔮 天氣球</strong> 換櫻花／飄雪，點 <strong>📷</strong> 就能拍下專屬拍立得。</p>
          </div>
          <div class="p-3 rounded-2xl bg-amber-50/90 border-2 border-amber-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-amber-900 text-sm">🛋️ 家具＆裝扮買了就變強！</strong>
              ${microBtn("cottage", "逛佈置", "bg-white border-amber-300 text-amber-800")}
            </div>
            <p class="text-stone-700">商店的家具、帽子與翅膀全部 <strong>持有就永久生效</strong>，放心穿最喜歡的打扮！家具可自由拖曳擺放，擺好按 <strong>🔒 鎖定</strong> 就不怕誤觸。</p>
          </div>
          <div class="p-3 rounded-2xl bg-emerald-50/90 border-2 border-emerald-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-emerald-900 text-sm">🥚 孵出 6 隻超能力小跟班</strong>
              ${microBtn("egg", "去孵蛋", "bg-white border-emerald-300 text-emerald-800")}
            </div>
            <p class="text-stone-700">答對題目就會累積孵蛋進度！小汪加經驗、倉鼠加星星、龍貓幫打怪、小貓掉寶、小鴨加友誼、獨角獸加攻擊，<strong>3 級</strong>還會出來 3 連對追擊喔！</p>
          </div>
          <div class="p-3 rounded-2xl bg-sky-50/90 border-2 border-sky-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-sky-900 text-sm">📬 小信箱＆📚 主題圖鑑</strong>
              ${microBtn("themeDex", "逛圖鑑", "bg-white border-sky-300 text-sky-800")}
            </div>
            <p class="text-stone-700">左下角 <strong>📬 小信箱</strong> 會收下無限塔門票折現、爸媽驚喜鼓勵信與親友明信片；上方 <strong>📚 主題圖鑑</strong> 收錄台灣美食與世界文化服飾，點開就能聽發音玩小遊戲！</p>
          </div>
          <button id="btn-guide-replay-cottage-onboard" type="button" class="sanrio-btn w-full py-2 px-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-900 font-black text-xs sm:text-sm">
            🏠 重看「秘密小天地」首次引導
          </button>
        </div>`
    },
    battle: {
      buddy: { name: "🐾 帕恰狗", img: ASSETS.avatarPochacco, line: "照自己的步調出門冒險，賺回滿滿星星把基地變漂亮！" },
      portal: { id: "map", label: "🗺️ 回地圖挑一關出發", cls: "bg-gradient-to-r from-[#FDE6D2] to-[#FCE1EC] hover:from-[#FBDAC0] hover:to-[#F9D0E2] border-2 border-[#E3A68A] text-[#7A3524]" },
      html: `
        <div class="space-y-2.5 text-xs sm:text-sm leading-relaxed">
          <div class="p-3 rounded-2xl bg-rose-50/90 border-2 border-rose-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-rose-800 text-sm">🔥 先打 2x 雙倍關＆自信宣言</strong>
              ${microBtn("map", "看地圖", "bg-white border-rose-300 text-rose-700")}
            </div>
            <p class="text-stone-700">每天點首頁 <strong>✨ 今日幸運 3 關</strong> 揭曉 3 道 <strong>2 倍星星＆經驗關</strong>！戰鬥中可喊 1 次 <strong>🔥 我超確定</strong>，壓在黃金幸運題答對觸發 <strong>👑 黃金大預言</strong>！</p>
          </div>
          <div class="p-3 rounded-2xl bg-purple-50/90 border-2 border-purple-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-purple-900 text-sm">💎 一鍵配裝＆0 星免費特訓</strong>
              ${microBtn("dex", "開圖鑑", "bg-white border-purple-300 text-purple-800")}
            </div>
            <p class="text-stone-700">出戰換裝可點 <strong>⚔️ 智慧出戰（推關火力／穩穩過關／星星孵蛋）</strong> 一鍵配好，各科還會自動記憶！星星樂園的 <strong>🎓 特訓室</strong> 認真重溫題目就能 <strong>0⭐ 免費升級</strong>。</p>
          </div>
          <div class="p-3 rounded-2xl bg-sky-50/90 border-2 border-sky-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-sky-900 text-sm">👑 隊長絕招＆大魔王破罩</strong>
              ${microBtn("radar", "看戰力", "bg-white border-sky-300 text-sky-800")}
            </div>
            <p class="text-stone-700">🍮 布丁狗擅長國／社、🐾 帕恰狗擅長數／自${hasCinn ? "、☁️ 大耳狗擅長英／塔" : "、☁️ 雲朵好友陪你闖關"}！第 9 關大魔王半血會開護罩，<strong>連對 2 題</strong>擊碎當場噴 <strong>+25⭐</strong>，過關還能抽布丁箱！</p>
          </div>
        </div>`
    },
    study: {
      buddy: { name: `☁️ ${cinName}`, img: hasCinn ? ASSETS.avatarCinnamon : ASSETS.avatarPurin, line: "不會的字跟英文都交給我們，慢慢聽、輕鬆玩就會囉！" },
      portal: { id: "dojo", label: "🏫 前往星光英文練功房", cls: "bg-gradient-to-r from-[#D7EFFA] to-[#DDF4F7] hover:from-[#C4E7F7] hover:to-[#CBEDF2] border-2 border-[#7DBBE0] text-[#1A5478]" },
      html: `
        <div class="space-y-2.5 text-xs sm:text-sm leading-relaxed">
          <div class="p-3 rounded-2xl bg-amber-50/90 border-2 border-amber-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-amber-900 text-sm">📖 布丁狗生字＆成語小字典</strong>
              ${microBtn("zh", "開小字典", "bg-white border-amber-300 text-amber-800")}
            </div>
            <p class="text-stone-700">查國字可看 <strong>✍️ 田字格筆順動畫</strong>、部首與 <strong>⚡ 多音字</strong> 讀音，內建 1,675 句生活成語，點 ⭐ 還能收進魔法寶箱複習！</p>
          </div>
          <div class="p-3 rounded-2xl bg-sky-50/90 border-2 border-sky-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-sky-900 text-sm">🏫 英文練功房・熱身經驗 +15%</strong>
              ${microBtn("dojo", "去練功", "bg-white border-sky-300 text-sky-800")}
            </div>
            <p class="text-stone-700">先聽拆音字卡、看三狗小劇場，再做 <strong>不扣愛心 3 題暖身</strong>，每天前 2 次送 <strong>+15⭐、+1🥚</strong>，去打對應主線關卡享 <strong>經驗 +15%</strong>！</p>
          </div>
          <div class="p-3 rounded-2xl bg-indigo-50/90 border-2 border-indigo-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-indigo-900 text-sm">📘 單字道場＆5 款英文遊樂場</strong>
              ${microBtn("vocab", "進道場", "bg-white border-indigo-300 text-indigo-800")}
            </div>
            <p class="text-stone-700">可一鍵匯入本年級單字或拍課本建本，還能玩 <strong>句型火車、文法偵探、3 階聽寫、輸送帶與開口音波</strong>，每日首勝送 <strong>+15⭐</strong>！</p>
          </div>
        </div>`
    },
    play: {
      buddy: { name: "🐾 帕恰狗", img: ASSETS.avatarPochacco, line: "換換口味玩大富翁、爬無限塔，或找爸媽同學一起對戰！" },
      portal: { id: "special", label: "⚔️ 打開特別挑戰中心", cls: "bg-gradient-to-r from-[#EBE2FA] to-[#F3E6FA] hover:from-[#E0D2F7] hover:to-[#EAD7F7] border-2 border-[#BBA2E2] text-[#4C2B7A]" },
      html: `
        <div class="space-y-2.5 text-xs sm:text-sm leading-relaxed">
          <div class="p-3 rounded-2xl bg-indigo-50/90 border-2 border-indigo-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-indigo-900 text-sm">🗼 星光無限塔（最高 50 層）</strong>
              ${microBtn("tower", "去爬塔", "bg-white border-indigo-300 text-indigo-800")}
            </div>
            <p class="text-stone-700">每週 <strong>3 張有獎門票</strong>（未用完週一自動折現進小信箱）、免費 <strong>星光電梯</strong> 直達已解鎖樓層！每 5 層打 <strong>小鳳凰王抽祝福卡</strong>，支援 15 分鐘護眼提醒與中途暫存。</p>
          </div>
          <div class="p-3 rounded-2xl bg-pink-50/90 border-2 border-pink-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-pink-900 text-sm">🎲 大富翁、心算與重溫道場</strong>
              ${microBtn("monopoly", "玩大富翁", "bg-white border-pink-300 text-pink-700")}
            </div>
            <p class="text-stone-700">特別挑戰內建 <strong>16 格大富翁、心算大鍵盤、是非快打、連連看與重溫道場</strong>；小遊戲統一由左上角返回，不怕手滑誤觸。</p>
          </div>
          <div class="p-3 rounded-2xl bg-teal-50/90 border-2 border-teal-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-teal-900 text-sm">🎮 同機面對面 5 玩法＆連線對戰</strong>
              ${microBtn("coop", "開派對", "bg-white border-teal-300 text-teal-800")}
            </div>
            <p class="text-stone-700">一支手機平放就能面對面玩 <strong>拔河、奪地、傳炸彈、打魔王、搶答</strong>；兩支手機輸入 <strong>4 碼房號</strong> 就能大字聊天連線對戰！</p>
          </div>
        </div>`
    },
    tips: {
      buddy: { name: "🍮 布丁狗", img: ASSETS.avatarPurin, line: "把這幾個小秘訣記起來，星星越存越快喔！" },
      portal: { id: "daily", label: "📅 去領今日任務獎勵", cls: "bg-gradient-to-r from-[#FDE2EA] to-[#FDECC8] hover:from-[#FBD1DF] hover:to-[#FBE2B0] border-2 border-[#E39BB8] text-[#8E2A4A]" },
      html: `
        <div class="space-y-2.5 text-xs sm:text-sm leading-relaxed">
          <div class="p-3 rounded-2xl bg-emerald-50/90 border-2 border-emerald-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-emerald-900 text-sm">🎁 兩大免費解鎖省星必看</strong>
              ${microBtn("dex", "看進度", "bg-white border-emerald-300 text-emerald-800")}
            </div>
            <p class="text-stone-700">百寶圖鑑收滿 <strong>25 件寶物</strong> 免費開第 2 格裝備槽；擴建 <strong>2 號甜點吧</strong> 免費送第 3 個小跟班位子！</p>
          </div>
          <div class="p-3 rounded-2xl bg-amber-50/90 border-2 border-amber-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-amber-900 text-sm">🧠 知識 7 折抽＋滿袋換 50⭐</strong>
              ${microBtn("hub", "去樂園", "bg-white border-amber-300 text-amber-800")}
            </div>
            <p class="text-stone-700">星星樂園每天 3 次 <strong>🧠 知識 7 折抽</strong>（答對 1 題只要 200⭐ 還能重溫題目）；背包滿袋撿到道具會自動換成 <strong>+50⭐</strong>！</p>
          </div>
          <div class="p-3 rounded-2xl bg-sky-50/90 border-2 border-sky-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-sky-900 text-sm">📅 每日委託＆7 日集點不歸零</strong>
              ${microBtn("daily", "領獎勵", "bg-white border-sky-300 text-sky-800")}
            </div>
            <p class="text-stone-700">平日完成 3 任務、週末只要 2 任務就能蓋乖寶寶章，累計天數永遠不歸零，第 5 天送 <strong>+100⭐</strong>、第 7 天送大禮包！</p>
          </div>
        </div>`
    },
    parent: {
      buddy: { name: "🛡️ 家長小幫手", img: ASSETS.avatarPochacco, line: "護眼、防覆蓋存檔與 AI 練習副本設定都整理在這裡。" },
      portal: { id: "parentCenter", label: "🛡️ 開啟家長管理中心（週報・護眼・備份）", cls: "bg-gradient-to-r from-[#E0E7FA] to-[#E6ECFC] hover:from-[#D1DCF7] hover:to-[#D8E2FA] border-2 border-[#94A8E0] text-[#283B78]" },
      html: `
        <div class="space-y-2.5 text-xs sm:text-sm leading-relaxed">
          <div class="p-3 rounded-2xl bg-teal-50/90 border-2 border-teal-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-teal-900 text-sm">🛡️ 家長管理中心・週報與護眼鎖</strong>
              ${microBtn("parentCenter", "家長中心", "bg-white border-teal-300 text-teal-800")}
            </div>
            <p class="text-stone-700">頂部 <strong>🔤 按鈕</strong> 可切換標準／大字／特大字體；點冒險手冊內的 <strong>🛡️ 家長管理中心</strong> 可看每週學習週報、寄出爸媽驚喜鼓勵信，並集中設定 4 碼家長鎖、主修年級、護眼定時與好友信箱開關。</p>
          </div>
          <div class="p-3 rounded-2xl bg-sky-50/90 border-2 border-sky-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-sky-900 text-sm">☁️ 雲端同步與跨裝置防覆蓋</strong>
              ${microBtn("cloud", "雲端帳號", "bg-white border-sky-300 text-sky-800")}
            </div>
            <p class="text-stone-700">登入雲端暱稱＋4 碼密碼即自動同步，換手機時會自動比對新舊進度並留存 <strong>🛟 急救快照</strong>；成長紀錄頁也可一鍵複製學習週報。</p>
          </div>
          <div class="p-3 rounded-2xl bg-fuchsia-50/90 border-2 border-fuchsia-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-fuchsia-900 text-sm">📜 AI 拍照練習副本＆親子兌換券</strong>
              ${microBtn("dungeon", "開副本館", "bg-white border-fuchsia-300 text-fuchsia-800")}
            </div>
            <p class="text-stone-700">平時可將練習卷或單字表拍照轉成專屬魔王關卡；<strong>🌟 星星樂園</strong> 內可自訂現實親子獎勵券，讓孩子用努力賺來的星星兌換鼓勵！</p>
          </div>
        </div>`
    }
  };

  const curPage = pages[guideTab] || pages.cottage;
  const wcGuide = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s) : s;
  const tabBtns = tabs.map(([k, lbl]) => `
    <button data-guide-tab="${k}" class="guide-tab-btn px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border-2 whitespace-nowrap text-center ${guideTab === k ? "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0] shadow-2xs" : "bg-[#FFFDF9] text-stone-700 border-[#D5E6F0] hover:bg-sky-50/70"}">${wcGuide(lbl)}</button>
  `).join("");

  showModal("📘 冒險小百科", `
    <div class="space-y-3">
      <div class="grid grid-cols-3 gap-1.5">${tabBtns}</div>
      <div class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-pink-50 to-sky-50 border-2 border-amber-200 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <div class="w-10 h-10 rounded-full bg-white border-2 border-amber-300 overflow-hidden shrink-0"><img decoding="sync" src="${curPage.buddy.img}" alt="${escapeHtmlSafe(curPage.buddy.name)}" class="w-full h-full object-cover" /></div>
          <div class="text-xs font-bold text-stone-700 leading-snug"><strong class="text-pink-700">${wcGuide(escapeHtmlSafe(curPage.buddy.name))}：</strong>${escapeHtmlSafe(curPage.buddy.line)}</div>
        </div>
        <button id="btn-guide-speak" class="sanrio-btn shrink-0 px-2.5 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-black whitespace-nowrap">${wcGuide("🔊 唸這頁")}</button>
      </div>
      ${(typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe(curPage.html) : curPage.html}
      ${curPage.portal ? `<button id="btn-guide-portal" class="sanrio-btn w-full py-2.5 rounded-2xl ${curPage.portal.cls} font-black text-sm shadow-sm">${wcGuide(curPage.portal.label)} ➜</button>` : ""}
    </div>
  `, false, { closeLabel: (document.getElementById("view-battle") && !document.getElementById("view-battle").classList.contains("hidden")) ? "← 返回戰鬥" : "🗺️ 返回地圖" });

  const goGuideTarget = (pid) => {
    SFX.click();
    closeModal();
    if (pid === "cottage") openShopAndCottageModal();
    else if (pid === "hub") openStarHubModal();
    else if (pid === "radar") openRadarAndBackupModal();
    else if (pid === "dex") openCollectionModal();
    else if (pid === "egg") openPetEggModal();
    else if (pid === "tower") startTowerMode();
    else if (pid === "vocab") openVocabDojoHub();
    else if (pid === "dojo") openEnglishDojoModal(1);
    else if (pid === "zh") openZhHelperModal();
    else if (pid === "special") openSpecialHubModal();
    else if (pid === "monopoly") openMonopolyGame();
    else if (pid === "coop") openCoopLauncher("local");
    else if (pid === "daily") openDailyModal();
    else if (pid === "cloud") openCloudModal();
    else if (pid === "dungeon") openDungeonHub();
    else if (pid === "grade" && typeof openGradeSwitcherModal === "function") openGradeSwitcherModal();
    else if (pid === "parentCenter" && typeof openParentCenterEntry === "function") openParentCenterEntry("weekly");
    else if (pid === "themeDex" && typeof openThemePokedexHubModal === "function") openThemePokedexHubModal({ tab: "costumes" });
  };

  document.querySelectorAll(".guide-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      openGuideModal(btn.getAttribute("data-guide-tab"));
    });
  });

  document.querySelectorAll(".guide-micro-portal").forEach(btn => {
    btn.addEventListener("click", () => goGuideTarget(btn.getAttribute("data-guide-go")));
  });

  const replayOnboardBtn = document.getElementById("btn-guide-replay-cottage-onboard");
  if (replayOnboardBtn) {
    replayOnboardBtn.addEventListener("click", () => {
      SFX.click();
      closeModal(true);
      if (typeof openCottageWelcomeInvite === "function") openCottageWelcomeInvite(true);
    });
  }

  const spkBtn = document.getElementById("btn-guide-speak");
  if (spkBtn) {
    spkBtn.addEventListener("click", () => {
      SFX.click();
      speakText(speechScripts[guideTab] || speechScripts.cottage);
    });
  }

  const ptBtn = document.getElementById("btn-guide-portal");
  if (ptBtn && curPage.portal) {
    ptBtn.addEventListener("click", () => goGuideTarget(curPage.portal.id));
  }
}
// ============================================================================
// v6.9.0 P2: ⏰ 記憶小鬧鐘 (Spaced Repetition 1 → 3 → 7 天) & 🎯 星光考前大挑戰
// ============================================================================
const SRS_STANDARD_INTERVALS = { 1: 1, 2: 3, 3: 7 };
const SRS_SUBJECTS = ["全科", "國語", "數學", "自然", "社會", "英文"];
const EXAM_SUBJECTS = ["國語", "數學", "自然", "社會", "英文"];
const EXAM_SUBJ_META = {
  "國語": { icon: "🌸", badge: "bg-[#FDE2E6]", border: "border-rose-300", bg: "bg-rose-50", text: "text-rose-900" },
  "數學": { icon: "💎", badge: "bg-[#D7EFFA]", border: "border-sky-300", bg: "bg-sky-50", text: "text-sky-900" },
  "自然": { icon: "🌿", badge: "bg-[#D6F3E6]", border: "border-emerald-300", bg: "bg-emerald-50", text: "text-emerald-900" },
  "社會": { icon: "⛵", badge: "bg-[#FDECC8]", border: "border-amber-300", bg: "bg-amber-50", text: "text-amber-900" },
  "英文": { icon: "🪄", badge: "bg-[#E2E7FF]", border: "border-indigo-300", bg: "bg-indigo-50", text: "text-indigo-900" }
};

function _v69Esc(s) {
  if (typeof escapeHtmlSafe === "function") return escapeHtmlSafe(s);
  return String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function _v69HeroText(s) {
  const raw = String(s == null ? "" : s);
  return (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText(raw) : raw;
}

function getSrsTodayStr() {
  if (typeof getTodayStr === "function") return getTodayStr();
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDaysToYmd(ymd, days) {
  const parts = String(ymd || getSrsTodayStr()).split("-").map(Number);
  const dt = new Date(parts[0] || new Date().getFullYear(), (parts[1] || 1) - 1, (parts[2] || 1) + Number(days || 0));
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function diffDaysYmd(fromYmd, toYmd) {
  const a = String(fromYmd || "").split("-").map(Number);
  const b = String(toYmd || "").split("-").map(Number);
  if (a.length !== 3 || b.length !== 3) return 0;
  const d1 = new Date(a[0], a[1] - 1, a[2]);
  const d2 = new Date(b[0], b[1] - 1, b[2]);
  return Math.round((d2 - d1) / 86400000);
}

function normalizeWrongEntrySrs(entry) {
  if (!entry || typeof entry !== "object") return entry;
  const lv = Number(entry.srsLv);
  if (!Number.isFinite(lv) || lv < 1 || lv > 4) entry.srsLv = 1;
  if (typeof entry.nextDue !== "string") entry.nextDue = "";
  if (!Number.isFinite(Number(entry.failCnt)) || Number(entry.failCnt) < 0) entry.failCnt = 0;
  return entry;
}

function isWrongEntryDue(entry, todayStr = getSrsTodayStr()) {
  if (!entry) return false;
  normalizeWrongEntrySrs(entry);
  return !entry.nextDue || entry.nextDue <= todayStr;
}

function sortWrongEntriesForSrs(list, todayStr = getSrsTodayStr()) {
  return list.slice().sort((a, b) => {
    const fa = (Number(a.failCnt) || 0) >= 2 ? 1 : 0;
    const fb = (Number(b.failCnt) || 0) >= 2 ? 1 : 0;
    if (fa !== fb) return fb - fa;
    const da = isWrongEntryDue(a, todayStr) ? 1 : 0;
    const db = isWrongEntryDue(b, todayStr) ? 1 : 0;
    if (da !== db) return db - da;
    const la = Number(a.srsLv) || 1;
    const lb = Number(b.srsLv) || 1;
    if (la !== lb) return la - lb;
    return String(a.nextDue || "").localeCompare(String(b.nextDue || ""));
  });
}

function getDueWrongEntries(subjFilter = "全科") {
  const wb = Array.isArray(state.wrongBank) ? state.wrongBank : [];
  const today = getSrsTodayStr();
  const filtered = wb.filter(w => {
    if (!w || !w.q) return false;
    normalizeWrongEntrySrs(w);
    if (subjFilter && subjFilter !== "全科" && w.subject !== subjFilter) return false;
    return isWrongEntryDue(w, today);
  });
  return sortWrongEntriesForSrs(filtered, today);
}

function addOrUpdateWrongBankEntry(qObj, fallbackSubj = "") {
  if (!qObj || !qObj.q || !Array.isArray(qObj.opts) || qObj.opts.length < 2) return false;
  if (!Array.isArray(state.wrongBank)) state.wrongBank = [];
  const today = getSrsTodayStr();
  const stem = String(qObj.q).trim();
  const existing = state.wrongBank.find(w => w && String(w.q || "").trim() === stem);
  if (existing) {
    normalizeWrongEntrySrs(existing);
    existing.srsLv = 1;
    existing.nextDue = today;
    existing.failCnt = (Number(existing.failCnt) || 0) + 1;
    if (!existing.subject && (qObj.subject || fallbackSubj)) existing.subject = qObj.subject || fallbackSubj;
    if (!existing.ttsWord && qObj.ttsWord) existing.ttsWord = String(qObj.ttsWord);
    if (qObj.listenOnly) existing.listenOnly = true;
    return true;
  }
  const cleanItem = {
    q: stem,
    opts: qObj.opts.slice(),
    ans: Number(qObj.ans) || 0,
    exp: qObj.exp || qObj.explain || "",
    hint: qObj.hint || "",
    subject: qObj.subject || fallbackSubj || "綜合",
    tag: qObj.tag || "",
    stageName: qObj.stageName || "",
    ttsWord: qObj.ttsWord ? String(qObj.ttsWord) : "",
    listenOnly: !!qObj.listenOnly,
    srsLv: 1,
    nextDue: today,
    failCnt: 1
  };
  state.wrongBank.unshift(cleanItem);
  if (state.wrongBank.length > 60) state.wrongBank = state.wrongBank.slice(0, 60);
  return true;
}

function recordWrongSrsResult(entry, isCorrect) {
  if (!entry || !Array.isArray(state.wrongBank)) return { action: "noop", label: "" };
  normalizeWrongEntrySrs(entry);
  const today = getSrsTodayStr();
  const idx = state.wrongBank.indexOf(entry);
  if (isCorrect) {
    const curLv = Number(entry.srsLv) || 1;
    if (typeof syncDailyProgress === "function") syncDailyProgress(true, false, false, { isPurify: true });
    if (curLv >= 4) {
      if (idx >= 0) state.wrongBank.splice(idx, 1);
      state.purifyTotalCount = (state.purifyTotalCount || 0) + 1;
      return { action: "graduated", label: "🎓 7 天記憶挑戰完成！順利畢業移出清單！" };
    }
    const waitDays = SRS_STANDARD_INTERVALS[curLv] || 1;
    entry.srsLv = curLv + 1;
    entry.nextDue = addDaysToYmd(today, waitDays);
    entry.lastSeen = today;
    return { action: "upgraded", nextLv: entry.srsLv, waitDays, label: `⬆️ 升級 ${entry.srsLv} 級！小鬧鐘會在 ${waitDays} 天後提醒複習` };
  } else {
    entry.srsLv = 1;
    entry.nextDue = addDaysToYmd(today, 1);
    entry.failCnt = (Number(entry.failCnt) || 0) + 1;
    entry.lastSeen = today;
    return { action: "reset", failCnt: entry.failCnt, label: "💪 沒關係！已設為明天再複習一次" };
  }
}

function _getSrsLvBadge(entry, todayStr) {
  normalizeWrongEntrySrs(entry);
  const lv = Number(entry.srsLv) || 1;
  const lvMap = {
    1: { text: "🌱 1 級 初次見面", cls: "bg-amber-100 text-amber-900 border-amber-300" },
    2: { text: "🌿 2 級 記1天", cls: "bg-emerald-100 text-emerald-900 border-emerald-300" },
    3: { text: "🌳 3 級 記3天", cls: "bg-sky-100 text-sky-900 border-sky-300" },
    4: { text: "👑 4 級 7天挑戰", cls: "bg-violet-100 text-violet-900 border-violet-300" }
  };
  const info = lvMap[lv] || lvMap[1];
  const due = isWrongEntryDue(entry, todayStr);
  let dueText = "⏰ 今日到期";
  let dueCls = "bg-[#FDE2E6] text-[#8E2D3D]";
  if (!due && entry.nextDue) {
    const diff = Math.max(1, diffDaysYmd(todayStr, entry.nextDue));
    dueText = `📅 ${diff} 天後`;
    dueCls = "bg-stone-100 text-stone-600 border border-stone-200";
  }
  return { lvText: info.text, lvCls: info.cls, dueText, dueCls, due };
}

let _memoryAlarmFilter = "全科";
let _memoryAlarmNotice = "";


// v6.50.44: 記憶小鬧鐘「易錯避雷小抄」（純本機 localStorage 快取 + 每日上限 5 次 + 零暴雷小夥伴分工）
const MA_COACH_CACHE_KEY = "sanrio_rpg_ma_coach_cache_v2";
const MA_COACH_DAILY_KEY = "sanrio_rpg_ma_coach_daily_v1";
const MA_COACH_DAILY_CAP = 5;
let _maCoachReqSeq = 0;

function _maGetCoachDailyCap() {
  return (typeof getCloudAiQuotaCap === "function") ? getCloudAiQuotaCap(MA_COACH_DAILY_CAP) : MA_COACH_DAILY_CAP;
}

function _maCanUseAiCoach() {
  const enabled = !(typeof state === "object" && state && state.aiIdiomHelperEnabled === false);
  const hasCloud = (typeof isCloudAiAllowed === "function")
    ? !!isCloudAiAllowed()
    : !!(typeof cloudSession === "object" && cloudSession && cloudSession.apiUrl && cloudSession.familyKey && cloudSession.aiAllowed !== false);
  return enabled && hasCloud;
}

function _maGetCoachDailyUsed() {
  const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  try {
    const obj = JSON.parse(localStorage.getItem(MA_COACH_DAILY_KEY) || "null");
    if (obj && obj.date === today) return Math.max(0, Number(obj.count) || 0);
  } catch (_) {}
  return 0;
}

function _maMarkCoachDailyUsed() {
  const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  const next = _maGetCoachDailyUsed() + 1;
  try {
    localStorage.setItem(MA_COACH_DAILY_KEY, JSON.stringify({ date: today, count: next }));
  } catch (_) {}
  return next;
}

function _maPickCoachSample(sortedList) {
  const hot = (sortedList || []).filter(w => (Number(w.failCnt) || 0) >= 2);
  const rest = (sortedList || []).filter(w => (Number(w.failCnt) || 0) < 2);
  return hot.concat(rest).slice(0, 8);
}

function _maBuildCoachFingerprint(curSubj, sampleList) {
  const grade = (typeof CLOUD_GRADE === "string" && CLOUD_GRADE) ? CLOUD_GRADE : "G4";
  const cinFlag = (typeof state === "object" && state && state.cinnamonUnlocked) ? "1" : "0";
  const core = (sampleList || []).map(w => `${w.subject || ""}:${String(w.q || "").trim().slice(0, 48)}`).join("|");
  let h = 2166136261;
  const full = `${grade}|${curSubj}|${cinFlag}|${core}`;
  for (let i = 0; i < full.length; i++) {
    h ^= full.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `${grade}_${curSubj}_${cinFlag}_${(h >>> 0).toString(36)}`;
}

function _maLoadCoachCache(fp) {
  try {
    const map = JSON.parse(localStorage.getItem(MA_COACH_CACHE_KEY) || "{}");
    if (map && map[fp] && Array.isArray(map[fp].tips) && map[fp].tips.length) {
      return map[fp].tips;
    }
  } catch (_) {}
  return null;
}

function _maSaveCoachCache(fp, tips) {
  try {
    const map = JSON.parse(localStorage.getItem(MA_COACH_CACHE_KEY) || "{}");
    map[fp] = { tips, ts: Date.now() };
    const keys = Object.keys(map);
    if (keys.length > 6) {
      keys.sort((a, b) => ((map[a] && map[a].ts) || 0) - ((map[b] && map[b].ts) || 0));
      while (keys.length > 6) delete map[keys.shift()];
    }
    localStorage.setItem(MA_COACH_CACHE_KEY, JSON.stringify(map));
  } catch (_) {}
}

function _maGetCoachBuddyMeta(subj, tipText = "", explicitBuddyId = "") {
  if (typeof resolveAiBuddyMeta_ === "function") {
    return resolveAiBuddyMeta_(subj, tipText, explicitBuddyId);
  }
  const cinOk = !!(typeof state === "object" && state && state.cinnamonUnlocked);
  const txt = String(tipText || "");
  let bId = explicitBuddyId || "";
  if (/帕恰狗/.test(txt) && !/布丁狗|大耳狗/.test(txt)) bId = "pochacco";
  else if (cinOk && /大耳狗/.test(txt) && !/布丁狗|帕恰狗/.test(txt)) bId = "cinnamon";
  else if (/布丁狗/.test(txt) && !/帕恰狗|大耳狗/.test(txt)) bId = "purin";
  if (!bId) bId = (subj === "數學" || subj === "自然") ? "pochacco" : ((subj === "英文" && cinOk) ? "cinnamon" : "purin");
  if (bId === "pochacco") {
    return {
      id: "pochacco", name: "帕恰狗",
      avatar: (typeof ASSETS !== "undefined" && ASSETS.avatarPochacco) || "./assets/avatar_pochacco.webp",
      cardCls: "bg-[#F1FAFE] border-[#A8D6EE]",
      badgeCls: "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]",
      titleCls: "text-[#17486B]"
    };
  }
  if (bId === "cinnamon" && cinOk) {
    return {
      id: "cinnamon", name: "大耳狗",
      avatar: (typeof ASSETS !== "undefined" && ASSETS.avatarCinnamon) || "./assets/avatar_cinnamon.webp",
      cardCls: "bg-[#F6F1FE] border-[#CAB6ED]",
      badgeCls: "bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2]",
      titleCls: "text-[#4A2E7A]"
    };
  }
  return {
    id: "purin", name: "布丁狗",
    avatar: (typeof ASSETS !== "undefined" && ASSETS.avatarPurin) || "./assets/avatar_purin.webp",
    cardCls: "bg-[#FFFBF0] border-[#EBD09B]",
    badgeCls: "bg-[#FFF0C8] text-[#7A4A0A] border-[#E5B05A]",
    titleCls: "text-[#6E4008]"
  };
}

function _maRenderCoachSlotHtml(curSubj, sortedList, viewState) {
  const wc = (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe : (x => x);
  if (!sortedList || sortedList.length < 3) return "";
  const sample = _maPickCoachSample(sortedList);
  const fp = _maBuildCoachFingerprint(curSubj, sample);
  const cachedTips = _maLoadCoachCache(fp);
  const st = viewState || (cachedTips ? { status: "ok", tips: cachedTips, fromCache: true } : { status: "idle" });
  const canAi = _maCanUseAiCoach();
  const maCap = _maGetCoachDailyCap();
  const rem = Math.max(0, maCap - _maGetCoachDailyUsed());

  if (st.status === "loading") {
    return wc(`
      <div class="p-3 rounded-2xl bg-[#F8F5FF] border-2 border-[#D0C2F0] text-center space-y-1">
        <div class="text-xs font-black text-[#4A2E7A] animate-pulse">🧠 小夥伴正在翻看這 ${sample.length} 題，幫你整理避雷小抄…</div>
      </div>`);
  }

  if (st.status === "ok" && Array.isArray(st.tips) && st.tips.length) {
    const cardsHtml = st.tips.map((t, ti) => {
      const bm = _maGetCoachBuddyMeta(t.subject, t.tip || "", t.buddyId || "");
      const speakPayload = `${bm.name}提醒你，${t.title}。${t.tip}`;
      const compareHtml = (t.wrongEx && t.rightEx) ? `
        <div class="flex flex-wrap items-center gap-1 pt-1 text-[11px] font-black leading-snug">
          <span class="px-2 py-0.5 rounded-lg bg-[#FFF0F4] border border-[#F2C2D0] text-[#9B2246]">✕ ${_v69Esc(t.wrongEx)}</span>
          <span class="text-stone-400">➜</span>
          <span class="px-2 py-0.5 rounded-lg bg-[#EBF9F1] border border-[#A8DEC4] text-[#17593F]">✓ ${_v69Esc(t.rightEx)}</span>
        </div>` : "";
      return `
        <div class="p-2.5 rounded-2xl border-2 ${bm.cardCls} space-y-1.5 shadow-2xs">
          <div class="flex items-center justify-between gap-1.5">
            <div class="flex items-center gap-1.5 min-w-0">
              <img src="${bm.avatar}" alt="${bm.name}" decoding="sync" class="w-7 h-7 rounded-full bg-white border border-white shadow-2xs object-cover shrink-0" />
              <span class="px-1.5 py-0.5 rounded-full border text-[10px] font-black shrink-0 ${bm.badgeCls}">${_v69Esc(t.subject)}・${bm.name}</span>
              <span class="text-xs font-black ${bm.titleCls} truncate">${_v69Esc(t.title)}</span>
            </div>
            <button type="button" data-ma-coach-say="${_v69Esc(speakPayload)}" class="btn-ma-coach-say sanrio-btn shrink-0 px-2 py-0.5 rounded-full bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-black whitespace-nowrap">🔊 唸</button>
          </div>
          <div class="text-xs font-bold text-stone-700 leading-relaxed">${_v69Esc(t.tip)}</div>
          ${compareHtml}
        </div>`;
    }).join("");

    return wc(`
      <div class="p-2.5 rounded-2xl bg-[#FAF6FF] border-2 border-[#D4C3F0] space-y-2 shadow-2xs">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="text-xs font-black text-[#4A2E7A]">✨ 小夥伴的易錯避雷小抄（共 ${st.tips.length} 條）</span>
          ${canAi ? `<button id="btn-ma-coach-refresh" type="button" class="sanrio-btn px-2 py-0.5 rounded-full bg-white hover:bg-[#F1E8FD] border border-[#CBB6EC] text-[#5B3A8C] text-[10.5px] font-black whitespace-nowrap">🔄 重新整理${rem > 0 ? ` (${rem}/${maCap})` : ""}</button>` : ""}
        </div>
        <div class="space-y-2">${cardsHtml}</div>
      </div>`);
  }

  if (st.status === "error" || st.status === "limit" || st.status === "offline") {
    const msg = st.msg || (st.status === "limit"
      ? `今日避雷小抄整理次數（${maCap} 次）已用完，明天再請小夥伴幫忙喔！`
      : (st.status === "offline" ? "目前沒有網路連線，連上網路後小夥伴就能幫你整理避雷小抄喔！" : "小夥伴剛剛分心了一下，稍後再點一次重試喔！"));
    return wc(`
      <div class="p-2.5 rounded-2xl bg-[#FFFBF0] border border-[#ECD094] flex items-center justify-between gap-2">
        <span class="text-[11px] font-bold text-[#7A4A0A] leading-snug">💡 ${_v69Esc(msg)}</span>
        ${canAi && st.status === "error" ? `<button id="btn-ma-coach-run" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#E5B05A] text-[#7A4A0A] text-[11px] font-black whitespace-nowrap">再試一次</button>` : ""}
      </div>`);
  }

  if (!canAi) return "";

  return wc(`
    <button id="btn-ma-coach-run" type="button" class="sanrio-btn w-full py-2 px-3 rounded-2xl bg-gradient-to-r from-[#F6F0FF] via-[#FFF6FA] to-[#FFFBF0] hover:from-[#EDE2FD] hover:to-[#FFF2D9] border-2 border-[#D4C3F0] flex items-center justify-between gap-2 shadow-2xs">
      <span class="text-xs font-black text-[#4A2E7A] text-left">✨ 請小夥伴整理我的「易錯避雷小抄」（分析前 ${sample.length} 題）</span>
      <span class="px-2 py-0.5 rounded-full bg-white border border-[#D4C3F0] text-[10.5px] font-black text-[#5B3A8C] shrink-0 whitespace-nowrap">今日剩 ${rem}/${maCap}</span>
    </button>`);
}

function _maBindAndRenderCoachSlot(curSubj, sortedList, viewState) {
  const slot = document.getElementById("ma-ai-coach-slot");
  if (!slot) return;
  slot.innerHTML = _maRenderCoachSlotHtml(curSubj, sortedList, viewState);

  const runCoachFetch = (forceFresh) => {
    const sample = _maPickCoachSample(sortedList);
    if (!sample.length) return;
    const fp = _maBuildCoachFingerprint(curSubj, sample);
    if (!forceFresh) {
      const cached = _maLoadCoachCache(fp);
      if (cached) {
        _maBindAndRenderCoachSlot(curSubj, sortedList, { status: "ok", tips: cached, fromCache: true });
        return;
      }
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      _maBindAndRenderCoachSlot(curSubj, sortedList, { status: "offline" });
      return;
    }
    if (_maGetCoachDailyUsed() >= _maGetCoachDailyCap()) {
      _maBindAndRenderCoachSlot(curSubj, sortedList, { status: "limit" });
      return;
    }
    const myReq = ++_maCoachReqSeq;
    _maBindAndRenderCoachSlot(curSubj, sortedList, { status: "loading" });

    const payloadItems = sample.map(w => {
      const optList = Array.isArray(w.opts) ? w.opts : [];
      const ansTxt = optList[Number(w.ans) || 0] || "";
      return {
        subject: w.subject || "綜合",
        tag: w.tag || "",
        q: _v69HeroText(w.q || "").slice(0, 90),
        ans: String(ansTxt).slice(0, 40),
        exp: _v69HeroText(w.exp || "").slice(0, 70),
        failCnt: Math.max(1, Number(w.failCnt) || 1)
      };
    });

    fetch(cloudSession.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "wrongBankCoach",
        familyKey: cloudSession.familyKey || "",
        grade: (typeof CLOUD_GRADE === "string" && CLOUD_GRADE) ? CLOUD_GRADE : "G4",
        subjectFilter: curSubj,
        cinnamonUnlocked: !!(typeof state === "object" && state && state.cinnamonUnlocked),
        items: payloadItems
      })
    })
      .then(r => (r && r.ok) ? r.json() : null)
      .then(data => {
        if (_maCoachReqSeq !== myReq || !document.getElementById("ma-ai-coach-slot")) return;
        if (!data || !data.ok || !Array.isArray(data.tips) || !data.tips.length) {
          _maBindAndRenderCoachSlot(curSubj, sortedList, { status: "error", msg: (data && data.error) || "" });
          return;
        }
        _maMarkCoachDailyUsed();
        _maSaveCoachCache(fp, data.tips);
        _maBindAndRenderCoachSlot(curSubj, sortedList, { status: "ok", tips: data.tips, fromCache: false });
      })
      .catch(() => {
        if (_maCoachReqSeq !== myReq || !document.getElementById("ma-ai-coach-slot")) return;
        _maBindAndRenderCoachSlot(curSubj, sortedList, { status: "error" });
      });
  };

  const btnRun = document.getElementById("btn-ma-coach-run");
  if (btnRun) btnRun.addEventListener("click", () => { SFX.click(); runCoachFetch(false); });
  const btnRef = document.getElementById("btn-ma-coach-refresh");
  if (btnRef) btnRef.addEventListener("click", () => { SFX.click(); runCoachFetch(true); });
  slot.querySelectorAll(".btn-ma-coach-say").forEach(b => {
    b.addEventListener("click", () => {
      const txt = b.getAttribute("data-ma-coach-say") || "";
      if (txt && typeof speakText === "function") speakText(txt, "zh-TW", 0.94);
    });
  });
}

function openMemoryAlarmModal(subjFilter = null) {
  if (subjFilter !== null) _memoryAlarmFilter = subjFilter;
  const curSubj = SRS_SUBJECTS.includes(_memoryAlarmFilter) ? _memoryAlarmFilter : "全科";
  const today = getSrsTodayStr();
  const allWb = Array.isArray(state.wrongBank) ? state.wrongBank.filter(w => w && w.q) : [];
  allWb.forEach(normalizeWrongEntrySrs);

  const filtered = curSubj === "全科" ? allWb : allWb.filter(w => w.subject === curSubj);
  const sorted = sortWrongEntriesForSrs(filtered, today);
  const dueList = sorted.filter(w => isWrongEntryDue(w, today));
  const hotCnt = filtered.filter(w => (Number(w.failCnt) || 0) >= 2).length;
  const allDueCnt = allWb.filter(w => isWrongEntryDue(w, today)).length;
  const dailyBonusDone = !!(state.daily && state.daily.memoryAlarmRewardDate === today);

  const subjTabsHtml = SRS_SUBJECTS.map(s => {
    const cnt = s === "全科" ? allWb.length : allWb.filter(w => w.subject === s).length;
    const active = s === curSubj;
    return `<button type="button" data-ma-subj="${s}" class="ma-subj-tab sanrio-btn px-2.5 py-1 rounded-full border-2 text-[11px] font-black whitespace-nowrap ${active ? "bg-[#ECE1FA] border-[#B694E3] text-[#4E2A7A] shadow-2xs" : "bg-white border-purple-200 text-purple-800 hover:bg-purple-50"}">${s}${cnt > 0 ? ` (${cnt})` : ""}</button>`;
  }).join("");

  const listHtml = sorted.length === 0
    ? `<div class="p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-200 text-center space-y-1.5">
         <img src="${ASSETS.badgePerfect}" alt="記憶小鬧鐘清空" decoding="sync" class="w-16 h-16 mx-auto object-contain drop-shadow-sm" />
         <div class="text-sm font-black text-emerald-900">${curSubj === "全科" ? "記憶小鬧鐘目前空空的，超厲害！" : `「${curSubj}」目前沒有待重溫的題目喔！`}</div>
         <div class="text-xs font-bold text-emerald-700">之後在闖關或星光自選挑戰遇到不熟的題目，都會自動收進來陪你慢慢練熟！</div>
       </div>`
    : sorted.map((w, idx) => {
        const realIdx = state.wrongBank.indexOf(w);
        const b = _getSrsLvBadge(w, today);
        const isHot = (Number(w.failCnt) || 0) >= 2;
        const stem = _v69HeroText(w.q);
        return `
          <div class="p-2.5 rounded-2xl bg-white border-2 ${b.due ? "border-rose-200" : "border-purple-100"} space-y-1.5 shadow-sm">
            <div class="flex items-center justify-between gap-1.5 flex-wrap">
              <div class="flex items-center gap-1 flex-wrap">
                <span class="px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 text-[10px] font-black">${_v69Esc(w.subject || "綜合")}</span>
                <span class="px-2 py-0.5 rounded-full border text-[10px] font-black ${b.lvCls}">${b.lvText}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${b.dueCls}">${b.dueText}</span>
                ${isHot ? `<span class="px-2 py-0.5 rounded-full bg-[#FFE4D1] text-[#853C12] text-[10px] font-black border border-[#EAAC82]">🔥 重點 ×${w.failCnt}</span>` : ""}
              </div>
              <button type="button" data-ma-rm="${realIdx}" data-ma-armed="0" class="ma-self-remove-btn sanrio-btn px-2 py-0.5 rounded-full bg-stone-100 hover:bg-emerald-100 border border-stone-300 text-stone-700 text-[10px] font-black whitespace-nowrap">✓ 我會了</button>
            </div>
            <div class="text-xs font-bold text-stone-800 leading-snug line-clamp-2">${_v69Esc(stem)}</div>
          </div>`;
      }).join("");

  const noticeHtml = _memoryAlarmNotice
    ? `<div id="ma-notice-bar" class="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-[11px] font-black text-amber-900 text-center">${_v69Esc(_memoryAlarmNotice)}</div>`
    : "";
  _memoryAlarmNotice = "";

  showModal("⏰ 記憶小鬧鐘・溫故知新", (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="space-y-3">
      <div class="p-3 rounded-2xl bg-gradient-to-r from-purple-50 via-pink-50 to-amber-50 border-2 border-purple-200 space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="text-xs sm:text-sm font-black text-purple-950">🧠 黃金遺忘曲線排程（1天 → 3天 → 7天 → 🎓畢業）</div>
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black border ${dailyBonusDone ? "bg-[#E6F7EE] border-[#A7DEC0] text-[#1D5E3F]" : "bg-[#FFF3CC] border-[#E5C17B] text-[#7A4B0E]"}">${dailyBonusDone ? "✓ 今日首輪獎勵已領" : "🎁 每日首輪 +20⭐/+25 經驗"}</span>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="p-1.5 rounded-xl bg-white border border-rose-200">
            <div class="text-[10px] font-bold text-stone-500">今日到期</div>
            <div class="text-sm font-black ${allDueCnt > 0 ? "text-rose-600" : "text-emerald-600"}">${allDueCnt} 題</div>
          </div>
          <div class="p-1.5 rounded-xl bg-white border border-purple-200">
            <div class="text-[10px] font-bold text-stone-500">重溫總數</div>
            <div class="text-sm font-black text-purple-800">${allWb.length} / 60</div>
          </div>
          <div class="p-1.5 rounded-xl bg-white border border-orange-200">
            <div class="text-[10px] font-bold text-stone-500">🔥 重點標記</div>
            <div class="text-sm font-black text-orange-600">${hotCnt} 題</div>
          </div>
        </div>
      </div>

      ${noticeHtml}

      <div class="flex items-center gap-1.5 overflow-x-auto pb-1">${subjTabsHtml}</div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button id="btn-ma-start-due" type="button" ${dueList.length === 0 ? "disabled" : ""} class="sanrio-btn py-2.5 px-3 rounded-2xl border-2 ${dueList.length > 0 ? "border-[#E398B4] bg-gradient-to-r from-[#FCE0EC] to-[#FDE8DB] hover:from-[#F9D0E2] text-[#7D2B4C] shadow-xs" : "border-stone-200 bg-stone-100 text-stone-400 cursor-not-allowed"} font-black text-xs sm:text-sm">
          ⏰ 今日暖身練習（${Math.min(8, dueList.length)}/${dueList.length} 題）
        </button>
        <button id="btn-ma-start-all" type="button" ${sorted.length === 0 ? "disabled" : ""} class="sanrio-btn py-2.5 px-3 rounded-2xl border-2 ${sorted.length > 0 ? "border-[#C2A4E8] bg-gradient-to-r from-[#EFE5FC] to-[#E5EBFC] hover:from-[#E4D5FA] text-[#4A2B7A] shadow-xs" : "border-stone-200 bg-stone-100 text-stone-400 cursor-not-allowed"} font-black text-xs sm:text-sm">
          ⚡ 一次全部暖身（${Math.min(12, sorted.length)}/${sorted.length} 題）
        </button>
      </div>

      <div id="ma-ai-coach-slot"></div>

      <div class="flex items-center justify-between gap-2 text-[11px] font-bold text-stone-500 px-1">
        <span>點「✓ 我會了」兩下可自主移出（不計星星）</span>
        ${allWb.length > 0 ? `<button id="btn-ma-classic-battle" type="button" class="text-purple-700 underline font-black whitespace-nowrap">⚔️ 重溫戰鬥道場</button>` : ""}
      </div>

      <div class="space-y-2 max-h-[36dvh] overflow-y-auto pr-0.5">${listHtml}</div>
    </div>
  `), false, { backToSpecial: true, focusBackdrop: true });

  _maCoachReqSeq += 1;
  _maBindAndRenderCoachSlot(curSubj, sorted);

  document.querySelectorAll(".ma-subj-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      openMemoryAlarmModal(btn.getAttribute("data-ma-subj") || "全科");
    });
  });

  const btnDue = document.getElementById("btn-ma-start-due");
  if (btnDue && dueList.length > 0) {
    btnDue.addEventListener("click", () => {
      SFX.click();
      startMemoryAlarmQuiz(dueList.slice(0, 8), "⏰ 今日暖身練習");
    });
  }

  const btnAll = document.getElementById("btn-ma-start-all");
  if (btnAll && sorted.length > 0) {
    btnAll.addEventListener("click", () => {
      SFX.click();
      startMemoryAlarmQuiz(sorted.slice(0, 12), "⚡ 一次全部暖身");
    });
  }

  const btnClassic = document.getElementById("btn-ma-classic-battle");
  if (btnClassic) {
    btnClassic.addEventListener("click", () => {
      SFX.click();
      closeModal(true);
      startPurifyMode();
    });
  }

  document.querySelectorAll(".ma-self-remove-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-ma-rm"));
      const armed = btn.getAttribute("data-ma-armed") === "1";
      if (!armed) {
        SFX.click();
        btn.setAttribute("data-ma-armed", "1");
        btn.textContent = "確定移除？";
        btn.className = "ma-self-remove-btn sanrio-btn px-2.5 py-0.5 rounded-full bg-[#FDE2E6] border border-[#EA9AA8] text-[#8E2D3D] text-[10px] font-black whitespace-nowrap";
        setTimeout(() => {
          if (btn && document.body.contains(btn) && btn.getAttribute("data-ma-armed") === "1") {
            btn.setAttribute("data-ma-armed", "0");
            btn.textContent = "✓ 我會了";
            btn.className = "ma-self-remove-btn sanrio-btn px-2 py-0.5 rounded-full bg-stone-100 hover:bg-emerald-100 border border-stone-300 text-stone-700 text-[10px] font-black whitespace-nowrap";
          }
        }, 4000);
        return;
      }
      if (Array.isArray(state.wrongBank) && idx >= 0 && idx < state.wrongBank.length) {
        SFX.click();
        state.wrongBank.splice(idx, 1);
        saveState();
        _memoryAlarmNotice = "✓ 已自主移出重溫題庫（自主移除不計星星，太誠實了！）";
        openMemoryAlarmModal(curSubj);
      }
    });
  });
}


function resolveWrongTtsWord(item) {
  if (!item) return "";
  if (item.ttsWord && String(item.ttsWord).trim()) return String(item.ttsWord).trim();
  const stem = String(item.q || "").trim();
  // 1) Try matching original question in STAGES to recover ttsWord
  if (typeof STAGES !== "undefined" && Array.isArray(STAGES)) {
    for (const st of STAGES) {
      if (!st || !Array.isArray(st.questions)) continue;
      const hit = st.questions.find(q => q && String(q.q || "").trim() === stem && q.ttsWord);
      if (hit && String(hit.ttsWord).trim()) {
        item.ttsWord = String(hit.ttsWord).trim();
        return item.ttsWord;
      }
    }
  }
  // 2) Detect listening question stem & reconstruct from fill-in-the-blank (e.g. 「__orts」 + "sh" => "shorts")
  const isListenCue = !!item.listenOnly || /🔊|聽英文|點喇叭|聽聽看|慢速聽|聽發音/.test(stem);
  if (isListenCue) {
    const ansOpt = (Array.isArray(item.opts) && item.opts[Number(item.ans)] != null) ? String(item.opts[Number(item.ans)]).trim() : "";
    const blankM = stem.match(/[「"']([A-Za-z_\-\s]*_{2,}[A-Za-z_\-\s]*)[」"']/);
    if (blankM && ansOpt && /^[A-Za-z\s'\-]+$/.test(ansOpt)) {
      const rebuilt = blankM[1].replace(/_{2,}/, ansOpt).trim();
      if (rebuilt && /^[A-Za-z][A-Za-z\s'\-]{0,30}$/.test(rebuilt)) return rebuilt;
    }
    const pureAns = ansOpt.replace(/\s*[（(].*$/, "").trim();
    if (pureAns && /^[A-Za-z][A-Za-z\s'?!.,\-]{1,40}$/.test(pureAns)) return pureAns;
  }
  return "";
}

function buildListeningAudioBarHtml(ttsWord, idPrefix) {
  if (!ttsWord) return "";
  return `
    <div class="flex items-center gap-2 flex-wrap pt-1">
      <button id="${idPrefix}-en-play" type="button" class="sanrio-btn flex-1 min-w-[120px] py-2 px-3 rounded-xl bg-gradient-to-r from-[#D7EFFA] to-[#EAE0FA] hover:from-[#D7EFFA] hover:to-[#EAE0FA] text-[#1A5478] text-xs sm:text-sm font-black shadow-sm border border-[#7DBBE0]">🔊 聽英文發音</button>
      <button id="${idPrefix}-en-slow" type="button" class="sanrio-btn py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs sm:text-sm font-black">🐢 慢速聽</button>
    </div>`;
}

function bindListeningAudioBar(ttsWord, idPrefix) {
  if (!ttsWord) return;
  const pBtn = document.getElementById(`${idPrefix}-en-play`);
  const sBtn = document.getElementById(`${idPrefix}-en-slow`);
  if (pBtn) pBtn.addEventListener("click", () => { if (typeof speakText === "function") speakText(ttsWord, "en-US", 0.92); });
  if (sBtn) sBtn.addEventListener("click", () => { if (typeof speakText === "function") speakText(ttsWord, "en-US", 0.48); });
}

function startMemoryAlarmQuiz(entries, modeLabel = "⏰ 記憶小鬧鐘") {
  if (!Array.isArray(entries) || entries.length === 0) {
    openMemoryAlarmModal();
    return;
  }
  const qState = {
    list: entries.slice(),
    idx: 0,
    correct: 0,
    graduated: 0,
    upgraded: 0,
    resetCnt: 0,
    modeLabel,
    finished: false
  };

  const renderQ = () => {
    if (qState.idx >= qState.list.length) {
      finishQuiz();
      return;
    }
    const item = qState.list[qState.idx];
    normalizeWrongEntrySrs(item);
    const stem = _v69HeroText(item.q);
    const pct = Math.round(((qState.idx) / qState.list.length) * 100);
    const isHot = (Number(item.failCnt) || 0) >= 2;
    const b = _getSrsLvBadge(item, getSrsTodayStr());
    const ttsWord = resolveWrongTtsWord(item);

    showModal(`${modeLabel}（${qState.idx + 1}/${qState.list.length}）`, `
      <div class="space-y-3">
        <div class="w-full h-2 rounded-full bg-purple-100 overflow-hidden">
          <div class="h-full bg-gradient-to-r from-[#EAE0FA] to-[#F5C5D9] transition-all" style="width:${pct}%"></div>
        </div>
        <div class="p-3.5 rounded-2xl bg-gradient-to-br from-purple-50 via-white to-pink-50 border-2 border-purple-200 space-y-2">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="px-2 py-0.5 rounded-full bg-[#EAE0FA] text-[#4C2A78] text-[10px] font-black border border-[#B99BE2]">${_v69Esc(item.subject || "綜合")}</span>
              <span class="px-2 py-0.5 rounded-full border text-[10px] font-black inline-flex items-center gap-0.5 ${b.lvCls}">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(b.lvText, "w-3.5 h-3.5 inline-block object-contain shrink-0") : b.lvText}</span>
              ${isHot ? `<span class="px-2 py-0.5 rounded-full bg-[#FFE4D1] text-[#853C12] text-[10px] font-black border border-[#EAAC82] inline-flex items-center gap-0.5">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("🔥 易錯", "w-3.5 h-3.5 inline-block object-contain shrink-0") : "🔥 易錯"}</span>` : ""}
            </div>
            <button id="ma-q-speak" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-black inline-flex items-center gap-1">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("🔊 唸題", "w-3.5 h-3.5 inline-block object-contain shrink-0") : "🔊 唸題"}</button>
          </div>
          <div class="text-lg sm:text-xl font-black text-stone-800 leading-relaxed">${_v69Esc(stem)}</div>
          ${buildListeningAudioBarHtml(ttsWord, "ma-q")}
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          ${(item.opts || []).map((o, oi) => {
            const optText = _v69HeroText(o);
            const isShortOpt = String(optText || "").trim().length <= 6;
            return `
            <button type="button" data-ma-oi="${oi}" class="ma-opt-btn sanrio-btn text-left px-3.5 py-3.5 rounded-2xl border-2 border-purple-200 bg-white hover:bg-purple-50 ${isShortOpt ? "text-lg sm:text-xl" : "text-base sm:text-lg"} font-black text-stone-800 leading-snug flex items-start gap-1.5">
              <span class="shrink-0 text-base sm:text-lg text-purple-600">${["A", "B", "C", "D"][oi] || (oi + 1)}.</span><span class="min-w-0 flex-1 break-words">${_v69Esc(optText)}</span>
            </button>`;
          }).join("")}
        </div>

        <div id="ma-q-fb" class="hidden p-3.5 rounded-2xl border-2 text-sm sm:text-base font-bold space-y-1.5"></div>
        <div class="flex items-center justify-between gap-2 pt-1">
          <button id="ma-q-exit" type="button" class="sanrio-btn px-3.5 py-2.5 rounded-xl bg-stone-100 text-stone-600 text-sm font-black">← 返回鬧鐘清單</button>
          <button id="ma-q-next" type="button" class="hidden sanrio-btn flex-1 py-3 rounded-xl bg-gradient-to-r from-[#EAE0FA] to-[#FAD9E6] hover:from-[#DFD1F8] hover:to-[#F5C6D8] border-2 border-[#C8A8E4] text-[#532B78] text-base font-black shadow-xs">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(qState.idx + 1 >= qState.list.length ? "查看複習成果 🎉" : "下一題 ➜", "w-4 h-4 inline-block object-contain align-[-2px] ml-0.5 shrink-0") : (qState.idx + 1 >= qState.list.length ? "查看複習成果 🎉" : "下一題 ➜")}</button>
        </div>
      </div>
    `, false, { lockClose: true, gameMode: true });

    const spk = document.getElementById("ma-q-speak");
    if (spk) spk.addEventListener("click", () => speakText(stem));
    bindListeningAudioBar(ttsWord, "ma-q");
    const exitBtn = document.getElementById("ma-q-exit");
    if (exitBtn) exitBtn.addEventListener("click", () => {
        if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio(); SFX.click(); openMemoryAlarmModal(); });

    let answered = false;
    document.querySelectorAll(".ma-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const oi = Number(btn.getAttribute("data-ma-oi"));
        const ok = oi === Number(item.ans);
        const res = recordWrongSrsResult(item, ok);
        if (ok) {
          qState.correct += 1;
          if (res.action === "graduated") qState.graduated += 1;
          else qState.upgraded += 1;
          SFX.attack();
        } else {
          qState.resetCnt += 1;
          SFX.wrong();
        }
        saveState();

        document.querySelectorAll(".ma-opt-btn").forEach(ob => {
          const idx2 = Number(ob.getAttribute("data-ma-oi"));
          ob.disabled = true;
          if (idx2 === Number(item.ans)) {
            ob.className = "ma-opt-btn text-left px-3.5 py-2.5 rounded-2xl border-2 border-emerald-500 bg-emerald-50 text-xs sm:text-sm font-black text-emerald-900";
          } else if (idx2 === oi && !ok) {
            ob.className = "ma-opt-btn text-left px-3.5 py-2.5 rounded-2xl border-2 border-rose-400 bg-rose-50 text-xs sm:text-sm font-black text-rose-800";
          } else {
            ob.className = "ma-opt-btn text-left px-3.5 py-2.5 rounded-2xl border-2 border-stone-200 bg-stone-50 text-xs sm:text-sm font-bold text-stone-400";
          }
        });

        const fb = document.getElementById("ma-q-fb");
        if (fb) {
          fb.classList.remove("hidden");
          fb.className = `p-3.5 rounded-2xl border-2 text-sm sm:text-base font-bold space-y-1.5 ${ok ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-rose-50 border-rose-300 text-rose-900"}`;
          const _maWc = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5 shrink-0") : s;
          const expTxt = item.exp ? `<div class="text-stone-700 leading-relaxed">${_maWc("💡 解析：")}${_v69Esc(_v69HeroText(item.exp))}</div>` : "";
          fb.innerHTML = `<div class="font-black">${_maWc(`${ok ? "✅ 答對了！" : "❌ 再記一次！"} ${res.label}`)}</div>${expTxt}`;
          if (!ok && typeof mountWrongAnalogyButton === "function") {
            const _maOpts = Array.isArray(item.opts) ? item.opts : [];
            mountWrongAnalogyButton(fb, {
              subject: item.subject || "綜合",
              q: _v69HeroText(item.q || ""),
              correctAns: String(_maOpts[Number(item.ans) || 0] || ""),
              wrongChosen: String(_maOpts[oi] || ""),
              origExplain: _v69HeroText(item.exp || "")
            });
          }
        }
        const nxt = document.getElementById("ma-q-next");
        if (nxt) {
          nxt.classList.remove("hidden");
          nxt.addEventListener("click", () => {
            if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
            if (typeof invalidatePendingAiAnalogy === "function") invalidatePendingAiAnalogy();
            SFX.click();
            qState.idx += 1;
            renderQ();
          });
        }
      });
    });
  };

  const finishQuiz = () => {
    if (qState.finished) return;
    qState.finished = true;
    if (typeof ensureDaily === "function") ensureDaily();
    const today = getSrsTodayStr();
    const total = qState.list.length;
    const acc = total > 0 ? Math.round((qState.correct / total) * 100) : 0;

    let gotDailyBonus = false;
    if (state.daily && state.daily.memoryAlarmRewardDate !== today && qState.correct > 0) {
      state.daily.memoryAlarmRewardDate = today;
      state.stars = (state.stars || 0) + 20;
      if (typeof grantExp === "function") grantExp(25);
      gotDailyBonus = true;
    }
    let _maGentleRes = null;
    const _maSubjs = [...new Set((qState.list || []).map(x => x && x.subject).filter(Boolean))];
    if (qState.correct > 0) {
      for (const s of _maSubjs) {
        if (!_maGentleRes && typeof claimGentleSubjectInviteBonus === "function") {
          _maGentleRes = claimGentleSubjectInviteBonus(s);
        }
        if (typeof recordRecentSubjectPlay === "function") recordRecentSubjectPlay(s, 1);
      }
    }
    if (typeof recordSpecialPlayProgress === "function") {
      recordSpecialPlayProgress("memory_alarm", qState.correct);
    }
    saveState();
    if (typeof renderHUD === "function") renderHUD();
    SFX.win();
    if (typeof confetti === "function" && acc >= 60) {
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.6 } });
    }

    const _alarmQuestDone = (total > 0 && typeof markCompanionQuestDone === "function") ? markCompanionQuestDone("alarm") : 0;
    showModal("🎉 記憶小鬧鐘・複習結算", `
      <div class="space-y-3.5 text-center">
        ${_alarmQuestDone > 0 ? `<div class="p-2.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-amber-50 border-2 border-emerald-300 text-xs font-black text-emerald-900">📝 小信箱裡的小夥伴任務便條已完成！記得回小屋小信箱領取小夥伴謝禮喔！</div>` : ""}
        <img src="${acc === 100 ? ASSETS.badgePerfect : (acc >= 70 ? ASSETS.badgePass : ASSETS.badgeEncourage)}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" />
        <div class="text-base font-black text-purple-950">本輪完成 ${total} 題・答對 ${qState.correct} 題（${acc}%）</div>
        <div class="grid grid-cols-3 gap-2">
          <div class="p-2 rounded-2xl bg-emerald-50 border border-emerald-200">
            <div class="text-[10px] font-bold text-stone-500">🎓 徹底畢業</div>
            <div class="text-base font-black text-emerald-700">${qState.graduated} 題</div>
          </div>
          <div class="p-2 rounded-2xl bg-sky-50 border border-sky-200">
            <div class="text-[10px] font-bold text-stone-500">⬆️ 記憶升級</div>
            <div class="text-base font-black text-sky-700">${qState.upgraded} 題</div>
          </div>
          <div class="p-2 rounded-2xl bg-amber-50 border border-amber-200">
            <div class="text-[10px] font-bold text-stone-500">🔁 明日再練</div>
            <div class="text-base font-black text-amber-700">${qState.resetCnt} 題</div>
          </div>
        </div>
        ${gotDailyBonus
          ? `<div class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-100 to-yellow-100 border-2 border-amber-300 text-xs font-black text-amber-950">🎁 今日記憶小鬧鐘首輪獎勵：+20 ⭐・+25 經驗！</div>`
          : `<div class="p-2 rounded-xl bg-purple-50 border border-purple-200 text-xs font-bold text-purple-800">小鬧鐘已幫你排好下次複習時間，每天一點點最輕鬆！</div>`}
        ${_maGentleRes ? `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-black text-emerald-800">${_maGentleRes.text}</div>` : ""}
        <div class="grid grid-cols-2 gap-2 pt-1">
          <button id="ma-fin-alarm" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-[#EAE0FA] hover:bg-[#EAE0FA] text-[#4C2A78] text-xs sm:text-sm font-black border border-[#B99BE2]">⏰ 回記憶小鬧鐘</button>
          <button id="ma-fin-hub" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs sm:text-sm font-black">⚔️ 回特別挑戰</button>
        </div>
      </div>
    `, false, { lockClose: true });

    const b1 = document.getElementById("ma-fin-alarm");
    if (b1) b1.addEventListener("click", () => { SFX.click(); openMemoryAlarmModal(); });
    const b2 = document.getElementById("ma-fin-hub");
    if (b2) b2.addEventListener("click", () => { SFX.click(); openSpecialHubModal(); });
  };

  renderQ();
}

// ============================================================================
// 🎯 星光考前大挑戰 (Self-Selected Unit Mock Quiz)
// ============================================================================
let _starlightExamTimerId = null;
let _starlightExamSetup = {
  subj: "國語",
  selectedIds: null,
  qCount: 10
};

function stopStarlightExamTimer() {
  if (_starlightExamTimerId) {
    clearInterval(_starlightExamTimerId);
    _starlightExamTimerId = null;
  }
}

function _formatElapsedSec(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function _getExamStagesForSubject(subj) {
  const list = (Array.isArray(STAGES) ? STAGES : []).filter(s => s && s.subject === subj);
  const numbered = list.filter(s => Number(s.stageNum) >= 1 && Number(s.stageNum) <= 6);
  const target = numbered.length > 0 ? numbered : list.slice(0, 6);
  return target.slice().sort((a, b) => (Number(a.stageNum) || 99) - (Number(b.stageNum) || 99));
}

function _isExamQuestionEligible(q) {
  if (!q || !q.q || !Array.isArray(q.opts) || q.opts.length < 2) return false;
  if (q.listenOnly) return false;
  return true;
}

function buildStarlightExamPool(subj, stageIds, targetCount) {
  const idSet = new Set(stageIds || []);
  const stages = _getExamStagesForSubject(subj).filter(s => idSet.has(s.id));
  const wrongStemSet = new Set((state.wrongBank || []).map(w => String((w && w.q) || "").trim()));
  const masteryMap = state.stageMastery || {};

  const priorityWrong = [];
  const priorityUnmastered = [];
  const normalPool = [];
  const seen = new Set();

  stages.forEach((st, stIdx) => {
    const unitLabel = st.short || st.name || `第 ${st.stageNum || (stIdx + 1)} 關`;
    const isUnmastered = (Number(masteryMap[st.id]) || 0) < 3;
    const rawQs = Array.isArray(st.questions) ? st.questions : [];
    const eligible = rawQs.filter(_isExamQuestionEligible);
    const useQs = eligible.length > 0 ? eligible : rawQs.filter(q => q && q.q && Array.isArray(q.opts) && q.opts.length >= 2);

    useQs.forEach(q => {
      const stem = String(q.q || "").trim();
      if (!stem || seen.has(stem)) return;
      seen.add(stem);
      const item = {
        ...q,
        q: stem,
        subject: subj,
        stageId: st.id,
        stageName: unitLabel
      };
      if (wrongStemSet.has(stem)) priorityWrong.push(item);
      else if (isUnmastered) priorityUnmastered.push(item);
      else normalPool.push(item);
    });
  });

  const shuf = (arr) => (typeof shuffle === "function") ? shuffle(arr) : arr.slice().sort(() => Math.random() - 0.5);
  const wShuf = shuf(priorityWrong);
  const uShuf = shuf(priorityUnmastered);
  const nShuf = shuf(normalPool);

  const maxWrongQuota = Math.max(1, Math.floor(targetCount * 0.4));
  const picked = [];
  picked.push(...wShuf.slice(0, maxWrongQuota));
  for (const cand of [...uShuf, ...nShuf, ...wShuf.slice(maxWrongQuota)]) {
    if (picked.length >= targetCount) break;
    picked.push(cand);
  }
  return shuf(picked).slice(0, targetCount);
}

async function openStarlightExamModal(presetSubj = null) {
  stopStarlightExamTimer();
  const subj = (presetSubj && EXAM_SUBJECTS.includes(presetSubj)) ? presetSubj : _starlightExamSetup.subj;
  const subjChanged = subj !== _starlightExamSetup.subj;
  _starlightExamSetup.subj = subj;
  if (subjChanged) _starlightExamSetup.selectedIds = null;

  // Lazy-load modular subject bank if needed
  const needLoad = typeof ensureSubjectBankLoaded === "function" &&
    (!Array.isArray(STAGES) || !STAGES.some(s => s && s.subject === subj && Array.isArray(s.questions) && s.questions.length > 0));
  if (needLoad) {
    showModal("🎯 星光自選挑戰", `
      <div class="py-10 text-center space-y-2.5">
        <img src="${ASSETS.iconModalBook}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout animate-bounce" />
        <div class="text-sm font-black text-amber-900">正在幫你準備【${subj}】題庫，請稍等一下下...</div>
      </div>
    `, false, { backToSpecial: true });
    try {
      await ensureSubjectBankLoaded(CLOUD_GRADE, subj);
    } catch (e) {}
  }

  const stages = _getExamStagesForSubject(subj);
  if (!Array.isArray(_starlightExamSetup.selectedIds) || _starlightExamSetup.selectedIds.length === 0) {
    _starlightExamSetup.selectedIds = stages.slice(0, 3).map(s => s.id);
    if (_starlightExamSetup.selectedIds.length === 0) _starlightExamSetup.selectedIds = stages.map(s => s.id);
  } else {
    const validIds = new Set(stages.map(s => s.id));
    _starlightExamSetup.selectedIds = _starlightExamSetup.selectedIds.filter(id => validIds.has(id));
    if (_starlightExamSetup.selectedIds.length === 0) _starlightExamSetup.selectedIds = stages.map(s => s.id);
  }

  const selSet = new Set(_starlightExamSetup.selectedIds);
  const today = getSrsTodayStr();
  const dailyBonusDone = !!(state.daily && state.daily.starlightExamRewardDate === today);

  const availCount = stages.reduce((acc, st) => {
    if (!selSet.has(st.id)) return acc;
    const qs = (st.questions || []).filter(q => q && q.q && Array.isArray(q.opts) && q.opts.length >= 2);
    return acc + qs.length;
  }, 0);

  const subjBtnsHtml = EXAM_SUBJECTS.map(s => {
    const m = EXAM_SUBJ_META[s] || EXAM_SUBJ_META["國語"];
    const active = s === subj;
    return `<button type="button" data-ex-subj="${s}" class="ex-subj-btn sanrio-btn py-2 px-1.5 rounded-xl border-2 text-xs font-black ${active ? `${m.badge} ${m.border} ${m.text} ring-2 ring-pink-300/70 shadow-sm` : `bg-white ${m.border} ${m.text} hover:${m.bg} opacity-80 hover:opacity-100`}">${m.icon} ${s}</button>`;
  }).join("");

  const stageChecksHtml = stages.length === 0
    ? `<div class="p-3 rounded-xl bg-stone-50 text-xs font-bold text-stone-500 text-center">此科目目前尚無可用關卡題庫</div>`
    : stages.map((st, idx) => {
        const checked = selSet.has(st.id);
        const qCnt = (st.questions || []).filter(q => q && q.q && Array.isArray(q.opts) && q.opts.length >= 2).length;
        const label = st.short || st.name || `第 ${st.stageNum || (idx + 1)} 關`;
        return `
          <label class="flex items-center justify-between gap-2 p-2 rounded-xl border-2 cursor-pointer transition-colors ${checked ? "border-amber-400 bg-amber-50/90" : "border-stone-200 bg-white hover:bg-stone-50"}">
            <div class="flex items-center gap-2 min-w-0">
              <input type="checkbox" class="ex-stage-chk w-4 h-4 accent-amber-500 shrink-0" value="${_v69Esc(st.id)}" ${checked ? "checked" : ""} />
              <span class="text-xs font-black text-stone-800 truncate">第 ${st.stageNum || (idx + 1)} 關・${_v69Esc(label)}</span>
            </div>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-amber-200 text-amber-800 whitespace-nowrap">${qCnt} 題</span>
          </label>`;
      }).join("");

  const actualDraw = Math.min(_starlightExamSetup.qCount, availCount);

  showModal("🎯 星光自選挑戰", `
    <div class="space-y-3">
      <div class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border-2 border-amber-300 flex items-center justify-between gap-2 flex-wrap">
        <div class="text-xs font-black text-amber-950">✨ 自由勾選單元・零扣血・不倒數壓力</div>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${dailyBonusDone ? "bg-emerald-100 text-emerald-800" : "bg-[#FDECC8] text-[#7A4A0A]"}">${dailyBonusDone ? "✓ 今日首次挑戰獎勵已領" : "🎁 每日首次挑戰 +30⭐/+40 經驗"}</span>
      </div>

      <div class="space-y-1.5">
        <div class="text-xs font-black text-stone-700">1️⃣ 選擇科目</div>
        <div class="grid grid-cols-5 gap-1.5">${subjBtnsHtml}</div>
      </div>

      <div class="space-y-1.5">
        <div class="flex items-center justify-between gap-1.5 flex-wrap">
          <div class="text-xs font-black text-stone-700">2️⃣ 勾選練習單元（已選 ${selSet.size} 關）</div>
          <div class="grid grid-cols-3 gap-1.5 w-full mt-1">
            <button id="ex-pick-sem1" type="button" class="sanrio-btn py-1.5 px-1.5 rounded-xl border border-sky-300 bg-sky-100 hover:bg-sky-200 text-sky-900 text-[11px] font-black text-center whitespace-nowrap">🍂 第一篇 1–3 關</button>
            <button id="ex-pick-sem2" type="button" class="sanrio-btn py-1.5 px-1.5 rounded-xl border border-emerald-300 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[11px] font-black text-center whitespace-nowrap">🌱 第二篇 4–6 關</button>
            <button id="ex-pick-all" type="button" class="sanrio-btn py-1.5 px-1.5 rounded-xl border border-amber-300 bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-black text-center whitespace-nowrap">✅ 全選</button>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">${stageChecksHtml}</div>
      </div>

      <div class="space-y-1.5">
        <div class="text-xs font-black text-stone-700">3️⃣ 選擇題數</div>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" data-ex-cnt="10" class="ex-cnt-btn sanrio-btn py-2 px-3 rounded-2xl border-2 text-xs font-black ${_starlightExamSetup.qCount === 10 ? "border-[#E5B85B] bg-[#FDECC8] text-[#7A4A0A] shadow-sm" : "border-amber-200 bg-white text-amber-900"}">⚡ 10 題快速挑戰</button>
          <button type="button" data-ex-cnt="20" class="ex-cnt-btn sanrio-btn py-2 px-3 rounded-2xl border-2 text-xs font-black ${_starlightExamSetup.qCount === 20 ? "border-[#E5B85B] bg-[#FDECC8] text-[#7A4A0A] shadow-sm" : "border-amber-200 bg-white text-amber-900"}">📝 20 題完整挑戰</button>
        </div>
      </div>

      <div class="text-[11px] font-bold text-stone-500 text-center">🧠 智慧抽題：優先抽出「記憶小鬧鐘重溫題」與「尚未 3★ 單元題目」</div>

      <button id="btn-ex-launch" type="button" ${actualDraw === 0 ? "disabled" : ""} class="sanrio-btn w-full py-3 rounded-2xl border-2 ${actualDraw > 0 ? "border-[#E5B85B] bg-gradient-to-r from-[#FDECC8] to-[#F5C5D9] text-[#7A4A0A] shadow-md" : "border-stone-200 bg-stone-100 text-stone-400 cursor-not-allowed"} text-sm font-black">
        ${actualDraw > 0 ? `🚀 開始【${subj}】星光自選挑戰（共 ${actualDraw} 題）` : "請至少勾選 1 個有題目的單元"}
      </button>
    </div>
  `, false, { backToSpecial: true });

  document.querySelectorAll(".ex-subj-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      openStarlightExamModal(btn.getAttribute("data-ex-subj"));
    });
  });

  document.querySelectorAll(".ex-stage-chk").forEach(chk => {
    chk.addEventListener("change", () => {
      const checkedIds = Array.from(document.querySelectorAll(".ex-stage-chk:checked")).map(el => el.value);
      _starlightExamSetup.selectedIds = checkedIds;
      openStarlightExamModal(subj);
    });
  });

  const p1 = document.getElementById("ex-pick-sem1");
  if (p1) p1.addEventListener("click", () => {
    SFX.click();
    _starlightExamSetup.selectedIds = stages.filter((s, i) => (Number(s.stageNum) || (i + 1)) <= 3).map(s => s.id);
    openStarlightExamModal(subj);
  });
  const p2 = document.getElementById("ex-pick-sem2");
  if (p2) p2.addEventListener("click", () => {
    SFX.click();
    _starlightExamSetup.selectedIds = stages.filter((s, i) => (Number(s.stageNum) || (i + 1)) >= 4).map(s => s.id);
    openStarlightExamModal(subj);
  });
  const pAll = document.getElementById("ex-pick-all");
  if (pAll) pAll.addEventListener("click", () => {
    SFX.click();
    _starlightExamSetup.selectedIds = stages.map(s => s.id);
    openStarlightExamModal(subj);
  });

  document.querySelectorAll(".ex-cnt-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      _starlightExamSetup.qCount = Number(btn.getAttribute("data-ex-cnt")) || 10;
      openStarlightExamModal(subj);
    });
  });

  const launchBtn = document.getElementById("btn-ex-launch");
  if (launchBtn && actualDraw > 0) {
    launchBtn.addEventListener("click", () => {
      SFX.click();
      const pool = buildStarlightExamPool(subj, _starlightExamSetup.selectedIds, _starlightExamSetup.qCount);
      if (!pool.length) return;
      runStarlightExam({ subj, questions: pool, isRetry: false });
    });
  }
}

function runStarlightExam(config) {
  stopStarlightExamTimer();
  const qs = Array.isArray(config && config.questions) ? config.questions : [];
  if (!qs.length) {
    openStarlightExamModal();
    return;
  }
  const ex = {
    subj: (config && config.subj) || "國語",
    isRetry: !!(config && config.isRetry),
    questions: qs,
    idx: 0,
    correct: 0,
    wrongItems: [],
    unitStats: {},
    startMs: Date.now(),
    elapsedSec: 0,
    finished: false
  };

  _starlightExamTimerId = setInterval(() => {
    ex.elapsedSec = Math.floor((Date.now() - ex.startMs) / 1000);
    const el = document.getElementById("ex-elapsed-pill");
    if (el) el.textContent = `⏱️ ${_formatElapsedSec(ex.elapsedSec)}`;
  }, 1000);

  const renderExamQ = () => {
    if (ex.idx >= ex.questions.length) {
      finishExam();
      return;
    }
    const q = ex.questions[ex.idx];
    const stem = _v69HeroText(q.q);
    const pct = Math.round((ex.idx / ex.questions.length) * 100);
    const titlePrefix = ex.isRetry ? `🔁 【${ex.subj}】題目重溫` : `🎯 【${ex.subj}】星光暖身大挑戰`;
    const ttsWord = resolveWrongTtsWord(q);

    showModal(`${titlePrefix}（${ex.idx + 1}/${ex.questions.length}）`, `
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2 text-xs font-black">
          <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 truncate">${_v69Esc(q.stageName || ex.subj)}</span>
          <span id="ex-elapsed-pill" class="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 whitespace-nowrap">⏱️ ${_formatElapsedSec(ex.elapsedSec)}</span>
        </div>
        <div class="w-full h-2 rounded-full bg-amber-100 overflow-hidden">
          <div class="h-full bg-gradient-to-r from-[#FDECC8] to-[#F5C5D9] transition-all" style="width:${pct}%"></div>
        </div>

        <div class="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50/70 via-white to-orange-50/60 border-2 border-amber-200 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-black text-amber-800">第 ${ex.idx + 1} 題・答錯不扣血，安心作答！</span>
            <button id="ex-q-speak" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-black">🔊 唸題</button>
          </div>
          <div class="text-sm sm:text-base font-black text-stone-800 leading-relaxed">${_v69Esc(stem)}</div>
          ${buildListeningAudioBarHtml(ttsWord, "ex-q")}
        </div>

        <div class="grid grid-cols-1 gap-2">
          ${(q.opts || []).map((o, oi) => `
            <button type="button" data-ex-oi="${oi}" class="ex-opt-btn sanrio-btn text-left px-3.5 py-2.5 rounded-2xl border-2 border-amber-200 bg-white hover:bg-amber-50 text-xs sm:text-sm font-black text-stone-800">
              <span class="inline-block w-6 text-amber-600">${["A", "B", "C", "D"][oi] || (oi + 1)}.</span>${_v69Esc(_v69HeroText(o))}
            </button>
          `).join("")}
        </div>

        <div id="ex-q-fb" class="hidden p-3 rounded-2xl border-2 text-xs font-bold space-y-1"></div>
        <div class="flex items-center justify-between gap-2 pt-1">
          <button id="ex-q-abort" type="button" class="sanrio-btn px-3 py-2 rounded-xl bg-stone-100 text-stone-600 text-xs font-black">← 結束並返回</button>
          <button id="ex-q-next" type="button" class="hidden sanrio-btn flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#FDECC8] to-[#F5C5D9] text-[#7A4A0A] text-xs sm:text-sm font-black shadow-sm border border-[#E5B85B]">${ex.idx + 1 >= ex.questions.length ? "查看練習總覽 📊" : "下一題 ➜"}</button>
        </div>
      </div>
    `, false, { lockClose: true, gameMode: true });

    const spk = document.getElementById("ex-q-speak");
    if (spk) spk.addEventListener("click", () => speakText(stem));
    bindListeningAudioBar(ttsWord, "ex-q");
    const abortBtn = document.getElementById("ex-q-abort");
    if (abortBtn) abortBtn.addEventListener("click", () => {
        if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
      SFX.click();
      stopStarlightExamTimer();
      openStarlightExamModal(ex.subj);
    });

    let answered = false;
    document.querySelectorAll(".ex-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const oi = Number(btn.getAttribute("data-ex-oi"));
        const ok = oi === Number(q.ans);
        const uKey = q.stageName || ex.subj;
        if (!ex.unitStats[uKey]) ex.unitStats[uKey] = { total: 0, correct: 0 };
        ex.unitStats[uKey].total += 1;

        if (ok) {
          ex.correct += 1;
          ex.unitStats[uKey].correct += 1;
          SFX.attack();
        } else {
          ex.wrongItems.push(q);
          SFX.wrong();
        }

        document.querySelectorAll(".ex-opt-btn").forEach(ob => {
          const idx2 = Number(ob.getAttribute("data-ex-oi"));
          ob.disabled = true;
          if (idx2 === Number(q.ans)) {
            ob.className = "ex-opt-btn text-left px-3.5 py-2.5 rounded-2xl border-2 border-emerald-500 bg-emerald-50 text-xs sm:text-sm font-black text-emerald-900";
          } else if (idx2 === oi && !ok) {
            ob.className = "ex-opt-btn text-left px-3.5 py-2.5 rounded-2xl border-2 border-rose-400 bg-rose-50 text-xs sm:text-sm font-black text-rose-800";
          } else {
            ob.className = "ex-opt-btn text-left px-3.5 py-2.5 rounded-2xl border-2 border-stone-200 bg-stone-50 text-xs sm:text-sm font-bold text-stone-400";
          }
        });

        const fb = document.getElementById("ex-q-fb");
        if (fb) {
          fb.classList.remove("hidden");
          fb.className = `p-3 rounded-2xl border-2 text-xs font-bold space-y-1 ${ok ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-rose-50 border-rose-300 text-rose-900"}`;
          const expTxt = q.exp ? `<div class="text-stone-700 leading-relaxed">💡 解析：${_v69Esc(_v69HeroText(q.exp))}</div>` : "";
          fb.innerHTML = `<div class="font-black">${ok ? "✅ 答對了！好棒！" : `❌ 正確答案是 ${["A", "B", "C", "D"][Number(q.ans)] || ""}`}</div>${expTxt}`;
        }

        const nxt = document.getElementById("ex-q-next");
        if (nxt) {
          nxt.classList.remove("hidden");
          nxt.addEventListener("click", () => {
            if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
            SFX.click();
            ex.idx += 1;
            renderExamQ();
          });
        }
      });
    });
  };

  const finishExam = () => {
    if (ex.finished) return;
    ex.finished = true;
    stopStarlightExamTimer();
    ex.elapsedSec = Math.floor((Date.now() - ex.startMs) / 1000);

    const total = ex.questions.length;
    const score = total > 0 ? Math.round((ex.correct / total) * 100) : 0;
    const today = getSrsTodayStr();
    if (typeof ensureDaily === "function") ensureDaily();

    let gotDailyBonus = false;
    if (!ex.isRetry && state.daily && state.daily.starlightExamRewardDate !== today) {
      state.daily.starlightExamRewardDate = today;
      state.stars = (state.stars || 0) + 30;
      if (typeof grantExp === "function") grantExp(40);
      gotDailyBonus = true;
    }
    let _exGentleRes = null;
    if (total > 0 && ex.subj) {
      if (typeof claimGentleSubjectInviteBonus === "function") _exGentleRes = claimGentleSubjectInviteBonus(ex.subj);
      if (typeof recordRecentSubjectPlay === "function") recordRecentSubjectPlay(ex.subj, 1);
    }
    if (typeof recordSpecialPlayProgress === "function") {
      recordSpecialPlayProgress("starlight_exam", ex.correct);
    }
    saveState();
    if (typeof renderHUD === "function") renderHUD();
    SFX.win();
    if (typeof confetti === "function" && score >= 80) {
      confetti({ particleCount: 70, spread: 75, origin: { y: 0.55 } });
    }

    const cheerMsg = score === 100
      ? "🍮 布丁狗：「全部答對啦！你已經把這些知識練得很熟了，太耀眼了 ✨」"
      : score >= 80
      ? "🐾 帕恰狗：「表現超穩！把少數不熟的題目放進記憶小鬧鐘，下次一定更熟練！」"
      : score >= 60
      ? "🍮 布丁狗：「不錯喔！從這次練習看得出哪個單元要再熟悉一下，一起來練練看吧！」"
      : "🐾 帕恰狗：「先發現不熟的題目最棒了！按下方重溫題目，一下就會變強！」";

    const unitBarsHtml = Object.entries(ex.unitStats).map(([uName, st]) => {
      const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
      const barCls = pct >= 80 ? "bg-[#D6F3E6]" : pct >= 60 ? "bg-[#FDECC8]" : "bg-[#FDE2E6]";
      const txtCls = pct >= 80 ? "text-emerald-700" : pct >= 60 ? "text-amber-700" : "text-rose-700";
      return `
        <div class="space-y-0.5">
          <div class="flex items-center justify-between text-[11px] font-black">
            <span class="text-stone-700 truncate">${_v69Esc(uName)}</span>
            <span class="${txtCls} whitespace-nowrap">${st.correct}/${st.total} 題（${pct}%）</span>
          </div>
          <div class="w-full h-2 rounded-full bg-stone-100 overflow-hidden">
            <div class="h-full ${barCls}" style="width:${pct}%"></div>
          </div>
        </div>`;
    }).join("");

    const wrongCnt = ex.wrongItems.length;

    const _examQuestDone = (total > 0 && typeof markCompanionQuestDone === "function") ? markCompanionQuestDone("exam", ex.subj) : 0;
    showModal(`📊 【${ex.subj}】星光練習總覽`, `
      <div class="space-y-3">
        ${_examQuestDone > 0 ? `<div class="p-2.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-amber-50 border-2 border-emerald-300 text-xs font-black text-emerald-900 text-center">📝 小信箱裡的小夥伴任務便條已完成！記得回小屋小信箱領取小夥伴謝禮喔！</div>` : ""}
        <div class="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50 to-pink-50 border-2 border-amber-300 text-center space-y-1">
          <div class="text-xs font-black text-amber-800">${ex.isRetry ? "🔁 題目重溫成果" : "🎯 星光暖身大挑戰"}</div>
          <div class="text-4xl font-black ${score >= 80 ? "text-emerald-600" : score >= 60 ? "text-amber-600" : "text-rose-600"}">${score} <span class="text-base">分</span></div>
          <div class="text-xs font-bold text-stone-600">答對 ${ex.correct} / ${total} 題・作答時間 ${_formatElapsedSec(ex.elapsedSec)}</div>
        </div>

        <div class="p-2.5 rounded-2xl bg-white border-2 border-pink-200 text-xs font-bold text-stone-700 leading-relaxed">${_v69HeroText(cheerMsg)}</div>

        ${gotDailyBonus ? `<div class="p-2 rounded-xl bg-amber-100 border border-amber-300 text-xs font-black text-amber-950 text-center">🎁 今日首次挑戰獎勵入袋：+30 ⭐・+40 經驗！</div>` : ""}
        ${_exGentleRes ? `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-black text-emerald-800 text-center">${_exGentleRes.text}</div>` : ""}

        <div class="p-3 rounded-2xl bg-white border-2 border-amber-200 space-y-2">
          <div class="text-xs font-black text-amber-900">📈 各單元正確率診斷</div>
          <div class="space-y-2">${unitBarsHtml}</div>
        </div>

        ${wrongCnt > 0 ? `
          <div class="space-y-2">
            <button id="btn-ex-send-srs" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#EAE0FA] to-[#F5C5D9] text-[#4C2A78] text-xs sm:text-sm font-black shadow-sm border border-[#B99BE2]">
              📥 不熟的題目送進記憶小鬧鐘（${wrongCnt} 題）
            </button>
            <button id="btn-ex-retry-wrong" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl border-2 border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-900 text-xs sm:text-sm font-black">
              🔁 只重溫剛才答錯的題目（${wrongCnt} 題）
            </button>
          </div>
        ` : `<div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-800 text-center">🏆 零失誤全對！沒有任何錯題喔！</div>`}

        <div class="grid grid-cols-2 gap-2 pt-0.5">
          <button id="btn-ex-again" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs sm:text-sm font-black">🎯 再玩一回</button>
          <button id="btn-ex-hub" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs sm:text-sm font-black">⚔️ 回特別挑戰</button>
        </div>
      </div>
    `, false, { lockClose: true });

    const btnSend = document.getElementById("btn-ex-send-srs");
    if (btnSend && wrongCnt > 0) {
      btnSend.addEventListener("click", () => {
        SFX.win();
        ex.wrongItems.forEach(w => addOrUpdateWrongBankEntry(w, ex.subj));
        saveState();
        btnSend.disabled = true;
        btnSend.textContent = `✓ 已將 ${wrongCnt} 題送進記憶小鬧鐘！`;
        btnSend.className = "w-full py-2.5 rounded-2xl bg-emerald-100 border-2 border-emerald-300 text-emerald-800 text-xs sm:text-sm font-black";
      });
    }

    const btnRetry = document.getElementById("btn-ex-retry-wrong");
    if (btnRetry && wrongCnt > 0) {
      btnRetry.addEventListener("click", () => {
        SFX.click();
        runStarlightExam({ subj: ex.subj, questions: ex.wrongItems.slice(), isRetry: true });
      });
    }

    const btnAgain = document.getElementById("btn-ex-again");
    if (btnAgain) btnAgain.addEventListener("click", () => { SFX.click(); openStarlightExamModal(ex.subj); });
    const btnHub = document.getElementById("btn-ex-hub");
    if (btnHub) btnHub.addEventListener("click", () => { SFX.click(); openSpecialHubModal(); });
  };

  renderExamQ();
}


// ====== 📊 P4 PARENT WEEKLY LEARNING REPORT & GIFT LETTER (v6.11.0) ======
const PARENT_QUICK_NOTES = [
  "這週寫題好專心，爸媽為你驕傲！",
  "把不會的題目慢慢弄懂，你真的超棒！",
  "每天都有進步一點點，繼續保持喔！",
  "認真學習又懂得休息，給你一個大擁抱！"
];
const PARENT_ROLES = [
  { id: "mom", label: "👩 媽媽" },
  { id: "dad", label: "👨 爸爸" },
  { id: "grand", label: "👴 阿公阿嬤" },
  { id: "family", label: "💖 家人" }
];

let _pcLastOpts = { fromHome: false };
let _pcQuestSubj = "";
let _pcQuestStageId = "";
let _pcQuestCompanionNote = "";
const PARENT_QUEST_COMPANION_NOTES = [
  "",
  "睡前一起聽 3 個英文單字發音",
  "完成後一起逛一頁星光圖書館",
  "爸媽陪你看小夥伴的新造型",
  "一起聊聊今天最有趣的一題"
];
let _pcEditVoucherId = "";
let _pcTemplateOpen = false;

function openParentCenterEntry(tab = "weekly", opts = {}) {
  _pcLastOpts = { fromHome: !!(opts && opts.fromHome) };
  if (typeof isParentLocked === "function" && isParentLocked() && typeof openParentPinPrompt === "function") {
    openParentPinPrompt(() => openParentCenterModal(tab, _pcLastOpts), "unlock", () => {
      if (_pcLastOpts.fromHome) closeModal(true);
      else if (typeof openRadarAndBackupModal === "function") openRadarAndBackupModal();
      else closeModal(true);
    });
    return;
  }
  // 首頁低調入口若尚未設定 PIN，先做一道 1 秒親子防誤觸小確認
  if (_pcLastOpts.fromHome && !(state && state.parentPin)) {
    const a = 3 + Math.floor(Math.random() * 4);
    const b = 2 + Math.floor(Math.random() * 4);
    const ans = a + b;
    const choices = [ans - 1, ans, ans + 2].sort(() => Math.random() - 0.5);
    showModal("⚙️ 家長專用入口確認", `
      <div class="space-y-3 text-center py-1">
        <img src="${ASSETS.iconModalShield}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" />
        <div class="text-sm font-black text-indigo-950">這是爸媽的「家長管理中心」喔！</div>
        <p class="text-xs font-bold text-stone-600">請點選下方正確算式答案進入（建議進到設定頁後可順手設定 4 碼家長密碼）：</p>
        <div class="text-lg font-black text-pink-700">${a} + ${b} = ？</div>
        <div class="flex justify-center gap-2.5">
          ${choices.map(c => `<button type="button" data-pc-gate="${c}" class="pc-gate-btn sanrio-btn px-5 py-2.5 rounded-2xl bg-[#E3F3FC] hover:bg-[#D0EAFA] border-2 border-[#96CBEB] text-[#174A6B] font-black text-sm shadow-2xs">${c}</button>`).join("")}
        </div>
        <div id="pc-gate-err" class="text-xs font-black text-rose-600 min-h-[16px]"></div>
      </div>
    `, false, { closeLabel: "返回首頁", hideFontBtn: true, onClose: () => closeModal(true) });
    document.querySelectorAll(".pc-gate-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (Number(btn.getAttribute("data-pc-gate")) === ans) {
          SFX.click();
          openParentCenterModal(tab, _pcLastOpts);
        } else {
          SFX.hit();
          const e = document.getElementById("pc-gate-err");
          if (e) e.textContent = "差一點點喔～如果是小朋友不小心點到，點右上角就可以回首頁囉！";
        }
      });
    });
    return;
  }
  openParentCenterModal(tab, _pcLastOpts);
}

function openParentWeeklyReportModal() {
  openParentCenterEntry("weekly", { fromHome: false });
}

function openParentCenterModal(activeTab = "weekly", opts = null) {
  if (opts && typeof opts === "object") _pcLastOpts = { fromHome: !!opts.fromHome };
  if (!["weekly", "voucher", "settings", "system"].includes(activeTab)) activeTab = "weekly";
  if (typeof ensureDaily === "function") ensureDaily();
  if (typeof ensureTowerWeekly === "function") ensureTowerWeekly();
  const { rewards: vRewards, vouchers: vHistory } = (typeof ensureParentVouchers === "function")
    ? ensureParentVouchers()
    : { rewards: state.customRewards || [], vouchers: state.redeemedVouchers || [] };
  const pendingVoucherCnt = vHistory.filter(v => v && !v.fulfilled).length;

  const subjs = ["國語", "數學", "自然", "社會", "英文"];
  const subjColors = { "國語": "bg-pink-400", "數學": "bg-sky-400", "自然": "bg-emerald-400", "社會": "bg-amber-400", "英文": "bg-purple-400" };
  const stats = state.subjectStats || {};
  const rates = subjs.map(s => {
    const st = stats[s] || { ok: 0, ng: 0 };
    const tot = st.ok + st.ng;
    const acc = tot > 0 ? Math.round((st.ok / tot) * 100) : 0;
    const subjStages = STAGES.filter(x => x.subject === s);
    const starsSum = subjStages.reduce((accS, x) => accS + Math.min(3, getStageMasteryInfo(x.id).stars), 0);
    const maxStars = Math.max(27, subjStages.length * 3);
    return { subj: s, ok: st.ok, ng: st.ng, tot, acc, starsSum, maxStars };
  });
  const totalAnsAll = rates.reduce((a, r) => a + r.tot, 0);
  const parentAccSummary = rates.map(r => `${r.subj} ${r.tot > 0 ? r.acc + "%" : "未作答"}`).join("｜");
  const shareBarHtml = totalAnsAll > 0
    ? `<div class="w-full h-3 rounded-full overflow-hidden flex border border-pink-200 bg-stone-100">
        ${rates.map(r => {
          const p = Math.round((r.tot / totalAnsAll) * 100);
          return p > 0 ? `<div class="${subjColors[r.subj]} h-full" style="width:${p}%" title="${r.subj} ${p}%"></div>` : "";
        }).join("")}
      </div>
      <div class="flex flex-wrap justify-between gap-1 text-xs font-bold text-stone-600">
        ${rates.map(r => `<span>${r.subj} ${Math.round((r.tot / totalAnsAll) * 100)}%</span>`).join("")}
      </div>`
    : `<div class="text-xs text-stone-500 text-center">尚未累積各科作答紀錄</div>`;

  const w = state.weekly || { weekKey: "", activeDays: [], correctCnt: 0, subjects: [], eggProgress: 0, parentMailSent: false, parentQuestClaimsUsed: 0, parentQuestLastClaimDate: "" };
  const tw = state.towerWeekly || { floorsCleared: 0 };
  const hist = Array.isArray(state.weeklyHistory) ? state.weeklyHistory : [];
  const prevW = hist.length > 0 ? hist[hist.length - 1] : null;
  const activeDaysCnt = Array.isArray(w.activeDays) ? w.activeDays.length : 0;
  const correctCnt = Number(w.correctCnt || 0) || 0;
  const subjList = Array.isArray(w.subjects) ? w.subjects : [];
  const towerFloors = Number(tw.floorsCleared || 0) || 0;
  const diffCorrect = prevW ? (correctCnt - (prevW.correctCnt || 0)) : 0;
  const diffBadge = (prevW && diffCorrect > 0) ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">比上週多答對 ${diffCorrect} 題 ✨</span>` : "";

  const wb = Array.isArray(state.wrongBank) ? state.wrongBank : [];
  const todayStr = (typeof getTodayStr === "function") ? getTodayStr() : "";
  const dueCnt = wb.filter(x => x && (!x.nextDue || x.nextDue <= todayStr)).length;
  const tagMap = {};
  const subjWeakMap = {};
  wb.forEach(item => {
    if (!item) return;
    const weight = (item.failCnt || 1) >= 2 ? 2 : 1;
    const subj = item.subject || "綜合";
    subjWeakMap[subj] = (subjWeakMap[subj] || 0) + weight;
    const tag = String(item.tag || subj).replace(/^👑塔王複習・/, "").slice(0, 14);
    const key = `${subj}｜${tag}`;
    tagMap[key] = (tagMap[key] || 0) + (item.failCnt || 1);
  });
  const topWeakTags = Object.entries(tagMap).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const weakestSubjEntry = Object.entries(subjWeakMap).sort((a, b) => b[1] - a[1])[0];
  const weakestSubj = (weakestSubjEntry && subjs.includes(weakestSubjEntry[0])) ? weakestSubjEntry[0] : "國語";
  if (!_pcQuestSubj || !subjs.includes(_pcQuestSubj)) _pcQuestSubj = weakestSubj;

  const foodStamps = (state.twFoodPassport && Array.isArray(state.twFoodPassport.eaten)) ? state.twFoodPassport.eaten.length : 0;
  const costumeStamps = (state.costumePassport && Array.isArray(state.costumePassport.worn)) ? state.costumePassport.worn.length : 0;
  const plantStamps = (state.plantPassport && Array.isArray(state.plantPassport.seen)) ? state.plantPassport.seen.length : 0;
  const animalStamps = (state.animalPassport && Array.isArray(state.animalPassport.seen)) ? state.animalPassport.seen.length : 0;
  const skyStamps = (state.skyPassport && Array.isArray(state.skyPassport.seen)) ? state.skyPassport.seen.length : 0;
  const landmarkStamps = (state.landmarksPassport && Array.isArray(state.landmarksPassport.seen)) ? state.landmarksPassport.seen.length : 0;
  const monoVisited = (state.monopolyState && Array.isArray(state.monopolyState.visited)) ? state.monopolyState.visited.length : 0;
  const totalLibStamps = foodStamps + costumeStamps + plantStamps + animalStamps + skyStamps + landmarkStamps + monoVisited;
  const petCnt = (state.ownedMiniPets && typeof state.ownedMiniPets === "object") ? Object.keys(state.ownedMiniPets).filter(id => state.ownedMiniPets[id] > 0).length : 0;
  const illusCnt = Array.isArray(state.ownedArts) ? state.ownedArts.length : 0;
  const leaderMap = { purin: "🍮 布丁狗", pochacco: "🐾 帕恰狗", cinnamon: state.cinnamonUnlocked ? "☁️ {{CIN_ZH}}" : "🍮 布丁狗" };
  const rawLeader = leaderMap[state.hero] || "🍮 布丁狗";
  const activeLeaderName = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText(rawLeader) : rawLeader;
  const _pcAiAllowed = (typeof isCloudAiAllowed === "function")
    ? !!isCloudAiAllowed()
    : !!(typeof cloudSession === "object" && cloudSession && cloudSession.apiUrl && cloudSession.familyKey && cloudSession.aiAllowed !== false);
  const bestTower = state.bestTowerFloor || 0;
  const achDone = Array.isArray(state.achievements) ? state.achievements.length : 0;
  const totalCleared = Array.isArray(state.clearedStages) ? state.clearedStages.length : 0;
  const alreadySent = !!w.parentMailSent;

  const questClaimsUsed = Number(w.parentQuestClaimsUsed || 0) || 0;
  const questClaimedToday = (w.parentQuestLastClaimDate === todayStr);
  const questQuotaLeft = Math.max(0, 2 - questClaimsUsed);
  const activeQuestMail = (state.mailbox || []).find(m => m && !m.claimed && !m.dismissed && m.category === "quest");

  const tabsHtml = [
    ["weekly", "📊 每週週報"],
    ["voucher", `🎫 親子兌換券${pendingVoucherCnt > 0 ? ` (${pendingVoucherCnt})` : ""}`],
    ["settings", "⚙️ 陪伴與學習"],
    ["system", "💾 存檔與備份"]
  ].map(([k, lbl]) => `
    <button type="button" data-pc-tab="${k}" class="pc-tab-btn py-2 px-1.5 rounded-xl text-xs font-black border-2 transition-all whitespace-nowrap truncate ${activeTab === k ? "bg-gradient-to-r from-[#D7EFFA] to-[#C2E5F7] text-[#1A5478] border-[#7DBBE0] shadow-xs" : "bg-[#FFFDF9] text-[#28587A] border-[#C5DFEE] hover:bg-sky-50/70"}">${lbl}</button>
  `).join("");

  let bodyHtml = "";
  if (activeTab === "weekly") {
    const weakHtml = topWeakTags.length > 0 ? `
      <div class="space-y-1.5">
        ${topWeakTags.map(([k, cnt], idx) => `
          <div class="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white border border-rose-200 text-xs">
            <span class="font-black text-rose-900 truncate">${idx + 1}. ${escapeHtmlSafe(k)}</span>
            <span class="shrink-0 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-black">累計錯 ${cnt} 次</span>
          </div>
        `).join("")}
      </div>
    ` : `<div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-800 text-center">🌟 目前重溫題庫清得很乾淨，沒有明顯卡關單元！</div>`;

    const subjStages = STAGES.filter(s => s && s.subject === _pcQuestSubj && (typeof isStageUnlocked !== "function" || isStageUnlocked(s)));
    if (_pcQuestStageId && !subjStages.some(s => s.id === _pcQuestStageId)) _pcQuestStageId = "";
    const stageOptionsHtml = subjStages.map(s => `<option value="${escapeHtmlSafe(s.id)}" ${_pcQuestStageId === s.id ? "selected" : ""}>${escapeHtmlSafe(s.short || s.name || s.id)}</option>`).join("");

    const questControlsHtml = questQuotaLeft <= 0 ? `
      <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-800 text-center">
        🎉 本週 2 次小夥伴特別邀約謝禮都領滿囉！每週一 00:00 自動重置～
      </div>
    ` : (questClaimedToday ? `
      <div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-black text-amber-900 text-center">
        🌟 今天已完成過 1 次特別邀約（本週已領 ${questClaimsUsed}/2 次），明天就能再派下一次囉！
      </div>
    ` : `
      <div class="space-y-2">
        <div class="flex flex-wrap items-center gap-1">
          ${subjs.map(s => `<button type="button" data-pc-qsubj="${s}" class="pc-qsubj-pill px-2.5 py-1 rounded-full text-xs font-black border ${_pcQuestSubj === s ? "bg-[#FFF0C8] text-[#7A4A0A] border-[#E5B05A] shadow-2xs" : "bg-[#FFFDF9] text-amber-900 border-[#EEDAB8] hover:bg-amber-50"}">${s}${s === weakestSubj ? "・推" : ""}</button>`).join("")}
        </div>
        <div class="flex items-center gap-1.5">
          <span class="text-xs font-bold text-stone-600 shrink-0">指定單元：</span>
          <select id="pc-sel-quest-stage" class="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border border-amber-300 bg-white text-xs font-bold text-stone-800">
            <option value="">全部單元（【${_pcQuestSubj}】任一關卡／單元練習皆可）</option>
            ${stageOptionsHtml}
          </select>
        </div>
        <div class="space-y-1">
          <div class="text-xs font-bold text-stone-600">💞 附加親子陪伴小約定（選填）：</div>
          <div class="flex flex-wrap gap-1">
            ${PARENT_QUEST_COMPANION_NOTES.map(note => `<button type="button" data-pc-qnote="${escapeHtmlSafe(note)}" class="pc-qnote-pill px-2 py-0.5 rounded-full text-xs font-bold border ${_pcQuestCompanionNote === note ? "bg-[#FAD9E6] text-[#6E1F3F] border-[#DF8EAA] shadow-2xs" : "bg-[#FFFDF9] text-rose-900 border-[#F0D2DC] hover:bg-pink-50"}">${note ? escapeHtmlSafe(note) : "不附小約定"}</button>`).join("")}
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button id="btn-pr-dispatch-alarm" type="button" class="sanrio-btn py-2 px-2.5 rounded-xl bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] hover:from-[#F7CCE0] hover:to-[#F2B5CE] border-2 border-[#DF8EAA] text-[#6E1F3F] font-black text-xs shadow-2xs">📌 派小夥伴邀重溫重點題</button>
          <button id="btn-pr-dispatch-exam" type="button" class="sanrio-btn py-2 px-2.5 rounded-xl bg-gradient-to-r from-[#FFF0C8] to-[#FFE1A0] hover:from-[#FFE8B0] hover:to-[#FFD685] border-2 border-[#E5B05A] text-[#7A4A0A] font-black text-xs shadow-2xs">📌 派小夥伴邀練【${_pcQuestSubj}】</button>
        </div>
      </div>
    `);

    const parentLetterHtml = alreadySent ? `
      <div class="p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-200 text-center space-y-1">
        <div class="text-sm font-black text-emerald-800">✅ 本週爸媽鼓勵信已寄到小屋信箱囉！</div>
        <div class="text-xs font-bold text-emerald-700">每週一 00:00 自動重置，下週再給孩子一份新驚喜～</div>
      </div>
    ` : `
      <details class="p-3 rounded-2xl bg-gradient-to-br from-rose-50 via-amber-50 to-pink-50 border-2 border-rose-300">
        <summary class="cursor-pointer list-none flex items-center justify-between gap-2 text-sm font-black text-rose-900">
          <span>💌 寄出本週爸媽鼓勵信（每週限 1 封・含驚喜禮盒）</span>
          <span class="px-2 py-0.5 rounded-full bg-white border border-rose-200 text-xs text-rose-700">展開撰寫 ▾</span>
        </summary>
        <div class="space-y-2.5 pt-2.5 mt-2 border-t border-rose-200/70">
          <div class="text-xs font-bold text-amber-900">🎁 系統免費附贈：必得 <strong>+80⭐・+60 經驗</strong> ＋ 隨機開 🥚+2／🌟+70⭐／💖友誼+5！</div>
          <div class="flex flex-wrap gap-1.5">
            ${PARENT_ROLES.map((r, i) => `<button type="button" data-parent-role="${escapeHtmlSafe(r.label)}" class="btn-pr-role sanrio-btn px-2.5 py-1 rounded-full text-xs font-black border-2 ${i === 0 ? "bg-[#FAD9E6] text-[#6E1F3F] border-[#DF8EAA]" : "bg-[#FFFDF9] text-rose-800 border-[#F0D2DC]"}">${r.label}</button>`).join("")}
          </div>
          <div class="flex flex-wrap gap-1">
            ${PARENT_QUICK_NOTES.map(n => `<button type="button" data-parent-note="${escapeHtmlSafe(n)}" class="btn-pr-quick sanrio-btn px-2 py-1 rounded-full bg-white hover:bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">${escapeHtmlSafe(n)}</button>`).join("")}
          </div>
          ${_pcAiAllowed ? `
          <div class="space-y-1.5">
            <button id="btn-pr-ai-draft" type="button" class="sanrio-btn w-full py-1.5 px-3 rounded-xl bg-[#F8F5FF] hover:bg-[#EFE9FD] border border-[#D4C3F0] text-[#4A2E7A] text-xs font-black flex items-center justify-center gap-1.5 shadow-2xs">✨ 請 AI 依本週足跡擬 2 句暖心草稿（不說教・40 字內）</button>
            <div id="pr-ai-draft-slot" class="hidden space-y-1.5"></div>
          </div>` : ""}
          <textarea id="inp-pr-msg" rows="2" maxlength="40" placeholder="點上方快速語或手寫一句鼓勵孩子的話（限 40 字）" class="w-full px-3 py-2 rounded-xl border-2 border-rose-200 bg-white text-xs sm:text-sm font-bold resize-none">${PARENT_QUICK_NOTES[0]}</textarea>
          <div id="pr-mail-err" class="text-xs font-black text-rose-600 min-h-[14px]"></div>
          <button id="btn-pr-send-mail" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FAD9E6] via-[#FCE4EC] to-[#FFF0C8] hover:from-[#F6C4D8] hover:to-[#FFE1A0] border-2 border-[#DF8EAA] text-[#6E1F3F] font-black text-sm shadow-2xs">
            🎁 寄出爸媽鼓勵信到小屋信箱
          </button>
        </div>
      </details>
    `;

    bodyHtml = `
      <div class="p-3 rounded-2xl bg-gradient-to-r from-sky-50 to-indigo-50 border-2 border-sky-200 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-1.5">
          <div class="text-xs sm:text-sm font-black text-indigo-950">📅 本週學習亮點（週一 ${escapeHtmlSafe(w.weekKey || "")} 起）</div>
          ${diffBadge}
        </div>
        <div class="grid grid-cols-4 gap-1.5 text-center">
          <div class="p-2 rounded-xl bg-white border border-sky-100"><div class="text-xs font-bold text-stone-500">活躍天數</div><div class="text-sm font-black text-sky-700">${activeDaysCnt}/7 天</div></div>
          <div class="p-2 rounded-xl bg-white border border-sky-100"><div class="text-xs font-bold text-stone-500">本週答對</div><div class="text-sm font-black text-emerald-700">${correctCnt} 題</div></div>
          <div class="p-2 rounded-xl bg-white border border-sky-100"><div class="text-xs font-bold text-stone-500">已練科目</div><div class="text-sm font-black text-pink-700">${subjList.length}/5 科</div></div>
          <div class="p-2 rounded-xl bg-white border border-sky-100"><div class="text-xs font-bold text-stone-500">無限塔</div><div class="text-sm font-black text-indigo-700">${towerFloors} 層</div></div>
        </div>
        ${subjList.length > 0 ? `<div class="text-xs font-bold text-indigo-800">本週涉獵科目：${subjList.join("・")}</div>` : `<div class="text-xs font-bold text-stone-500">這週剛開始，陪孩子挑一關暖暖身吧！</div>`}
      </div>

      <div class="p-3 rounded-2xl bg-gradient-to-r from-amber-50/90 via-rose-50/70 to-emerald-50/80 border-2 border-amber-200 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs sm:text-sm font-black text-amber-950">✨ 探索與陪伴小記</div>
          <span class="px-2 py-0.5 rounded-full bg-white border border-amber-200 text-xs font-black text-amber-800">目前陪伴：${escapeHtmlSafe(activeLeaderName)}</span>
        </div>
        <div class="grid grid-cols-3 gap-1.5 text-center">
          <div class="p-2 rounded-xl bg-white/90 border border-amber-100"><div class="text-[11px] font-bold text-stone-500">圖書館探索</div><div class="text-xs sm:text-sm font-black text-emerald-700">${totalLibStamps} 個印章</div></div>
          <div class="p-2 rounded-xl bg-white/90 border border-amber-100"><div class="text-[11px] font-bold text-stone-500">萌寵夥伴</div><div class="text-xs sm:text-sm font-black text-pink-700">${petCnt} 隻陪伴</div></div>
          <div class="p-2 rounded-xl bg-white/90 border border-amber-100"><div class="text-[11px] font-bold text-stone-500">插畫收藏</div><div class="text-xs sm:text-sm font-black text-indigo-700">${illusCnt} 張畫作</div></div>
        </div>
        <div class="text-xs font-bold text-amber-900">🌱 學習不只看答題數，逛逛圖書館、陪小夥伴休息也是很棒的成長足跡喔！</div>
      </div>

      <div class="p-3 rounded-2xl bg-rose-50/70 border-2 border-rose-200 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs sm:text-sm font-black text-rose-900">🎯 本週弱點與小夥伴特別邀約</div>
          <div class="flex items-center gap-1.5">
            <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black">本週已領 ${questClaimsUsed}/2</span>
            <span class="text-xs font-black text-rose-700">到期重溫 ${dueCnt} 題</span>
          </div>
        </div>
        ${weakHtml}
        <div class="text-xs font-bold text-rose-800">💡 每週可派 2 次「+40⭐・🥚+1」特別邀約（每日限領 1 次，信箱同時最多 1 張便條不堆紅點；孩子也可點「先收好」）。</div>
        ${activeQuestMail ? `<div class="px-2.5 py-1.5 rounded-xl ${activeQuestMail.questDone ? "bg-emerald-100/80 border border-emerald-300 text-emerald-950" : "bg-amber-100/80 border border-amber-300 text-amber-950"} text-xs font-black">📬 信箱便條【${activeQuestMail.questDone ? "已完成・待領謝禮" : "進行中"}】：${escapeHtmlSafe(activeQuestMail.title)}${activeQuestMail.companionNote ? `（💞 ${escapeHtmlSafe(activeQuestMail.companionNote)}）` : ""}（每週一 00:00 刷新）</div>` : ""}
        ${questControlsHtml}
        <div id="pr-quest-msg" class="text-xs font-black text-emerald-700 min-h-[14px]"></div>
        <div class="pt-1 border-t border-rose-200/70 flex flex-wrap items-center justify-between gap-1.5 text-xs">
          <span class="font-bold text-stone-500">親子共學在旁直接開：</span>
          <div class="flex items-center gap-1.5">
            <button id="btn-pr-go-alarm" type="button" class="sanrio-btn px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 font-black text-xs">⏰ 記憶小鬧鐘</button>
            <button id="btn-pr-go-exam" type="button" class="sanrio-btn px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-amber-800 font-black text-xs">🎯 【${_pcQuestSubj}】單元練習</button>
          </div>
        </div>
      </div>

      ${parentLetterHtml}

      <div class="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
        <div class="text-xs font-black text-amber-900">🏠 小屋收藏與五科準度參考</div>
        <div class="grid grid-cols-3 sm:grid-cols-6 gap-1 text-center text-xs font-black">
          <div class="p-1.5 rounded-xl bg-white border border-amber-100 text-amber-800">通關 ${totalCleared}</div>
          <div class="p-1.5 rounded-xl bg-white border border-amber-100 text-purple-800">成就 ${achDone}</div>
          <div class="p-1.5 rounded-xl bg-white border border-amber-100 text-indigo-800">塔 ${bestTower}F</div>
          <div class="p-1.5 rounded-xl bg-white border border-amber-100 text-orange-800">美食 ${foodStamps}</div>
          <div class="p-1.5 rounded-xl bg-white border border-amber-100 text-pink-800">服飾 ${costumeStamps}</div>
          <div class="p-1.5 rounded-xl bg-white border border-amber-100 text-emerald-800">花草 ${plantStamps}</div>
        </div>
        <div class="p-2 rounded-xl bg-white border border-amber-200 text-xs font-bold text-stone-700">🎯 各科準度：${parentAccSummary}</div>
        <div class="space-y-1">
          <div class="text-xs font-black text-stone-600">五科作答比重：</div>
          ${shareBarHtml}
        </div>
        <button id="btn-pc-copy-report" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-gradient-to-r from-[#D7EFFA] to-[#C2E5F7] hover:from-[#C8E8F8] hover:to-[#B2DDF5] border-2 border-[#7DBBE0] text-[#1A5478] text-xs font-black">📋 複製文字學習週報（可貼到 LINE）</button>
        <div id="pc-report-msg" class="text-xs font-black text-emerald-700 text-center min-h-[14px]"></div>
      </div>
    `;
  } else if (activeTab === "voucher") {
    const pendingList = vHistory.filter(v => v && !v.fulfilled);
    const doneList = vHistory.filter(v => v && v.fulfilled).slice(0, 6);
    const tpls = (typeof VOUCHER_TEMPLATES !== "undefined" && Array.isArray(VOUCHER_TEMPLATES)) ? VOUCHER_TEMPLATES : [];
    const tiers = ["日常微獎勵", "週末小確幸", "大目標里程碑"];

    const pendingHtml = pendingList.length > 0 ? pendingList.map(v => `
      <div class="p-2.5 rounded-xl bg-amber-50 border-2 border-amber-300 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="text-xs sm:text-sm font-black text-amber-950 truncate">${escapeHtmlSafe(v.icon || "🎟️")} ${escapeHtmlSafe(v.name)}</div>
            <div class="text-xs font-bold text-stone-500">${escapeHtmlSafe(v.time)}・序號 ${escapeHtmlSafe(v.code)}・⭐ ${v.price}</div>
          </div>
        </div>
        <div class="flex items-center justify-end gap-1.5">
          <button type="button" data-vc-refund="${escapeHtmlSafe(v.id || v.code)}" class="pc-vc-refund sanrio-btn px-2.5 py-1 rounded-lg bg-white border border-rose-300 text-rose-600 text-xs font-black">↩️ 取消並退星</button>
          <button type="button" data-vc-fulfill="${escapeHtmlSafe(v.id || v.code)}" class="pc-vc-fulfill sanrio-btn px-3 py-1 rounded-lg bg-gradient-to-r from-[#D3F1E5] to-[#BCE8D7] hover:from-[#C2EBD9] hover:to-[#A8E0CA] border border-[#76C2A5] text-[#154F3B] text-xs font-black shadow-2xs">✓ 已完成兌現</button>
        </div>
      </div>
    `).join("") : `<div class="p-2.5 rounded-xl bg-white border border-amber-200 text-xs font-bold text-stone-500 text-center">目前沒有待兌現的券，孩子兌換後會出現在這裡～</div>`;

    const rewardsHtml = vRewards.length > 0 ? vRewards.map(r => {
      const isEditing = _pcEditVoucherId === r.id;
      if (isEditing) {
        return `
          <div class="p-2.5 rounded-xl bg-sky-50 border-2 border-sky-300 space-y-2">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              <input id="pc-edit-rw-icon" type="text" maxlength="4" value="${escapeHtmlSafe(r.icon || "🎁")}" class="px-2 py-1 rounded-lg border border-sky-300 bg-white text-xs font-black text-center" />
              <input id="pc-edit-rw-name" type="text" maxlength="30" value="${escapeHtmlSafe(r.name)}" class="sm:col-span-2 px-2.5 py-1 rounded-lg border border-sky-300 bg-white text-xs font-bold" />
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input id="pc-edit-rw-price" type="number" min="100" step="100" value="${r.price}" class="w-24 px-2 py-1 rounded-lg border border-sky-300 bg-white text-xs font-black" />
              <label class="flex items-center gap-1 text-xs font-bold text-stone-700 cursor-pointer"><input id="pc-edit-rw-rep" type="checkbox" ${r.repeatable !== false ? "checked" : ""} class="accent-sky-500" />可重複換</label>
              <input id="pc-edit-rw-note" type="text" maxlength="30" placeholder="備註（選填）" value="${escapeHtmlSafe(r.note || "")}" class="flex-1 min-w-[120px] px-2 py-1 rounded-lg border border-sky-300 bg-white text-xs" />
            </div>
            <div class="flex justify-end gap-1.5">
              <button type="button" id="pc-btn-edit-cancel" class="sanrio-btn px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-stone-600 text-xs font-black">取消</button>
              <button type="button" id="pc-btn-edit-save" data-save-rw="${escapeHtmlSafe(r.id)}" class="sanrio-btn px-3 py-1 rounded-lg bg-[#D7EFFA] hover:bg-[#C2E5F7] border border-[#7DBBE0] text-[#1A5478] text-xs font-black">💾 儲存</button>
            </div>
          </div>
        `;
      }
      return `
        <div class="p-2.5 rounded-xl border ${r.enabled !== false ? "bg-white border-pink-200" : "bg-stone-50 border-stone-200 opacity-70"} flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="text-xs sm:text-sm font-black text-stone-800 truncate">${escapeHtmlSafe(r.icon || "🎀")} ${escapeHtmlSafe(r.name)}</div>
            <div class="text-xs font-bold text-amber-700">⭐ ${r.price}・${r.repeatable === false ? "限換 1 次" : "可重複換"}${r.note ? `・${escapeHtmlSafe(r.note)}` : ""}</div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-rw-toggle="${escapeHtmlSafe(r.id)}" class="pc-rw-toggle px-2 py-1 rounded-lg text-xs font-black border ${r.enabled !== false ? "bg-emerald-100 border-emerald-300 text-emerald-800" : "bg-stone-200 border-stone-300 text-stone-600"}">${r.enabled !== false ? "已啟用" : "已停用"}</button>
            <button type="button" data-rw-edit="${escapeHtmlSafe(r.id)}" class="pc-rw-edit px-2 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 text-xs font-black">✏️</button>
            <button type="button" data-rw-del="${escapeHtmlSafe(r.id)}" class="pc-rw-del px-2 py-1 rounded-lg bg-white border border-rose-200 text-rose-500 text-xs font-black">✕</button>
          </div>
        </div>
      `;
    }).join("") : `<div class="p-3 rounded-xl bg-white border border-dashed border-pink-200 text-xs font-bold text-stone-500 text-center">目前尚未建立任何親子兌換券，可從下方「12 項範本庫」快速挑選或自行新增！</div>`;

    const tplHtml = tiers.map(tier => {
      const list = tpls.filter(t => t.tier === tier);
      if (!list.length) return "";
      return `
        <div class="space-y-1">
          <div class="text-xs font-black text-indigo-900">${tier}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            ${list.map(t => {
              const exists = vRewards.some(r => r.name === t.name);
              return `
                <div class="p-2 rounded-xl bg-white border border-indigo-100 flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <div class="text-xs font-black text-stone-800 truncate">${t.icon} ${escapeHtmlSafe(t.name)}</div>
                    <div class="text-xs font-bold text-amber-700">⭐ ${t.price}・${t.repeatable ? "可重複" : "單次"}</div>
                  </div>
                  <button type="button" data-tpl-add="${t.id}" ${exists ? "disabled" : ""} class="pc-tpl-add shrink-0 px-2.5 py-1 rounded-lg text-xs font-black ${exists ? "bg-stone-100 text-stone-400" : "bg-[#D7EFFA] hover:bg-[#C2E5F7] border border-[#7DBBE0] text-[#1A5478]"}">${exists ? "已加入" : "+ 加入"}</button>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }).join("");

    bodyHtml = `
      <div class="p-3 rounded-2xl bg-amber-50/80 border-2 border-amber-200 space-y-2">
        <div class="text-xs sm:text-sm font-black text-amber-950">⏳ 待爸媽確認兌現（${pendingList.length} 筆）</div>
        <div class="space-y-1.5">${pendingHtml}</div>
      </div>

      <div class="p-3 rounded-2xl bg-pink-50/60 border-2 border-pink-200 space-y-2.5">
        <div class="text-xs sm:text-sm font-black text-pink-900">🎁 我的親子兌換券清單（孩子只看得到「已啟用」項目）</div>
        <div class="space-y-1.5">${rewardsHtml}</div>
        <div class="pt-2 border-t border-pink-200/80 space-y-2">
          <div class="text-xs font-black text-sky-900">➕ 自訂新增親子兌換券</div>
          <div class="flex flex-wrap gap-1.5">
            <input id="pc-inp-rw-icon" type="text" maxlength="4" value="🎀" class="w-12 px-2 py-1.5 rounded-xl border border-sky-300 bg-white text-xs font-black text-center" />
            <input id="pc-inp-rw-name" type="text" maxlength="30" placeholder="例如：買一盒彩色筆" class="flex-1 min-w-[140px] px-3 py-1.5 rounded-xl border border-sky-300 text-xs font-bold bg-white" />
            <input id="pc-inp-rw-price" type="number" min="100" step="100" value="1500" class="w-24 px-2.5 py-1.5 rounded-xl border border-sky-300 text-xs font-bold bg-white" />
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label class="flex items-center gap-1.5 text-xs font-bold text-stone-700 cursor-pointer">
              <input id="pc-inp-rw-rep" type="checkbox" checked class="accent-pink-500" /> 可重複兌換
            </label>
            <button id="pc-btn-add-rw" type="button" class="sanrio-btn px-4 py-1.5 rounded-xl bg-[#D7EFFA] hover:bg-[#D7EFFA] text-[#1A5478] text-xs font-black border border-[#7DBBE0]">➕ 新增到清單</button>
          </div>
        </div>
      </div>

      <div class="p-3 rounded-2xl bg-indigo-50/70 border-2 border-indigo-200 space-y-2">
        <button id="pc-btn-toggle-tpl" type="button" class="w-full flex items-center justify-between text-xs sm:text-sm font-black text-indigo-950">
          <span>📚 12 項推薦親子兌換券範本庫（三階預設）</span>
          <span class="px-2 py-0.5 rounded-full bg-white border border-indigo-200 text-xs">${_pcTemplateOpen ? "收合 ▴" : "展開挑選 ▾"}</span>
        </button>
        ${_pcTemplateOpen ? `<div class="space-y-2.5 pt-2 border-t border-indigo-200/70">${tplHtml}</div>` : ""}
      </div>

      ${doneList.length > 0 ? `
        <div class="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
          <div class="text-xs font-black text-stone-600">✅ 最近已完成兌現</div>
          ${doneList.map(v => `<div class="text-xs font-bold text-stone-500 flex justify-between gap-2"><span class="truncate">${escapeHtmlSafe(v.icon || "🎟️")} ${escapeHtmlSafe(v.name)}</span><span class="shrink-0">${escapeHtmlSafe(v.time)}</span></div>`).join("")}
        </div>
      ` : ""}
    `;
  } else if (activeTab === "settings") {
    const maj = state.majorGrade || CLOUD_GRADE;
    const eyeOn = state.eyeRestEnabled !== false;
    const friendMailOn = state.friendMailEnabled !== false;
    bodyHtml = `
      <div class="p-3 rounded-2xl bg-sky-50 border-2 border-sky-200 flex items-center justify-between gap-2">
        <div>
          <div class="text-xs sm:text-sm font-black text-sky-950">🎯 主修年級（防偷降級刷星）</div>
          <div class="text-xs font-bold text-stone-600">切回低於主修年級複習時，星星折算為 30%</div>
        </div>
        <select id="pc-sel-major-grade" class="px-2.5 py-1.5 rounded-xl border-2 border-sky-300 bg-white text-xs font-black text-sky-900 shrink-0">
          ${GRADE_CATALOG.filter(g => g.ready).map(g => `<option value="${g.code}" ${g.code === maj ? "selected" : ""}>${g.label}</option>`).join("")}
        </select>
      </div>

      <div class="p-3 rounded-2xl bg-emerald-50/60 border-2 border-emerald-200 space-y-2.5">
        <label class="flex items-center justify-between gap-2 text-xs sm:text-sm font-black text-stone-800 cursor-pointer">
          <span>👀 護眼休息提醒（不打斷對局，結算後跳出）</span>
          <input id="pc-chk-eye-rest" type="checkbox" ${eyeOn ? "checked" : ""} class="w-4 h-4 accent-pink-500" />
        </label>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs ${eyeOn ? "" : "opacity-50"}">
          <div class="bg-white rounded-xl border border-sky-200 p-2.5 space-y-1.5">
            <div class="font-black text-sky-900">⏱️ 提醒間隔（分）</div>
            <div class="flex items-center gap-1">
              <input id="pc-inp-eye-interval" type="number" min="5" max="60" value="${state.eyeRestIntervalMin || 20}" class="w-16 px-1.5 py-0.5 rounded-lg border border-sky-300 text-center font-black text-sky-900" />
              <span class="text-stone-500 font-bold">分鐘</span>
            </div>
            <div class="flex flex-wrap gap-1">
              ${[15,20,25,30].map(m => `<button type="button" data-pc-eye-min="${m}" class="pc-eye-min-pill px-2 py-0.5 rounded-md text-xs font-black border ${(state.eyeRestIntervalMin||20)===m ? "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]" : "bg-sky-50 text-sky-800 border-sky-200"}">${m}分</button>`).join("")}
            </div>
          </div>
          <div class="bg-white rounded-xl border border-emerald-200 p-2.5 space-y-1.5">
            <div class="flex items-center justify-between gap-1">
              <span class="font-black text-emerald-900">🔒 強制休息（秒）</span>
              <button type="button" id="pc-btn-test-chime" class="px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black">🔔 試聽</button>
            </div>
            <div class="flex items-center gap-1">
              <input id="pc-inp-eye-lock" type="number" min="0" max="600" value="${state.eyeRestLockSec !== undefined ? state.eyeRestLockSec : 60}" class="w-16 px-1.5 py-0.5 rounded-lg border border-emerald-300 text-center font-black text-emerald-900" />
              <span class="text-stone-500 font-bold">秒</span>
            </div>
            <div class="flex flex-wrap gap-1">
              ${[[0,"不鎖"],[30,"30秒"],[60,"1分"],[180,"3分"],[300,"5分"]].map(([s,lbl]) => `<button type="button" data-pc-eye-sec="${s}" class="pc-eye-sec-pill px-2 py-0.5 rounded-md text-xs font-black border ${(state.eyeRestLockSec !== undefined ? state.eyeRestLockSec : 60)===s ? "bg-[#D3F1E5] text-[#154F3B] border-[#76C2A5]" : "bg-emerald-50 text-emerald-800 border-emerald-200"}">${lbl}</button>`).join("")}
            </div>
          </div>
        </div>
      </div>

      <div class="p-3 rounded-2xl bg-indigo-50/70 border-2 border-indigo-200">
        <label class="flex items-center justify-between gap-2 text-xs sm:text-sm font-black text-stone-800 cursor-pointer">
          <div>
            <div>📬 親友互寄明信片功能</div>
            <div class="text-xs font-bold text-stone-500">關閉後隱藏 6 碼地址與寫信；系統信與爸媽鼓勵信不受影響</div>
          </div>
          <input id="pc-chk-friend-mail" type="checkbox" ${friendMailOn ? "checked" : ""} class="w-4 h-4 accent-indigo-500 shrink-0" />
        </label>
      </div>

      <div class="p-3 rounded-2xl bg-[#F8F5FF] border-2 border-[#D0C2F0]">
        <label class="flex items-center justify-between gap-2 text-xs sm:text-sm font-black text-stone-800 cursor-pointer">
          <div>
            <div>AI 成語小幫手（口語兜底・兒童安全白名單）</div>
            <div class="text-xs font-bold text-stone-500">${_pcAiAllowed ? "已連線可用 AI 通行碼：離線查不到口語時可請布丁狗動腦推薦（僅限 1,675 句安全成語庫）" : "需先於右上角「雲端」輸入支援 AI 的家庭通行碼即可啟用"}</div>
          </div>
          <input id="pc-chk-ai-idiom" type="checkbox" ${state.aiIdiomHelperEnabled !== false ? "checked" : ""} class="w-4 h-4 accent-violet-500 shrink-0" />
        </label>
      </div>

      <div class="p-3 rounded-2xl bg-amber-50 border-2 border-amber-200 space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <div class="text-xs sm:text-sm font-black text-amber-950">🔐 4 碼家長密碼鎖</div>
            <div class="text-xs font-bold text-stone-600">${state.parentPin ? "目前保護中：進入家長管理中心或刪除練習副本時需輸入密碼" : "尚未設定密碼，建議設定 4 碼以防孩子誤改設定"}</div>
          </div>
          <div class="flex items-center gap-1.5">
            ${state.parentPin ? `
              <button id="pc-btn-pin-change" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-xl bg-[#D7EFFA] hover:bg-[#C2E5F7] border border-[#7DBBE0] text-[#1A5478] font-black text-xs">🔄 變更密碼</button>
              <button id="pc-btn-pin-lock" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-xl bg-[#FFF0C8] hover:bg-[#FFE1A0] border border-[#E5B05A] text-[#7A4A0A] font-black text-xs">🔒 立即上鎖</button>
            ` : `
              <button id="pc-btn-pin-setup" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-[#FAD9E6] hover:bg-[#F6C4D8] border border-[#DF8EAA] text-[#6E1F3F] font-black text-xs">🔐 設定 4 碼密碼</button>
            `}
          </div>
        </div>
      </div>
    `;
  } else {
    if (typeof activateSubjectLoadout === "function") activateSubjectLoadout("綜合");
  const tb = getTreasureBonuses("綜合");
    const cb = getCollectionBonuses();
    const tr = state.training || { ultLv: 0, atkLv: 0, shieldLv: 0 };
    const petR = (typeof getActivePetBonuses === "function") ? getActivePetBonuses() : { atkBonus: 0, dmgPct: 0, starPct: 0 };
    const flatAtk = tb.atkBonus + cb.atkBonus + (tr.atkLv || 0) * 2 + getLevelAtkBonus() + (petR.atkBonus || 0);
    const ultNeed = tb.ultThreshold || 5;
    bodyHtml = `
      <div class="p-3 rounded-2xl bg-amber-50 border-2 border-amber-200 space-y-2.5">
        <div class="text-xs sm:text-sm font-black text-amber-950">⚔️ 角色數值摘要</div>
        <div class="flex flex-wrap gap-1.5 text-xs font-black text-stone-700">
          <span class="px-2.5 py-1 rounded-full bg-white border border-pink-200">基礎攻擊 +${flatAtk}（${ultNeed}連大絕）</span>
          <span class="px-2.5 py-1 rounded-full bg-white border border-amber-200">星星加成 +${tb.starPct + cb.starPct + (petR.starPct || 0)}%</span>
          <span class="px-2.5 py-1 rounded-full bg-white border border-sky-200">目前版本 ${typeof APP_VERSION !== "undefined" ? APP_VERSION : "v6.20.0"}</span>
        </div>
      </div>

      <div class="p-3 rounded-2xl bg-white border-2 border-sky-200 space-y-2.5">
        <div class="text-xs sm:text-sm font-black text-sky-950">💾 離線存檔代碼備份與還原</div>
        <div class="flex flex-wrap gap-2">
          <button id="pc-btn-export-save" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-[#FFF0C8] hover:bg-[#FFE1A0] border border-[#E5B05A] text-[#7A4A0A] text-xs font-black">📤 複製存檔代碼</button>
          <button id="pc-btn-import-save" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-[#D7EFFA] hover:bg-[#C2E5F7] border border-[#7DBBE0] text-[#1A5478] text-xs font-black">📥 貼上代碼還原</button>
        </div>
        <textarea id="pc-txt-save-code" rows="3" placeholder="點擊「複製存檔代碼」產生備份碼，或在此貼上備份碼後點選「貼上代碼還原」..." class="w-full p-2 rounded-xl border border-sky-300 text-xs font-mono bg-sky-50/40"></textarea>
        <div id="pc-save-code-msg" class="text-xs font-bold text-emerald-700 min-h-[16px]"></div>
      </div>

      <div class="p-3 rounded-2xl bg-pink-50/80 border-2 border-pink-200 space-y-2">
        <div class="text-xs sm:text-sm font-black text-pink-900">🔄 PWA 版本檢查與強制更新</div>
        <button id="pc-btn-check-update" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] hover:from-[#F7CCE0] hover:to-[#F2B5CE] border-2 border-[#DF8EAA] text-[#6E1F3F] text-xs font-black">🔄 檢查並更新版本（${typeof APP_VERSION !== "undefined" ? APP_VERSION : "v6.20.0"}）</button>
        <div id="pc-update-msg" class="text-xs font-bold text-emerald-700 min-h-[16px]"></div>
      </div>
    `;
  }

  const hasPinLock = !!(state && state.parentPin);
  const backLbl = hasPinLock
    ? (_pcLastOpts.fromHome ? "🔒 上鎖並回首頁" : "🔒 上鎖並離開")
    : (_pcLastOpts.fromHome ? "← 返回首頁" : "← 成長紀錄");
  showModal("🛡️ 家長管理中心", `
    <div class="space-y-3">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">${tabsHtml}</div>
      ${bodyHtml}
      ${hasPinLock ? `
        <div class="pt-2 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span class="font-bold text-stone-500">🔒 離開此視窗時將自動重新上鎖，免擔心忘記鎖</span>
          <button id="btn-pc-temp-unlock" type="button" class="sanrio-btn px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-black text-xs">⏱️ 暫時維持解鎖 3 分鐘並離開</button>
        </div>
      ` : ""}
    </div>
  `, false, {
    closeLabel: backLbl,
    onClose: () => {
      if (hasPinLock && typeof lockParentSession === "function") lockParentSession();
      if (_pcLastOpts.fromHome) closeModal(true);
      else if (typeof openRadarAndBackupModal === "function") openRadarAndBackupModal();
      else closeModal(true);
    }
  });

  const btnTempUnlock = document.getElementById("btn-pc-temp-unlock");
  if (btnTempUnlock) {
    btnTempUnlock.addEventListener("click", () => {
      SFX.click();
      if (typeof setParentTempUnlock === "function") setParentTempUnlock(180000);
      if (_pcLastOpts.fromHome) closeModal(true);
      else if (typeof openRadarAndBackupModal === "function") openRadarAndBackupModal();
      else closeModal(true);
    });
  }

  document.querySelectorAll(".pc-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      openParentCenterModal(btn.getAttribute("data-pc-tab"));
    });
  });

  if (activeTab === "weekly") {
    document.querySelectorAll(".pc-qsubj-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.click();
        _pcQuestSubj = btn.getAttribute("data-pc-qsubj") || "國語";
        _pcQuestStageId = "";
        openParentCenterModal("weekly");
      });
    });
    const selStage = document.getElementById("pc-sel-quest-stage");
    if (selStage) {
      selStage.addEventListener("change", () => {
        _pcQuestStageId = selStage.value || "";
      });
    }

    document.querySelectorAll(".pc-qnote-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.click();
        _pcQuestCompanionNote = btn.getAttribute("data-pc-qnote") || "";
        openParentCenterModal("weekly");
      });
    });

    const questMsgEl = document.getElementById("pr-quest-msg");
    const bindDispatch = (btnId, qType) => {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      btn.addEventListener("click", () => {
        SFX.win();
        const res = (typeof dispatchCompanionStudyQuest === "function")
          ? dispatchCompanionStudyQuest(qType, _pcQuestSubj, qType === "exam" ? _pcQuestStageId : "", _pcQuestCompanionNote)
          : { ok: false };
        if (res.ok) {
          openParentCenterModal("weekly");
          const msg2 = document.getElementById("pr-quest-msg");
          if (msg2) {
            msg2.className = "text-xs font-black text-emerald-700 min-h-[14px]";
            msg2.textContent = `✅ ${res.sender} 已放好${res.replaced ? "（並更新）" : ""}今日邀約便條！孩子完成可領 +40⭐・🥚+1`;
          }
        } else if (questMsgEl) {
          questMsgEl.className = "text-xs font-black text-amber-700 min-h-[14px]";
          questMsgEl.textContent = res.reason === "daily_cap"
            ? "🌟 今天已經完成過 1 次特別邀約，明天再派喔！"
            : "🎉 本週 2 次特別邀約都領滿囉！";
        }
      });
    };
    bindDispatch("btn-pr-dispatch-alarm", "alarm");
    bindDispatch("btn-pr-dispatch-exam", "exam");

    const goAlarm = document.getElementById("btn-pr-go-alarm");
    if (goAlarm) goAlarm.addEventListener("click", () => { SFX.click(); if (typeof openMemoryAlarmModal === "function") openMemoryAlarmModal(); });
    const goExam = document.getElementById("btn-pr-go-exam");
    if (goExam) goExam.addEventListener("click", () => { SFX.click(); if (typeof openStarlightExamModal === "function") openStarlightExamModal(_pcQuestSubj); });

    const copyBtn = document.getElementById("btn-pc-copy-report");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        SFX.click();
        const gradeLbl = getGradeMeta(CLOUD_GRADE).label;
        const subjLines = rates.map(r => `・${r.subj}：正確率 ${r.tot > 0 ? r.acc + "%" : "未作答"}｜精通 ${r.starsSum}/${r.maxStars}★（作答 ${r.tot} 題）`).join("\n");
        const weakLine = topWeakTags.length ? topWeakTags.map(([t, c]) => `${t}(錯${c}次)`).join("、") : "無明顯弱點";
        const reportTxt = [
          `🌟 三麗鷗學科 RPG 學習週報（${getTodayStr()}）`,
          `📚 年級：${gradeLbl}｜本週活躍：${activeDaysCnt}/7 天｜本週答對：${correctCnt} 題`,
          `📊 五科表現：`,
          subjLines,
          `🎯 建議優先複習：${weakLine}`
        ].join("\n");
        const msgEl = document.getElementById("pc-report-msg");
        const done = () => { if (msgEl) msgEl.textContent = "✅ 已複製學習週報！可直接貼到 LINE 或記事本保存。"; };
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(reportTxt).then(done).catch(done);
          } else done();
        } catch (e) { done(); }
      });
    }

    if (!alreadySent) {
      let pickedRole = PARENT_ROLES[0].label;
      let prComposing = false;
      const msgInput = document.getElementById("inp-pr-msg");
      if (msgInput) {
        msgInput.addEventListener("compositionstart", () => { prComposing = true; });
        msgInput.addEventListener("compositionend", () => { prComposing = false; });
      }
      document.querySelectorAll(".btn-pr-role").forEach(b => {
        b.addEventListener("click", () => {
          SFX.click();
          pickedRole = b.getAttribute("data-parent-role") || PARENT_ROLES[0].label;
          document.querySelectorAll(".btn-pr-role").forEach(x => {
            const act = x === b;
            x.className = `btn-pr-role sanrio-btn px-2.5 py-1 rounded-full text-xs font-black border-2 ${act ? "bg-[#FAD9E6] text-[#6E1F3F] border-[#DF8EAA]" : "bg-[#FFFDF9] text-rose-800 border-[#F0D2DC]"}`;
          });
        });
      });
      document.querySelectorAll(".btn-pr-quick").forEach(b => {
        b.addEventListener("click", () => {
          SFX.click();
          if (msgInput) msgInput.value = b.getAttribute("data-parent-note") || "";
        });
      });
      const aiDraftBtn = document.getElementById("btn-pr-ai-draft");
      const aiDraftSlot = document.getElementById("pr-ai-draft-slot");
      if (aiDraftBtn && aiDraftSlot) {
        const PR_DRAFT_DAILY_KEY = "sanrio_rpg_pr_draft_daily_v1";
        const PR_DRAFT_CAP = (typeof getCloudAiQuotaCap === "function") ? getCloudAiQuotaCap(5) : 5;
        aiDraftBtn.addEventListener("click", () => {
          SFX.click();
          const canDraftAi = (typeof isCloudAiAllowed === "function")
            ? !!isCloudAiAllowed()
            : !!(typeof cloudSession === "object" && cloudSession && cloudSession.apiUrl && cloudSession.familyKey && cloudSession.aiAllowed !== false);
          if (!canDraftAi) return;
          if (typeof navigator !== "undefined" && navigator.onLine === false) {
            aiDraftSlot.classList.remove("hidden");
            aiDraftSlot.innerHTML = `<div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">💡 目前離線中，可直接點上方快速鼓勵語喔！</div>`;
            return;
          }
          const td = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
          let usedD = 0;
          try { const o = JSON.parse(localStorage.getItem(PR_DRAFT_DAILY_KEY) || "null"); if (o && o.date === td) usedD = Number(o.count) || 0; } catch (_) {}
          if (usedD >= PR_DRAFT_CAP) {
            aiDraftSlot.classList.remove("hidden");
            aiDraftSlot.innerHTML = `<div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">💡 今日草稿靈感已達 ${PR_DRAFT_CAP} 次上限，可直接微調上方句子！</div>`;
            return;
          }
          aiDraftBtn.disabled = true;
          aiDraftSlot.classList.remove("hidden");
          aiDraftSlot.innerHTML = `<div class="p-2 rounded-xl bg-[#F8F5FF] border border-[#D4C3F0] text-xs font-black text-[#4A2E7A] animate-pulse text-center">✨ 正在為你擬 2 句本週專屬鼓勵信…</div>`;
          fetch(cloudSession.apiUrl, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              action: "draftParentLetter",
              familyKey: cloudSession.familyKey || "",
              grade: (typeof CLOUD_GRADE === "string" && CLOUD_GRADE) ? CLOUD_GRADE : "G4",
              senderRole: pickedRole,
              activeDays: activeDaysCnt,
              correctCnt: correctCnt,
              subjects: subjList,
              towerFloors: towerFloors,
              libStamps: totalLibStamps,
              petCnt: petCnt,
              cinnamonUnlocked: !!(state && state.cinnamonUnlocked)
            })
          })
            .then(r => (r && r.ok) ? r.json() : null)
            .then(data => {
              aiDraftBtn.disabled = false;
              if (!data || !data.ok || !Array.isArray(data.drafts) || !data.drafts.length) {
                aiDraftSlot.innerHTML = `<div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">💡 ${escapeHtmlSafe((data && data.error) || "靈感整理失敗，請再試一次！")}</div>`;
                return;
              }
              try { localStorage.setItem(PR_DRAFT_DAILY_KEY, JSON.stringify({ date: td, count: usedD + 1 })); } catch (_) {}
              aiDraftSlot.innerHTML = data.drafts.map(d => `
                <button type="button" data-pr-draft-txt="${escapeHtmlSafe(d.text)}" class="btn-pr-use-draft sanrio-btn w-full p-2 rounded-xl bg-white hover:bg-[#FFF5F8] border border-[#DFB9E8] text-left space-y-0.5 shadow-2xs">
                  <div class="text-[10.5px] font-black text-[#5B3A8C]">✨ ${escapeHtmlSafe(d.style)}（點一下帶入）</div>
                  <div class="text-xs font-bold text-stone-800 leading-snug">${escapeHtmlSafe(d.text)}</div>
                </button>`).join("");
              aiDraftSlot.querySelectorAll(".btn-pr-use-draft").forEach(db => {
                db.addEventListener("click", () => {
                  SFX.click();
                  if (msgInput) msgInput.value = db.getAttribute("data-pr-draft-txt") || "";
                });
              });
            })
            .catch(() => {
              aiDraftBtn.disabled = false;
              aiDraftSlot.innerHTML = `<div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">💡 連線忙碌中，請稍後再試或點上方快速語！</div>`;
            });
        });
      }
      const sendBtn = document.getElementById("btn-pr-send-mail");
      if (sendBtn) {
        sendBtn.addEventListener("click", () => {
          if (prComposing) return;
          SFX.click();
          const errEl = document.getElementById("pr-mail-err");
          const bodyTxt = String((msgInput && msgInput.value) || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 40);
          if (!bodyTxt) {
            if (errEl) errEl.textContent = "請先選一句或寫一句鼓勵孩子的話喔！";
            return;
          }
          if (state.weekly && state.weekly.parentMailSent) {
            openParentCenterModal("weekly");
            return;
          }
          const wkKey = (state.weekly && state.weekly.weekKey) || (typeof getWeekKey === "function" ? getWeekKey() : getTodayStr());
          if (typeof pushMailboxItem === "function") {
            pushMailboxItem({
              id: `parent_weekly_${wkKey}`,
              category: "parent",
              sender: pickedRole,
              title: "💌 本週爸媽的星光鼓勵信",
              body: bodyTxt,
              rewards: { stars: 80, exp: 60, eggStep: 0 },
              giftBox: true
            });
          }
          if (state.weekly) state.weekly.parentMailSent = true;
          saveState();
          if (typeof renderHUD === "function") renderHUD();
          if (typeof cloudSession !== "undefined" && cloudSession && cloudSession.loggedIn && typeof pushToCloud === "function") {
            pushToCloud(true).catch(() => {});
          }
          SFX.win();
          if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.55 } });
          openParentCenterModal("weekly");
        });
      }
    }
  } else if (activeTab === "voucher") {
    document.querySelectorAll(".pc-vc-fulfill").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.win();
        const vid = btn.getAttribute("data-vc-fulfill");
        const v = (state.redeemedVouchers || []).find(x => x && (x.id === vid || x.code === vid));
        if (v) { v.fulfilled = true; v.used = true; saveState(); }
        openParentCenterModal("voucher");
      });
    });
    document.querySelectorAll(".pc-vc-refund").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.dataset.armed !== "1") {
          SFX.click();
          btn.dataset.armed = "1";
          btn.textContent = "確定退星？";
          btn.className = "pc-vc-refund sanrio-btn px-2.5 py-1 rounded-lg bg-[#FAD9E6] border border-[#DF8EAA] text-[#6E1F3F] text-xs font-black";
          setTimeout(() => { if (btn && btn.dataset.armed === "1") { btn.dataset.armed = "0"; btn.textContent = "↩️ 取消並退星"; btn.className = "pc-vc-refund sanrio-btn px-2.5 py-1 rounded-lg bg-white border border-rose-300 text-rose-600 text-xs font-black"; } }, 3000);
          return;
        }
        SFX.click();
        const vid = btn.getAttribute("data-vc-refund");
        const idx = (state.redeemedVouchers || []).findIndex(x => x && (x.id === vid || x.code === vid) && !x.fulfilled);
        if (idx >= 0) {
          const item = state.redeemedVouchers[idx];
          state.stars = (state.stars || 0) + (Number(item.price) || 0);
          state.redeemedVouchers.splice(idx, 1);
          saveState();
          renderHUD();
        }
        openParentCenterModal("voucher");
      });
    });
    document.querySelectorAll(".pc-rw-toggle").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.click();
        const rid = btn.getAttribute("data-rw-toggle");
        const r = (state.customRewards || []).find(x => x && x.id === rid);
        if (r) { r.enabled = (r.enabled === false); saveState(); }
        openParentCenterModal("voucher");
      });
    });
    document.querySelectorAll(".pc-rw-edit").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.click();
        _pcEditVoucherId = btn.getAttribute("data-rw-edit") || "";
        openParentCenterModal("voucher");
      });
    });
    const cancelEdit = document.getElementById("pc-btn-edit-cancel");
    if (cancelEdit) cancelEdit.addEventListener("click", () => { SFX.click(); _pcEditVoucherId = ""; openParentCenterModal("voucher"); });
    const saveEdit = document.getElementById("pc-btn-edit-save");
    if (saveEdit) saveEdit.addEventListener("click", () => {
      const rid = saveEdit.getAttribute("data-save-rw");
      const r = (state.customRewards || []).find(x => x && x.id === rid);
      if (r) {
        const nm = String((document.getElementById("pc-edit-rw-name") || {}).value || "").trim();
        const pr = parseInt((document.getElementById("pc-edit-rw-price") || {}).value, 10);
        if (nm) r.name = nm;
        if (!isNaN(pr) && pr >= 100) r.price = pr;
        r.icon = String((document.getElementById("pc-edit-rw-icon") || {}).value || "🎀").trim() || "🎀";
        r.repeatable = !!(document.getElementById("pc-edit-rw-rep") || {}).checked;
        r.note = String((document.getElementById("pc-edit-rw-note") || {}).value || "").trim();
        saveState();
      }
      SFX.win();
      _pcEditVoucherId = "";
      openParentCenterModal("voucher");
    });
    document.querySelectorAll(".pc-rw-del").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.dataset.armed !== "1") {
          SFX.click();
          btn.dataset.armed = "1";
          btn.textContent = "刪？";
          btn.className = "pc-rw-del px-2 py-1 rounded-lg bg-[#FAD9E6] border border-[#DF8EAA] text-[#6E1F3F] text-xs font-black";
          setTimeout(() => { if (btn && btn.dataset.armed === "1") { btn.dataset.armed = "0"; btn.textContent = "✕"; btn.className = "pc-rw-del px-2 py-1 rounded-lg bg-white border border-rose-200 text-rose-500 text-xs font-black"; } }, 3000);
          return;
        }
        SFX.click();
        const rid = btn.getAttribute("data-rw-del");
        state.customRewards = (state.customRewards || []).filter(x => x && x.id !== rid);
        saveState();
        openParentCenterModal("voucher");
      });
    });
    const addRwBtn = document.getElementById("pc-btn-add-rw");
    if (addRwBtn) addRwBtn.addEventListener("click", () => {
      const name = String((document.getElementById("pc-inp-rw-name") || {}).value || "").trim();
      const price = parseInt((document.getElementById("pc-inp-rw-price") || {}).value, 10);
      if (!name || isNaN(price) || price < 100) return;
      const icon = String((document.getElementById("pc-inp-rw-icon") || {}).value || "🎀").trim() || "🎀";
      const repeatable = !!(document.getElementById("pc-inp-rw-rep") || {}).checked;
      if (!Array.isArray(state.customRewards)) state.customRewards = [];
      state.customRewards.push({ id: "rw_" + Date.now(), icon, name, price, enabled: true, repeatable, note: "" });
      SFX.win();
      saveState();
      openParentCenterModal("voucher");
    });
    const toggleTpl = document.getElementById("pc-btn-toggle-tpl");
    if (toggleTpl) toggleTpl.addEventListener("click", () => { SFX.click(); _pcTemplateOpen = !_pcTemplateOpen; openParentCenterModal("voucher"); });
    document.querySelectorAll(".pc-tpl-add").forEach(btn => {
      btn.addEventListener("click", () => {
        const tid = btn.getAttribute("data-tpl-add");
        const tpl = (typeof VOUCHER_TEMPLATES !== "undefined" ? VOUCHER_TEMPLATES : []).find(t => t.id === tid);
        if (!tpl) return;
        if (!Array.isArray(state.customRewards)) state.customRewards = [];
        if (!state.customRewards.some(r => r.name === tpl.name)) {
          state.customRewards.push({ id: "rw_" + Date.now() + "_" + Math.floor(Math.random()*90+10), icon: tpl.icon, name: tpl.name, price: tpl.price, enabled: true, repeatable: tpl.repeatable, note: "" });
          SFX.win();
          saveState();
        }
        openParentCenterModal("voucher");
      });
    });
  } else if (activeTab === "settings") {
    const selMaj = document.getElementById("pc-sel-major-grade");
    if (selMaj) {
      selMaj.addEventListener("change", () => {
        state.majorGrade = selMaj.value;
        saveState();
        const meta = getGradeMeta(CLOUD_GRADE);
        const sub = document.getElementById("header-grade-subtitle");
        if (sub) sub.textContent = isReviewMode() ? "📚 重溫模式（星星 30%）" : "國・數・自・社・英";
        openParentCenterModal("settings");
      });
    }
    const chkEye = document.getElementById("pc-chk-eye-rest");
    if (chkEye) chkEye.addEventListener("change", () => { state.eyeRestEnabled = chkEye.checked; saveState(); openParentCenterModal("settings"); });
    const inpMin = document.getElementById("pc-inp-eye-interval");
    if (inpMin) inpMin.addEventListener("change", () => {
      state.eyeRestIntervalMin = Math.max(5, Math.min(60, Math.round(Number(inpMin.value) || 20)));
      eyeActiveElapsedSec = 0; eyeRestPending = false; saveState(); openParentCenterModal("settings");
    });
    document.querySelectorAll(".pc-eye-min-pill").forEach(b => b.addEventListener("click", () => {
      SFX.click(); state.eyeRestIntervalMin = Number(b.dataset.pcEyeMin) || 20;
      eyeActiveElapsedSec = 0; eyeRestPending = false; saveState(); openParentCenterModal("settings");
    }));
    const inpLock = document.getElementById("pc-inp-eye-lock");
    if (inpLock) inpLock.addEventListener("change", () => {
      state.eyeRestLockSec = Math.max(0, Math.min(600, Math.round(Number(inpLock.value) || 0)));
      saveState(); openParentCenterModal("settings");
    });
    document.querySelectorAll(".pc-eye-sec-pill").forEach(b => b.addEventListener("click", () => {
      SFX.click(); state.eyeRestLockSec = Number(b.dataset.pcEyeSec); saveState(); openParentCenterModal("settings");
    }));
    const chimeBtn = document.getElementById("pc-btn-test-chime");
    if (chimeBtn) chimeBtn.addEventListener("click", () => { unlockEyeChimeAudio(); playEyeRestCompleteChime(); });
    const chkFm = document.getElementById("pc-chk-friend-mail");
    if (chkFm) chkFm.addEventListener("change", () => {
      state.friendMailEnabled = chkFm.checked; saveState();
      if (typeof cloudSession !== "undefined" && cloudSession && cloudSession.loggedIn && typeof pushToCloud === "function") pushToCloud(true).catch(() => {});
      openParentCenterModal("settings");
    });
    const chkAiIdiom = document.getElementById("pc-chk-ai-idiom");
    if (chkAiIdiom) chkAiIdiom.addEventListener("change", () => {
      state.aiIdiomHelperEnabled = chkAiIdiom.checked; saveState();
      if (typeof cloudSession !== "undefined" && cloudSession && cloudSession.loggedIn && typeof pushToCloud === "function") pushToCloud(true).catch(() => {});
      openParentCenterModal("settings");
    });
    const btnSetup = document.getElementById("pc-btn-pin-setup");
    if (btnSetup) btnSetup.addEventListener("click", () => { SFX.click(); openParentPinPrompt(() => openParentCenterModal("settings"), "setup", () => openParentCenterModal("settings")); });
    const btnChg = document.getElementById("pc-btn-pin-change");
    if (btnChg) btnChg.addEventListener("click", () => { SFX.click(); openParentPinPrompt(() => openParentCenterModal("settings"), "setup", () => openParentCenterModal("settings")); });
    const btnLock = document.getElementById("pc-btn-pin-lock");
    if (btnLock) btnLock.addEventListener("click", () => {
      SFX.click(); parentUnlockedSession = false;
      if (_pcLastOpts.fromHome) closeModal(true);
      else openRadarAndBackupModal();
    });
  } else {
    const expBtn = document.getElementById("pc-btn-export-save");
    if (expBtn) expBtn.addEventListener("click", () => {
      SFX.click();
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
      const box = document.getElementById("pc-txt-save-code");
      box.value = code; box.select();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).catch(() => document.execCommand("copy"));
        else document.execCommand("copy");
      } catch (e) {}
      document.getElementById("pc-save-code-msg").textContent = "✅ 已產生並複製存檔代碼！請妥善保存。";
    });
    const impBtn = document.getElementById("pc-btn-import-save");
    if (impBtn) impBtn.addEventListener("click", () => {
      const raw = (document.getElementById("pc-txt-save-code").value || "").trim();
      const msg = document.getElementById("pc-save-code-msg");
      if (!raw) { msg.textContent = "⚠️ 請先貼上存檔代碼再點還原喔！"; return; }
      try {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(raw))));
        if (typeof parsed !== "object" || parsed === null || typeof parsed.stars !== "number") throw new Error("Invalid save");
        state = (typeof migrateSave === "function") ? migrateSave(parsed) : { ...cloneDefaultState(), ...parsed };
        if (typeof resolveAllStageCinPlaceholders === "function") resolveAllStageCinPlaceholders();
        saveState(); applyFontScale(state.fontScale || "md"); renderHUD(); renderMap(); SFX.win();
        msg.textContent = "🎉 存檔還原成功！所有等級、寶物與成就都已載入。";
      } catch (e) {
        msg.textContent = "❌ 存檔代碼格式不正確，請確認是否完整複製。";
      }
    });
    const updBtn = document.getElementById("pc-btn-check-update");
    if (updBtn) updBtn.addEventListener("click", () => {
      SFX.click();
      const msg = document.getElementById("pc-update-msg");
      if (msg) msg.textContent = "🔍 正在連線檢查最新版本...";
      if (typeof checkForAppUpdate === "function") {
        checkForAppUpdate(true).then((res) => {
          if (!msg) return;
          if (res && res.hasUpdate) {
            msg.textContent = `🎉 發現新版 ${res.remoteVer}！正在清除快取並更新...`;
            forceReloadLatestApp(res.remoteVer);
          } else {
            msg.innerHTML = `✅ 目前已是最新版（${APP_VERSION}）！<button id="pc-btn-hard-reload" class="ml-2 underline text-pink-600 font-black">點此強制重整畫面</button>`;
            const hr = document.getElementById("pc-btn-hard-reload");
            if (hr) hr.addEventListener("click", () => forceReloadLatestApp(APP_VERSION));
          }
        });
      }
    });
  }
}
