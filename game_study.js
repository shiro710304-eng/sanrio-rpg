// 布丁狗＆帕恰狗的知識大冒險｜模組：game_study.js (v6.8.1)
// 此檔案由 split_phase2.py 自動自 index.html 拆出，請依序於 index.html 載入。

// ====== 9. CONSOLIDATED HUBS (方案A) & PLAY GUIDE MANUAL ======
let guideTab = "cottage";

function getHomeHubBar(activeKey) {
  return `
    <div id="home-hub-switcher-bar" class="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-pink-100/90 border border-pink-200">
      <button id="sw-home-shop" class="sanrio-btn py-1.5 px-2.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap ${activeKey === 'shop' ? 'bg-white text-pink-600 shadow-sm' : 'bg-transparent text-pink-800/80'}">🏠 冒險小屋</button>
      <button id="sw-home-hub" class="sanrio-btn py-1.5 px-2.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap ${activeKey === 'hub' ? 'bg-white text-amber-700 shadow-sm' : 'bg-transparent text-pink-800/80'}">🌟 星星樂園</button>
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
  const bCls = "book-hub-btn sanrio-btn py-1.5 px-1 rounded-xl border-2 font-black flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 whitespace-nowrap";
  return `
    <div class="book-hub-bar grid grid-cols-4 gap-1.5 pb-2 border-b border-emerald-100">
      <button id="sw-book-daily" class="${bCls} ${activeKey === 'daily' ? 'bg-[#FDE2EA] text-[#8E2A4A] border-[#E495AE] shadow-2xs' : 'bg-[#FFFDF9] text-[#8A4460] border-[#F0D2DC] hover:bg-rose-50/70'}"><span>📅</span><span>每日委託</span></button>
      <button id="sw-book-dex" class="${bCls} ${activeKey === 'dex' ? 'bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0] shadow-2xs' : 'bg-[#FFFDF9] text-[#28587A] border-[#C5DFEE] hover:bg-sky-50/70'}"><span>📖</span><span>圖鑑 ${(state.treasures||[]).length}/${TREASURES.length}</span></button>
      <button id="sw-book-ach" class="${bCls} relative ${activeKey === 'ach' ? 'bg-[#D6F0E4] text-[#1E5D46] border-[#7BC2A4] shadow-2xs' : 'bg-[#FFFDF9] text-[#266047] border-[#BEE0CE] hover:bg-emerald-50/70'}"><span>🏆</span><span>成就 ${(state.achievements||[]).length}/${ACHIEVEMENTS.length}</span>${unc > 0 ? `<span class="absolute -top-1.5 -right-1 bg-[#E36B84] text-white text-[9px] px-1 rounded-full">${unc}</span>` : ""}</button>
      <button id="sw-book-radar" class="${bCls} ${activeKey === 'radar' ? 'bg-[#E2E4FA] text-[#373982] border-[#9AA0DF] shadow-2xs' : 'bg-[#FFFDF9] text-[#45478A] border-[#D2D5F0] hover:bg-indigo-50/70'}"><span>📊</span><span>成長紀錄</span></button>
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
  const tb = getTreasureBonuses("");
  const cb = getCollectionBonuses();
  const tr = state.training || { ultLv: 0, atkLv: 0, shieldLv: 0 };
  const petR = (typeof getActivePetBonuses === "function") ? getActivePetBonuses() : { atkBonus: 0, dmgPct: 0, starPct: 0 };
  const lvAtk = getLevelAtkBonus();
  const flatAtk = tb.atkBonus + cb.atkBonus + (tr.atkLv || 0) * 2 + lvAtk + (petR.atkBonus || 0);
  const ultBonus = (tr.ultLv || 0) * 10 + cb.ultBonus;
  const ultNeed = tb.ultThreshold || 5;
  const dmgMult = (tb.dmgMult || 1) * (1 + (petR.dmgPct || 0) / 100);
  const cpScore = Math.round((20 + flatAtk) * dmgMult * 12 + (state.level || 1) * 15 + (state.paragonStars || 0) * 120 + (state.treasures || []).length * 10 + (state.ownedItems || []).length * 8);
  const cpRank = cpScore >= 2600 ? { code: "SSS 👑", cls: "from-amber-400 via-pink-500 to-purple-500 text-white" }
    : (cpScore >= 1900 ? { code: "SS 🔥", cls: "from-rose-500 to-amber-400 text-white" }
    : (cpScore >= 1300 ? { code: "S ⭐", cls: "from-amber-400 to-yellow-300 text-amber-950" }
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
              ? `<button data-drill-stage="${targetId}" class="btn-radar-drill sanrio-btn shrink-0 px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-black">${targetId === "__PURIFY__" ? "🔮 淨化錯題" : "🎯 立刻特訓"}</button>`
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
  const todayKey = (typeof getTodayDateStr === "function") ? getTodayDateStr() : "2026-12-03";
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
    { id: "g2", label: "📒 逛逛寶箱" },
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

  showModal("📖 冒險手冊｜成長紀錄與設定", `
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
            <div class="font-black text-pink-700 leading-snug">🌸 粉紅實線・答對題數</div>
            <div class="font-bold text-stone-600 leading-snug">這科答對越多題，範圍越大！</div>
          </div>
          <div class="pt-1.5 border-t border-pink-100">
            <div class="font-black text-sky-700 leading-snug">⭐ 藍色虛線・關卡星星</div>
            <div class="font-bold text-stone-600 leading-snug">拿到越多關卡星星，線條越滿！</div>
          </div>
        </div>
        <div class="grid grid-cols-5 gap-1">${rateRows}</div>
      </div>

      <div class="p-3 rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50 to-pink-50 border-2 border-amber-200 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs sm:text-sm font-black text-amber-900">🧭 今天我想自己決定</div>
          ${selfGoal && !selfGoal.done ? `<button id="btn-self-goal-done" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-black">✅ 我做到囉！</button>` : ""}
        </div>
        <div class="grid grid-cols-3 gap-1.5">
          ${SELF_GOALS.map(g => {
            const picked = selfGoal && selfGoal.id === g.id;
            return `<button type="button" data-self-goal="${g.id}" class="btn-pick-self-goal py-1.5 px-1 rounded-xl text-[11px] font-black border-2 ${picked ? (selfGoal.done ? "bg-emerald-500 text-white border-emerald-600" : "bg-pink-500 text-white border-pink-600") : "bg-white text-stone-700 border-amber-200 hover:bg-amber-50"}">${g.label}</button>`;
          }).join("")}
        </div>
        ${selfGoal ? `<div class="p-2 rounded-xl bg-white/90 border border-amber-200 text-xs font-black ${selfGoal.done ? "text-emerald-800" : "text-amber-900"}">${selfGoal.done ? GOAL_DONE_LINES[dayNum % GOAL_DONE_LINES.length] : GOAL_PICK_LINES[dayNum % GOAL_PICK_LINES.length]}</div>` : `<div class="text-[11px] font-bold text-stone-500 text-center">點一顆你想做的小目標，幫自己安排今天的冒險節奏吧！</div>`}
      </div>

      <div class="p-3 rounded-2xl bg-sky-50/70 border-2 border-sky-200 space-y-2.5">
        <div class="text-xs sm:text-sm font-black text-sky-900">🌱 我的冒險足跡與節奏</div>
        <div class="grid grid-cols-4 gap-1.5 text-center">
          <div class="p-1.5 rounded-xl bg-white border border-sky-100"><div class="text-[10px] text-stone-500 font-bold">累計答對</div><div class="text-xs font-black text-emerald-700">${state.totalCorrect || 0} 題</div></div>
          <div class="p-1.5 rounded-xl bg-white border border-sky-100"><div class="text-[10px] text-stone-500 font-bold">近7天打卡</div><div class="text-xs font-black text-sky-700">${recent7Days} / 7 天</div></div>
          <div class="p-1.5 rounded-xl bg-white border border-sky-100"><div class="text-[10px] text-stone-500 font-bold">最高連擊</div><div class="text-xs font-black text-amber-600">${state.maxCombo || 0} 連</div></div>
          <div class="p-1.5 rounded-xl bg-white border border-sky-100"><div class="text-[10px] text-stone-500 font-bold">目前連勝</div><div class="text-xs font-black text-rose-600">${state.winStreak || 0} 場</div></div>
        </div>
        <div class="p-2.5 rounded-2xl bg-white border-2 border-pink-200 flex items-center gap-2.5">
          <div class="w-10 h-10 rounded-full bg-amber-50 border-2 border-amber-300 overflow-hidden shrink-0"><img src="${capR.avatar}" alt="${capR.name}" class="w-full h-full object-cover" /></div>
          <div class="text-xs font-bold text-stone-700 leading-relaxed"><strong class="text-pink-700">${capR.name}：</strong>${coachLine}</div>
        </div>
      </div>

      <div class="p-3 rounded-2xl bg-white border-2 border-amber-200 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-1.5">
          <div class="text-xs sm:text-sm font-black text-amber-900">🎯 下次可以再熟練的主題</div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${wrongCnt > 0 ? `<button id="btn-radar-purify" class="sanrio-btn px-2.5 py-1 rounded-xl bg-purple-500 hover:bg-purple-600 text-white text-[11px] font-black whitespace-nowrap">⏰ 記憶小鬧鐘 (${typeof getDueWrongEntries === "function" ? getDueWrongEntries().length : wrongCnt}/${wrongCnt})</button>` : ""}
            <button id="btn-radar-exam" type="button" class="sanrio-btn px-2.5 py-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-black whitespace-nowrap">🎯 去練【${studentWeakSubj}】主題</button>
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
        <span class="shrink-0 px-3 py-1.5 rounded-full bg-indigo-500 text-white text-xs font-black">進入 ➜</span>
      </button>
    </div>
  `, false, { closeLabel: "🗺️ 返回地圖" });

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
    if (list.length > 80) list.length = 80;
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

// ====== 🍮 v6.6.5 布丁狗生字＆成語小助手（支援 cardOnly 純淨詳解模式、淨化釋義、大字翻課本與精簡選單） ======
async function openZhHelperModal(opts = {}) {
  const fromCottage = !!opts.fromCottage;
  const cardOnly = !!opts.cardOnly;
  const onBackToChest = typeof opts.onBackToChest === "function" ? opts.onBackToChest : null;
  const closeBack = cardOnly && onBackToChest
    ? { closeLabel: "← 回國語小詞本", onClose: onBackToChest }
    : (fromCottage
      ? { closeLabel: "🏡 回小屋", onClose: () => openShopAndCottageModal() }
      : { closeLabel: "← 返回" });
  const modalTitle = cardOnly ? "📒 國語小詞本・詳解卡" : "🍮 布丁狗生字＆成語小助手";

  showModal(modalTitle, `
    <div class="py-10 text-center space-y-2.5">
      <div class="w-16 h-16 mx-auto rounded-full bg-amber-50 border-2 border-amber-300 overflow-hidden animate-bounce"><img src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></div>
      <div class="text-sm font-black text-amber-900">布丁狗正在幫你打開魔法小字典…</div>
    </div>
  `, false, closeBack);

  let db = null;
  try {
    db = await loadZhHelperBank();
  } catch (err) {
    showModal(modalTitle, `<div class="p-5 text-center space-y-2"><div class="text-3xl">🌧️</div><div class="text-sm font-black text-rose-700">${escapeHtmlSafe(err.message || "暫時無法載入小字典")}</div></div>`, false, closeBack);
    return;
  }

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
  let pickedIdiom = null;
  let pickedCommonWord = null;
  let onlineIdiomState = null;
  let onlineWordState = null;
  let onlyPoly = false;
  let pickedCharObj = null;
  let showTeachFormFor = "";
  let strokeAnimTimer = null;
  let activeFilterPanel = null;
  let idiomReturnOrigin = null;

  const stopStrokeAnim = () => {
    if (strokeAnimTimer) { clearInterval(strokeAnimTimer); strokeAnimTimer = null; }
  };

  const IDIOM_CATS = [
    { key: "心情與神態", icon: "😊" },
    { key: "品格與態度", icon: "🌟" },
    { key: "學習與智慧", icon: "💡" },
    { key: "人際與溝通", icon: "🤝" },
    { key: "自然與寫景", icon: "🌿" },
    { key: "生活與處事", icon: "🧭" }
  ];
  let idiomSubCat = "";
  let extIdiomsLoaded = Array.isArray(window.SANRIO_ZH_IDIOMS_EXT);
  const allIdioms = Array.isArray(db.idioms) ? [...db.idioms] : [];
  const idiomMap = new Map();
  const rebuildIdiomIndex = () => {
    allIdioms.length = 0;
    const core = Array.isArray(db.idioms) ? db.idioms : [];
    const ext = Array.isArray(window.SANRIO_ZH_IDIOMS_EXT) ? window.SANRIO_ZH_IDIOMS_EXT : [];
    core.forEach(it => { if (it && it[0]) { allIdioms.push(it); idiomMap.set(it[0], it); } });
    ext.forEach(it => { if (it && it[0] && !idiomMap.has(it[0])) { allIdioms.push(it); idiomMap.set(it[0], it); } });
  };
  rebuildIdiomIndex();
  const resolveIdiomCin = (txt) => {
    const cinOk = !!(typeof state === "object" && state && state.cinnamonUnlocked);
    return String(txt || "").replace(/\{\{CIN_ZH\}\}/g, cinOk ? "大耳狗" : "雲朵好友");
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
  const seedDay = Number(String((typeof getTodayDateStr === "function") ? getTodayDateStr() : "20261202").replace(/-/g, "")) || 1;
  let surpriseIdx = seedDay % Math.max(1, polyKeys.length);
  let dailyIdiomIdx = (seedDay * 7 + 3) % Math.max(1, allIdioms.length);

  const findWordsForChar = (ch) => (db.words || []).filter(w => w[3] && w[3].includes(ch)).slice(0, 6);
  const findCharEntries = (ch) => (db.chars || []).filter(c => c[3] === ch);
  const findIdiomsForChar = (ch) => allIdioms.filter(it => it[0] && it[0].includes(ch)).slice(0, 6);
  const findCommonWordsForChar = (ch) => allCommonWords.filter(cw => cw[0] && cw[0].includes(ch)).slice(0, 5);

  const jumpToIdiom = (term) => {
    const t = String(term || "").trim();
    if (!t) return;
    stopStrokeAnim();
    if (mode !== "idiom") {
      idiomReturnOrigin = {
        mode,
        queryTxt,
        pickedCharObj: pickedCharObj ? { ...pickedCharObj } : null,
        pickedCommonWord
      };
      idiomCat = "";
      idiomSubCat = "";
    }
    mode = "idiom";
    idiomQuery = "";
    activeFilterPanel = null;
    const off = idiomMap.get(t);
    if (off) {
      pickedIdiom = off;
      onlineIdiomState = null;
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
      if (!onlineIdiomState || onlineIdiomState.term !== t) return;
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
      if (!onlineWordState || onlineWordState.term !== t) return;
      onlineWordState = {
        term: t, loading: false, status: res.status || "not_found", source: res.source || "", info: res.info || null
      };
      renderHelper();
    });
  };

  // Handle initial query/idiom/word if opened directly from Magic Chest
  let needInitialOnlineWord = "";
  if (opts.initialIdiom) {
    const off = idiomMap.get(opts.initialIdiom);
    if (off) pickedIdiom = off;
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
      return `<button type="button" data-teach-term="${escapeHtmlSafe(term)}" class="btn-open-teach sanrio-btn px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-black shadow-xs">📝 我找到答案了，教布丁狗！</button>`;
    }
    const existing = ensureZhPocketState().customDict[term] || {};
    return `
      <div class="p-3 rounded-2xl bg-white border-2 border-amber-300 text-left space-y-2 mt-2">
        <div class="text-xs font-black text-amber-900">🌟 當布丁狗的小老師！寫下「${escapeHtmlSafe(term)}」的筆記：</div>
        <input id="inp-teach-meaning" type="text" value="${escapeHtmlSafe(existing.meaning || "")}" placeholder="白話意思（例如：心裡暖暖的感覺）" class="w-full px-3 py-2 rounded-xl border border-amber-300 text-xs font-bold text-stone-800" />
        <input id="inp-teach-example" type="text" value="${escapeHtmlSafe(existing.example || "")}" placeholder="生活造句（選填，寫一句你造的句子！）" class="w-full px-3 py-2 rounded-xl border border-amber-300 text-xs font-bold text-stone-800" />
        <div class="flex items-center justify-end gap-1.5">
          <button id="btn-teach-cancel" type="button" class="px-3 py-1 rounded-full bg-stone-100 text-stone-600 text-xs font-black">先不要</button>
          <button id="btn-teach-save" data-save-term="${escapeHtmlSafe(term)}" type="button" class="sanrio-btn px-3.5 py-1 rounded-full bg-pink-500 text-white text-xs font-black">💾 教會布丁狗！</button>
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
      <div class="p-4 rounded-3xl bg-gradient-to-b from-amber-50 via-white to-sky-50 border-3 border-amber-300 shadow-md space-y-3">
        <div class="flex items-center justify-between gap-2">
          ${showBack && !cardOnly ? `<button id="btn-zh-back-res" type="button" class="px-3 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-black">← 返回列表</button>` : `<span></span>`}
          <button type="button" data-save-pocket-type="word" data-save-pocket-key="${escapeHtmlSafe(word)}" data-save-pocket-zy="${escapeHtmlSafe(bpmf)}" data-save-pocket-sub="${escapeHtmlSafe(meaning)}" class="btn-save-zh-pocket sanrio-btn px-3 py-1 rounded-full text-xs font-black border ${saved ? "bg-emerald-500 text-white border-emerald-600" : "bg-white text-amber-900 border-amber-300"}">${saved ? "✅ 已收進寶箱" : "⭐ 收進寶箱"}</button>
        </div>
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0 flex-1 space-y-1">
            <span class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 text-[10.5px] font-black">✨ 精選常用詞・${escapeHtmlSafe(cat)}</span>
            <div class="text-2xl sm:text-3xl font-black text-stone-800" style="font-family:'Noto Sans TC','PingFang TC','Microsoft JhengHei',system-ui,sans-serif;">${escapeHtmlSafe(word)}</div>
            <div class="inline-block px-2.5 py-0.5 rounded-xl bg-pink-100 border border-pink-300 text-xs sm:text-sm font-black text-pink-700">${escapeHtmlSafe(bpmf)}</div>
          </div>
          <button type="button" data-zh-say="${escapeHtmlSafe(speakTxt)}" class="btn-zh-say sanrio-btn shrink-0 px-3 py-2 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-black shadow-xs">🔊 唸給我聽</button>
        </div>
        <div class="p-3 rounded-2xl bg-white border-2 border-amber-200 space-y-1">
          <div class="text-xs font-black text-amber-900">💡 白話意思</div>
          <div class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(meaning)}</div>
        </div>
        ${ex ? `
          <div class="p-3 rounded-2xl bg-sky-50/70 border-2 border-sky-200 space-y-1">
            <div class="text-xs font-black text-sky-900">✏️ 布丁狗生活造句</div>
            <div class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(ex)}</div>
          </div>` : ""}
        ${(synList.length || antList.length) ? `
          <div class="flex flex-wrap gap-2 pt-0.5">
            ${synList.length ? `
              <div class="flex items-center gap-1 flex-wrap">
                <span class="text-[11px] font-black text-emerald-700">🟢 相似：</span>
                ${synList.map(s => `<button type="button" data-jump-word="${escapeHtmlSafe(s)}" class="btn-jump-word px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black">${escapeHtmlSafe(s)}</button>`).join("")}
              </div>` : ""}
            ${antList.length ? `
              <div class="flex items-center gap-1 flex-wrap">
                <span class="text-[11px] font-black text-rose-700">🔴 相反：</span>
                ${antList.map(a => `<button type="button" data-jump-word="${escapeHtmlSafe(a)}" class="btn-jump-word px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 text-xs font-black">${escapeHtmlSafe(a)}</button>`).join("")}
              </div>` : ""}
          </div>` : ""}
      </div>`;
  };

  if (mode === "idiom" && !extIdiomsLoaded && typeof loadZhIdiomsExtBank === "function") {
    loadZhIdiomsExtBank().then(() => { extIdiomsLoaded = true; rebuildIdiomIndex(); if (document.getElementById("inp-idiom-q")) renderHelper(); });
  }
  const renderOfflineIdiomCard = (it, showBackBtn = true) => {
    const [title, bpmf, cat, meaning, rawEx, syn, ant, subCat, tierNum, kws, mistakeTip] = it;
    const ex = resolveIdiomCin(rawEx || "");
    const tierBadge = tierNum === 3
      ? `<span class="px-2 py-0.5 rounded-full bg-violet-100 text-violet-800 text-[10.5px] font-black">🌟 挑戰成語</span>`
      : (tierNum === 2
        ? `<span class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[10.5px] font-black">✍️ 作文好幫手</span>`
        : `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10.5px] font-black">⭐ 必學成語</span>`);
    const catObj = IDIOM_CATS.find(c => c.key === cat);
    const catBadge = catObj ? `${catObj.icon} ${cat}` : cat;
    const saved = isInZhPocket("idiom", title);
    const speakTxt = `${title}。意思是：${meaning}${ex ? "。造句：" + ex : ""}`;
    const synList = syn ? String(syn).split(/[、,，\s]+/).filter(Boolean) : [];
    const antList = ant ? String(ant).split(/[、,，\s]+/).filter(Boolean) : [];
    return `
      <div class="p-4 rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-3 border-amber-300 shadow-md space-y-3">
        <div class="flex items-center justify-between gap-1.5 flex-wrap">
          <div class="flex items-center gap-1.5 flex-wrap">
            ${!cardOnly && idiomReturnOrigin ? `<button id="btn-idiom-back-origin" type="button" class="px-3 py-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-black">← 回剛才的生字</button>` : ""}
            ${(showBackBtn || idiomReturnOrigin) && !cardOnly ? `<button id="btn-idiom-back" type="button" class="px-3 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-black">← 回到成語列表</button>` : ""}
          </div>
          <button type="button" data-save-pocket-type="idiom" data-save-pocket-key="${escapeHtmlSafe(title)}" data-save-pocket-zy="${escapeHtmlSafe(bpmf || "")}" data-save-pocket-sub="${escapeHtmlSafe(meaning)}" class="btn-save-zh-pocket sanrio-btn px-3 py-1 rounded-full text-xs font-black border ${saved ? "bg-emerald-500 text-white border-emerald-600" : "bg-white text-amber-900 border-amber-300"}">${saved ? "✅ 已收進寶箱" : "⭐ 收進寶箱"}</button>
        </div>
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10.5px] font-black">${escapeHtmlSafe(catBadge)}</span>
              ${tierBadge}${subCat ? `<span class="px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 text-[10.5px] font-black">${escapeHtmlSafe(subCat)}</span>` : ""}
            </div>
            <div class="text-2xl sm:text-3xl font-black text-stone-800 tracking-wide" style="font-family:'Noto Sans TC','PingFang TC','Microsoft JhengHei',system-ui,sans-serif;">${escapeHtmlSafe(title)}</div>
            <div class="inline-block px-2.5 py-0.5 rounded-xl bg-pink-100 border border-pink-300 text-xs sm:text-sm font-black text-pink-700">${escapeHtmlSafe(bpmf || "")}</div>
          </div>
          <button type="button" data-zh-say="${escapeHtmlSafe(speakTxt)}" class="btn-zh-say sanrio-btn shrink-0 px-3 py-2 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-black shadow-xs">🔊 唸給我聽</button>
        </div>
        <div class="p-3 rounded-2xl bg-white border-2 border-amber-200 space-y-1">
          <div class="text-xs font-black text-amber-900">💡 白話意思</div>
          <div class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(meaning)}</div>
        </div>
        ${ex ? `
          <div class="p-3 rounded-2xl bg-sky-50/70 border-2 border-sky-200 space-y-1">
            <div class="text-xs font-black text-sky-900">✏️ 生活造句</div>
            <div class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(ex)}</div>
          </div>` : ""}
        ${mistakeTip ? `
          <div class="p-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-black text-rose-800 leading-relaxed">${escapeHtmlSafe(mistakeTip)}</div>` : ""}
        ${(synList.length || antList.length) ? `
          <div class="flex flex-wrap gap-2 pt-0.5">
            ${synList.length ? `
              <div class="flex items-center gap-1 flex-wrap">
                <span class="text-[11px] font-black text-emerald-700">🟢 相似：</span>
                ${synList.map(s => `<button type="button" data-jump-idiom="${escapeHtmlSafe(s)}" class="btn-jump-idiom px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black">${escapeHtmlSafe(s)}</button>`).join("")}
              </div>` : ""}
            ${antList.length ? `
              <div class="flex items-center gap-1 flex-wrap">
                <span class="text-[11px] font-black text-rose-700">🔴 相反：</span>
                ${antList.map(a => `<button type="button" data-jump-idiom="${escapeHtmlSafe(a)}" class="btn-jump-idiom px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 text-xs font-black">${escapeHtmlSafe(a)}</button>`).join("")}
              </div>` : ""}
          </div>` : ""}
      </div>`;
  };

  const renderOnlineDictResult = (st, isWordContext = false) => {
    if (!st) return "";
    if (st.loading) {
      return `
        <div class="p-5 rounded-3xl bg-amber-50 border-2 border-amber-200 text-center space-y-2">
          <div class="text-2xl animate-bounce">🍮</div>
          <div class="text-xs font-black text-amber-900">布丁狗正在翻教育部萌典查「${escapeHtmlSafe(st.term)}」…</div>
        </div>`;
    }
    if (st.status === "filtered") {
      return `
        <div class="p-5 rounded-3xl bg-pink-50 border-2 border-pink-300 text-center space-y-2">
          <div class="text-3xl">🛡️</div>
          <div class="text-sm font-black text-pink-900 leading-relaxed">${escapeHtmlSafe(KID_SAFE_REFERRAL_MSG)}</div>
        </div>`;
    }
    if (st.status === "offline") {
      return `
        <div class="p-5 rounded-3xl bg-sky-50 border-2 border-sky-300 text-center space-y-2">
          <div class="text-3xl">📡</div>
          <div class="text-sm font-black text-sky-900 leading-relaxed">${escapeHtmlSafe(isWordContext ? ZH_OFFLINE_CHAR_MSG : ZH_OFFLINE_IDIOM_MSG)}</div>
        </div>`;
    }
    if (st.status !== "ok" || !st.info) {
      return `
        <div class="p-5 rounded-3xl bg-amber-50 border-2 border-amber-200 text-center space-y-2.5">
          <div class="text-2xl">🍮🐾</div>
          <div class="text-xs sm:text-sm font-black text-amber-950 leading-relaxed">哇～「${escapeHtmlSafe(st.term)}」好像是個超稀有的神秘詞語，連布丁狗的大辭典都還沒寫到耶！你可以問問爸爸媽媽、老師，或是翻翻繪本找答案，找到以後歡迎回來教布丁狗喔！</div>
          ${renderTeachPurinBox(st.term)}
        </div>`;
    }
    const info = st.info;
    const cleanDefs = (info.defs || []).map(cleanDictDefForKids).filter(Boolean);
    const pType = isWordContext ? "word" : "idiom";
    const saved = isInZhPocket(pType, info.title);
    const speakTxt = `${info.title}。${getFirstCleanSentence(cleanDefs[0] || "")}`;
    return `
      <div class="p-4 rounded-3xl bg-gradient-to-b from-sky-50 via-white to-amber-50 border-3 border-sky-300 shadow-md space-y-3">
        <div class="flex items-center justify-between gap-1.5 flex-wrap">
          ${isWordContext || cardOnly
            ? `<span class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 text-[10.5px] font-black">🌐 教育部小字典（兒童安心版）</span>`
            : `<div class="flex items-center gap-1.5 flex-wrap">
                ${idiomReturnOrigin ? `<button id="btn-idiom-back-origin" type="button" class="px-3 py-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-black">← 回剛才的生字</button>` : ""}
                <button id="btn-idiom-back" type="button" class="px-3 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-black">← 回到成語列表</button>
              </div>`}
          <button type="button" data-save-pocket-type="${pType}" data-save-pocket-key="${escapeHtmlSafe(info.title)}" data-save-pocket-zy="${escapeHtmlSafe(info.bpmf || "")}" data-save-pocket-sub="${escapeHtmlSafe(cleanDefs[0] || "")}" class="btn-save-zh-pocket sanrio-btn px-3 py-1 rounded-full text-xs font-black border ${saved ? "bg-emerald-500 text-white border-emerald-600" : "bg-white text-amber-900 border-amber-300"}">${saved ? "✅ 已收進寶箱" : "⭐ 收進寶箱"}</button>
        </div>
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0 flex-1 space-y-1">
            ${!isWordContext && !cardOnly ? `<div class="flex items-center gap-1.5 flex-wrap"><span class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 text-[10.5px] font-black">🌐 教育部小字典（兒童安心版）</span></div>` : ""}
            <div class="text-2xl sm:text-3xl font-black text-stone-800 tracking-wide" style="font-family:'Noto Sans TC','PingFang TC','Microsoft JhengHei',system-ui,sans-serif;">${escapeHtmlSafe(info.title)}</div>
            ${info.bpmf ? `<div class="inline-block px-2.5 py-0.5 rounded-xl bg-pink-100 border border-pink-300 text-xs sm:text-sm font-black text-pink-700">${escapeHtmlSafe(info.bpmf)}</div>` : ""}
          </div>
          <button type="button" data-zh-say="${escapeHtmlSafe(speakTxt)}" class="btn-zh-say sanrio-btn shrink-0 px-3 py-2 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-black shadow-xs">🔊 唸給我聽</button>
        </div>
        <div class="p-3 rounded-2xl bg-white border-2 border-sky-200 space-y-1.5">
          <div class="text-xs font-black text-sky-900">💡 白話意思</div>
          ${cleanDefs.map((df, i) => `<div class="text-sm font-bold text-stone-700 leading-relaxed">${cleanDefs.length > 1 ? (i + 1) + ". " : ""}${escapeHtmlSafe(df)}</div>`).join("")}
        </div>
        ${info.example ? `
          <div class="p-3 rounded-2xl bg-amber-50/70 border-2 border-amber-200 space-y-1">
            <div class="text-xs font-black text-amber-900">✏️ 例句</div>
            <div class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(info.example)}</div>
          </div>` : ""}
        ${((info.syns && info.syns.length) || (info.ants && info.ants.length)) ? `
          <div class="flex flex-wrap gap-2 pt-0.5">
            ${(info.syns && info.syns.length) ? `
              <div class="flex items-center gap-1 flex-wrap">
                <span class="text-[11px] font-black text-emerald-700">🟢 相似：</span>
                ${info.syns.map(s => `<button type="button" data-jump-idiom="${escapeHtmlSafe(s)}" class="btn-jump-idiom px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black">${escapeHtmlSafe(s)}</button>`).join("")}
              </div>` : ""}
            ${(info.ants && info.ants.length) ? `
              <div class="flex items-center gap-1 flex-wrap">
                <span class="text-[11px] font-black text-rose-700">🔴 相反：</span>
                ${info.ants.map(a => `<button type="button" data-jump-idiom="${escapeHtmlSafe(a)}" class="btn-jump-idiom px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 text-xs font-black">${escapeHtmlSafe(a)}</button>`).join("")}
              </div>` : ""}
          </div>` : ""}
      </div>`;
  };

  const renderCharDetailCard = (ch, primaryEntry) => {
    const entries = findCharEntries(ch);
    const main = primaryEntry || entries[0];
    const polyList = getNormalizedPolyList(db, ch);
    const hasPoly = polyList.length >= 2;
    const isOutOfBook = !main && !hasPoly;
    const zy = main ? main[4] : ((polyList[0] && polyList[0].zy) || "");
    const ex = main ? main[5] : ((polyList[0] && polyList[0].ex) || "");
    const gradeTag = main ? `${main[0]}年級${main[1] === 1 ? "上" : "下"}・第${main[2]}課` : (hasPoly ? "國小常用多音字" : "🌐 課外常用字");
    const relWords = findWordsForChar(ch);
    const relCommon = findCommonWordsForChar(ch);
    const relIdioms = findIdiomsForChar(ch);
    const simGroup = (similarIndex.get(ch) || []).filter(x => x && x[0] !== ch);
    const eggMsg = SPECIAL_CHAR_EGGS[ch] || "";
    const speakTxt = ex ? `${ch}，${ex}` : ch;
    const saved = isInZhPocket("char", ch);

    return `
      <div class="p-4 rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-3 border-amber-300 shadow-md space-y-3">
        ${eggMsg ? `<div class="px-3 py-2 rounded-2xl bg-pink-100 border-2 border-pink-300 text-xs sm:text-sm font-black text-pink-800 text-center">${escapeHtmlSafe(eggMsg)}</div>` : ""}
        <div class="flex items-start gap-3">
          <div class="shrink-0 space-y-1.5 text-center">
            <div id="zh-tianzige-box" class="zh-tianzige w-24 h-24 rounded-2xl border-3 border-amber-400 shadow-inner flex items-center justify-center text-6xl font-black text-stone-800 select-all relative overflow-hidden" style="font-family:'BiauKai','DFKai-SB','Kaiti TC','PingFang TC','Noto Sans TC','Microsoft JhengHei',system-ui,sans-serif;">${escapeHtmlSafe(ch)}</div>
            <button id="btn-zh-stroke-play" type="button" data-stroke-ch="${escapeHtmlSafe(ch)}" class="sanrio-btn w-24 py-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-400 text-amber-950 text-[11px] font-black">✍️ 看筆順</button>
          </div>
          <div class="min-w-0 flex-1 space-y-1.5">
            <div class="flex items-center gap-1.5 flex-wrap">
              <button id="zh-char-zy-badge" type="button" data-find-zy="${escapeHtmlSafe(zy)}" title="點我看同音字" class="btn-find-homophone px-3 py-0.5 rounded-xl bg-pink-100 hover:bg-pink-200 border border-pink-300 text-xl font-black text-pink-700">${escapeHtmlSafe(zy || "—")}</button>
              <span class="px-2 py-0.5 rounded-full ${isOutOfBook ? "bg-sky-100 text-sky-900" : "bg-amber-100 text-amber-900"} text-[10.5px] font-black">${escapeHtmlSafe(gradeTag)}</span>
            </div>
            ${ex ? `<div class="text-sm font-black text-stone-700">📌 例詞：<span class="text-sky-800">${escapeHtmlSafe(ex)}</span></div>` : ""}
            <div class="flex items-center gap-1.5 flex-wrap pt-0.5">
              <button type="button" data-zh-say="${escapeHtmlSafe(speakTxt)}" class="btn-zh-say sanrio-btn px-3 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-black shadow-xs">🔊 唸給我聽</button>
              <button type="button" data-save-pocket-type="char" data-save-pocket-key="${escapeHtmlSafe(ch)}" data-save-pocket-zy="${escapeHtmlSafe(zy)}" data-save-pocket-sub="${escapeHtmlSafe(ex || gradeTag)}" data-save-pocket-poly="${hasPoly ? "1" : "0"}" class="btn-save-zh-pocket sanrio-btn px-3 py-1.5 rounded-full text-xs font-black border ${saved ? "bg-emerald-500 text-white border-emerald-600" : "bg-white text-amber-900 border-amber-300"}">${saved ? "✅ 在寶箱裡" : "⭐ 收進寶箱"}</button>
            </div>
          </div>
        </div>
        <div id="zh-stroke-status" class="hidden text-center text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5"></div>
        <div id="zh-moe-stroke-bar" data-moe-ch="${escapeHtmlSafe(ch)}" data-moe-out="${isOutOfBook ? "1" : "0"}" class="grid grid-cols-3 gap-1.5 text-center">
          <button type="button" id="btn-find-radical" class="py-1.5 px-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 cursor-pointer"><div class="text-[10px] font-bold text-stone-500">部首 🔎</div><div class="text-sm font-black text-amber-900" data-moe-r>查詢中…</div></button>
          <div class="py-1.5 px-1 rounded-xl bg-sky-50 border border-sky-200"><div class="text-[10px] font-bold text-stone-500">部首外筆畫</div><div class="text-sm font-black text-sky-900" data-moe-n>—</div></div>
          <div class="py-1.5 px-1 rounded-xl bg-pink-50 border border-pink-200"><div class="text-[10px] font-bold text-stone-500">總筆畫</div><div class="text-sm font-black text-pink-800" data-moe-c>—</div></div>
        </div>
        ${activeFilterPanel ? `
          <div class="p-2.5 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black text-sky-900">🔎 ${escapeHtmlSafe(activeFilterPanel.label)}（點字切換）：</span>
              <button id="btn-close-filter-panel" type="button" class="text-[11px] font-black text-stone-500 px-2 py-0.5 rounded-full bg-white border border-stone-200">收起</button>
            </div>
            ${activeFilterPanel.chars.length ? `
              <div class="flex items-center gap-1.5 flex-wrap">
                ${activeFilterPanel.chars.slice(0, 24).map(fc => `<button type="button" data-pick-zh="${escapeHtmlSafe(fc)}" class="btn-zh-pick px-2.5 py-1 rounded-xl bg-white hover:bg-amber-50 border border-sky-300 text-base font-black text-stone-800">${escapeHtmlSafe(fc)}</button>`).join("")}
              </div>
              ${activeFilterPanel.kind === "radical" && activeFilterPanel.chars.length <= 1 ? `<div class="text-[11px] font-bold text-sky-700 pt-0.5">💡 目前查過的「${escapeHtmlSafe(activeFilterPanel.radName || "")}部」生字只有這 1 個，多查幾個就會陸續收進來喔！</div>` : ""}` : `<div class="text-[11px] font-bold text-stone-500">目前還沒有其他同部首生字，多查幾個就會陸續收進來喔！</div>`}
          </div>` : ""}
        <div id="zh-moe-extra-defs" class="hidden space-y-1.5"></div>
        ${hasPoly ? `
          <div class="p-3 rounded-2xl bg-amber-100/80 border-2 border-amber-300 space-y-2">
            <div class="text-xs font-black text-amber-950">⚡ 布丁狗小提醒：這是「多音字」，有 ${polyList.length} 種讀音喔（點一下聽發音）：</div>
            <div class="space-y-1.5">
              ${polyList.map(p => {
                const engNote = (window.SANRIO_TTS_FIX && typeof window.SANRIO_TTS_FIX.getEngineLimitNote === "function")
                  ? window.SANRIO_TTS_FIX.getEngineLimitNote(ch, p.zy)
                  : null;
                return `
                <div class="space-y-1">
                  <button type="button" data-zh-say="${escapeHtmlSafe(p.ex || ch)}" data-zh-zy="${escapeHtmlSafe(p.zy)}" class="btn-zh-say w-full px-2.5 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 flex items-center justify-between gap-2 text-left">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="px-2 py-0.5 rounded-lg bg-pink-100 border border-pink-300 text-sm font-black text-pink-700 shrink-0">${escapeHtmlSafe(p.zy)}</span>
                      <span class="text-xs sm:text-sm font-black text-stone-700 truncate">${escapeHtmlSafe(p.ex || "")}</span>
                    </div>
                    <span class="shrink-0 text-sky-700 text-xs font-black">🔊</span>
                  </button>
                  ${engNote ? `<div class="px-2.5 text-[11px] font-bold text-stone-500 leading-snug">💡 ${escapeHtmlSafe(engNote)}</div>` : ""}
                </div>`;
              }).join("")}
            </div>
          </div>` : ""}
        ${simGroup.length ? `
          <div class="p-2.5 rounded-2xl bg-purple-50/80 border-2 border-purple-200 space-y-1.5">
            <div class="text-xs font-black text-purple-900">🪞 小心長得很像的字（形近字，點字對比）：</div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${simGroup.map(sg => `<button type="button" data-pick-zh="${escapeHtmlSafe(sg[0])}" class="btn-zh-pick px-2.5 py-1 rounded-xl bg-white hover:bg-purple-100 border border-purple-300 text-xs font-black text-stone-800"><span class="text-base text-purple-900 mr-1">${escapeHtmlSafe(sg[0])}</span><span class="text-pink-600">${escapeHtmlSafe(sg[1])}</span> <span class="text-stone-500">${escapeHtmlSafe(sg[2])}</span></button>`).join("")}
            </div>
          </div>` : ""}
        ${relCommon.length ? `
          <div class="space-y-1.5 pt-0.5">
            <div class="text-xs font-black text-sky-900">✨ 精選常用詞（點我看造句）：</div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${relCommon.map(rc => `<button type="button" data-pick-cw="${escapeHtmlSafe(rc[0])}" class="btn-pick-cw px-2.5 py-1 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black">${escapeHtmlSafe(rc[0])}</button>`).join("")}
            </div>
          </div>` : ""}
        ${relWords.length ? `
          <div class="space-y-1.5 pt-0.5">
            <div class="text-xs font-black text-amber-900">📖 課本相關語詞與白話意思：</div>
            <div class="space-y-1.5">
              ${relWords.map(rw => `
                <div class="p-2.5 rounded-2xl bg-white border border-amber-200 flex items-start justify-between gap-2">
                  <div class="min-w-0 flex-1">
                    <div class="text-sm font-black text-stone-800">${escapeHtmlSafe(rw[3])} <span class="text-[10px] font-bold text-stone-400">(${rw[0]}${rw[1]===1?"上":"下"} L${rw[2]})</span></div>
                    <div class="text-xs font-bold text-stone-600 leading-relaxed mt-0.5">${escapeHtmlSafe(rw[4])}</div>
                  </div>
                  <button type="button" data-zh-say="${escapeHtmlSafe(rw[3] + '，' + rw[4])}" class="btn-zh-say shrink-0 w-8 h-8 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black">🔊</button>
                </div>`).join("")}
            </div>
          </div>` : ""}
        ${relIdioms.length ? `
          <div class="space-y-1.5 pt-0.5">
            <div class="text-xs font-black text-pink-900">📜 含有「${escapeHtmlSafe(ch)}」的精選成語（點我看卡片）：</div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${relIdioms.map(ri => `<button type="button" data-jump-idiom="${escapeHtmlSafe(ri[0])}" class="btn-jump-idiom px-2.5 py-1 rounded-full bg-pink-50 hover:bg-pink-100 border border-pink-300 text-pink-900 text-xs font-black">${escapeHtmlSafe(ri[0])}</button>`).join("")}
            </div>
          </div>` : ""}
        ${entries.length > 1 ? `<div class="text-[11px] font-bold text-stone-500">📚 其他出現課次：${entries.slice(1).map(e => `${e[0]}${e[1]===1?"上":"下"}第${e[2]}課(${e[4]})`).join("、")}</div>` : ""}
      </div>`;
  };

  const renderHelper = () => {
    stopStrokeAnim();
    const q = queryTxt.trim();
    const iq = idiomQuery.trim();
    let mainContent = "";

    if (mode === "search") {
      const customNote = q && ensureZhPocketState().customDict[q];
      if (pickedCharObj) {
        mainContent = `
          <div class="space-y-2">
            ${!cardOnly ? `<button id="btn-zh-back-res" type="button" class="px-3 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-black">← 回到查詢列表</button>` : ""}
            ${renderCharDetailCard(pickedCharObj.ch, pickedCharObj.entry)}
          </div>`;
      } else if (pickedCommonWord) {
        mainContent = renderCommonWordCard(pickedCommonWord, !cardOnly);
      } else if (!q) {
        const sCh = polyKeys[surpriseIdx % polyKeys.length] || "行";
        const sPys = getNormalizedPolyList(db, sCh);
        mainContent = `
          <div class="p-3.5 rounded-3xl bg-gradient-to-br from-amber-50 via-yellow-50 to-pink-50 border-2 border-amber-300 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black text-amber-900">✨ 今日多音字小驚喜（點字看不同唸法！）</span>
              <button id="btn-zh-roll-egg" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-amber-300 text-amber-900 text-[11px] font-black">🎲 換一個</button>
            </div>
            <div data-pick-zh="${escapeHtmlSafe(sCh)}" class="btn-zh-pick cursor-pointer p-3 rounded-2xl bg-white border-2 border-amber-200 hover:border-pink-300 flex items-center gap-3">
              <div class="zh-tianzige w-16 h-16 rounded-xl border-2 border-amber-300 flex items-center justify-center text-4xl font-black text-stone-800 shrink-0" style="font-family:'BiauKai','DFKai-SB','Kaiti TC','PingFang TC','Noto Sans TC','Microsoft JhengHei',system-ui,sans-serif;">${escapeHtmlSafe(sCh)}</div>
              <div class="min-w-0 flex-1 space-y-1">
                ${sPys.slice(0, 3).map(p => `<div class="text-xs font-bold text-stone-700 truncate"><span class="px-1.5 py-0.5 rounded-md bg-pink-50 border border-pink-200 text-pink-700 font-black mr-1">${escapeHtmlSafe(p.zy)}</span>${escapeHtmlSafe(p.ex)}</div>`).join("")}
              </div>
            </div>
            <div class="text-[11px] font-bold text-stone-500 text-center">💡 輸入 1 個國字可以看筆順、部首和相似字；輸入詞語可以看意思和造句喔！</div>
          </div>`;
      } else if (customNote) {
        const saved = isInZhPocket("word", q);
        mainContent = `
          <div class="p-4 rounded-3xl bg-gradient-to-b from-pink-50 via-white to-amber-50 border-3 border-pink-300 shadow-md space-y-3">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-800 text-[11px] font-black">🌟 小主人教布丁狗的專屬筆記</span>
              <button type="button" data-save-pocket-type="word" data-save-pocket-key="${escapeHtmlSafe(q)}" data-save-pocket-zy="" data-save-pocket-sub="${escapeHtmlSafe(customNote.meaning || "")}" class="btn-save-zh-pocket sanrio-btn px-3 py-1 rounded-full text-xs font-black border ${saved ? "bg-emerald-500 text-white border-emerald-600" : "bg-white text-amber-900 border-amber-300"}">${saved ? "✅ 已收進寶箱" : "⭐ 收進寶箱"}</button>
            </div>
            <div class="flex items-center justify-between gap-2">
              <div class="text-2xl font-black text-stone-800">${escapeHtmlSafe(q)}</div>
              <button type="button" data-zh-say="${escapeHtmlSafe(q + '。' + (customNote.meaning || '') + (customNote.example ? '。' + customNote.example : ''))}" class="btn-zh-say sanrio-btn px-3 py-1.5 rounded-full bg-sky-500 text-white text-xs font-black">🔊 唸給我聽</button>
            </div>
            <div class="p-3 rounded-2xl bg-white border border-amber-200 text-sm font-bold text-stone-700">💡 ${escapeHtmlSafe(customNote.meaning || "")}</div>
            ${customNote.example ? `<div class="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-sm font-bold text-stone-700">✏️ ${escapeHtmlSafe(customNote.example)}</div>` : ""}
            <div class="flex items-center justify-end gap-2">
              <button type="button" data-teach-term="${escapeHtmlSafe(q)}" class="btn-open-teach text-[11px] font-black text-amber-800 underline">✏️ 修改筆記</button>
              <button type="button" data-del-custom="${escapeHtmlSafe(q)}" class="btn-del-custom text-[11px] font-black text-rose-500 underline">🗑️ 刪除</button>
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
            const hit = isZy ? (c[4] && c[4].includes(q)) : (c[3].includes(q) || (c[5] && c[5].includes(q)));
            if (hit && !seenC.has(c[3])) { seenC.add(c[3]); charHits.push(c); }
          });
          const cwHits = isZy ? [] : allCommonWords.filter(cw => cw[0].includes(q) || cw[3].includes(q)).slice(0, 10);
          const wordHits = isZy ? [] : (db.words || []).filter(w => w[3].includes(q) || w[4].includes(q)).slice(0, 12);

          const idiomJumpBanner = exactIdiom
            ? `<button type="button" data-jump-idiom="${escapeHtmlSafe(exactIdiom[0])}" class="btn-jump-idiom w-full p-3 rounded-2xl bg-gradient-to-r from-pink-100 to-amber-100 border-2 border-pink-300 text-left flex items-center justify-between gap-2">
                <div>
                  <div class="text-xs font-black text-pink-900">📜 找到精選成語「${escapeHtmlSafe(exactIdiom[0])}」！</div>
                  <div class="text-[11px] font-bold text-stone-600 line-clamp-1">${escapeHtmlSafe(exactIdiom[3])}</div>
                </div>
                <span class="shrink-0 px-2.5 py-1 rounded-full bg-pink-500 text-white text-xs font-black">看成語 →</span>
              </button>` : "";

          if (!charHits.length && !cwHits.length && !wordHits.length && !idiomJumpBanner) {
            mainContent = `
              <div class="p-5 rounded-3xl bg-amber-50 border-2 border-amber-200 text-center space-y-2.5">
                <div class="text-2xl">🍮🐾</div>
                <div class="text-xs sm:text-sm font-black text-amber-950 leading-relaxed">哇～「${escapeHtmlSafe(q)}」好像是個超稀有的神秘詞語，連布丁狗的大辭典都還沒寫到耶！你可以問問爸爸媽媽、老師，或是翻翻繪本找答案，找到以後歡迎回來教布丁狗喔！</div>
                ${renderTeachPurinBox(q)}
              </div>`;
          } else {
            const onlineWordBanner = (!isZy && q.length >= 2 && q.length <= 8 && /^[\u4e00-\u9fff]+$/.test(q))
              ? `<button type="button" data-online-word="${escapeHtmlSafe(q)}" class="btn-online-word w-full py-2 px-3 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-300 text-xs font-black text-sky-900">🌐 請布丁狗上網查「${escapeHtmlSafe(q)}」的意思</button>`
              : "";
            mainContent = `
              <div class="space-y-3">
                ${idiomJumpBanner}
                ${onlineWordBanner}
                ${cwHits.length ? `
                  <div class="space-y-1.5">
                    <div class="text-xs font-black text-sky-900">✨ 精選常用詞（點我看造句）：</div>
                    <div class="grid grid-cols-2 gap-1.5">
                      ${cwHits.map(cw => `
                        <button type="button" data-pick-cw="${escapeHtmlSafe(cw[0])}" class="btn-pick-cw sanrio-btn p-2.5 rounded-2xl bg-white hover:bg-sky-50 border-2 border-sky-200 text-left space-y-0.5">
                          <div class="text-sm font-black text-stone-800">${escapeHtmlSafe(cw[0])}</div>
                          <div class="text-[10.5px] font-bold text-stone-500 line-clamp-1">${escapeHtmlSafe(cw[3])}</div>
                        </button>`).join("")}
                    </div>
                  </div>` : ""}
                ${charHits.length ? `
                  <div class="space-y-1.5">
                    <div class="text-xs font-black text-amber-900">🔤 找到 ${charHits.length} 個課本生字（點字放大看）：</div>
                    <div class="grid grid-cols-4 gap-2">
                      ${charHits.slice(0, 24).map(c => {
                        const isP = !!(db.poly && db.poly[c[3]]);
                        return `<button type="button" data-pick-zh="${escapeHtmlSafe(c[3])}" class="btn-zh-pick sanrio-btn py-2.5 px-1.5 rounded-2xl bg-white hover:bg-amber-50 border-2 ${isP ? "border-pink-300" : "border-amber-200"} text-center space-y-1">
                          <div class="zh-grid-char font-black text-stone-800">${escapeHtmlSafe(c[3])}</div>
                          <div class="zh-grid-zy font-black text-pink-600">${escapeHtmlSafe(c[4])}</div>
                        </button>`;
                      }).join("")}
                    </div>
                  </div>` : ""}
                ${wordHits.length ? `
                  <div class="space-y-1.5">
                    <div class="text-xs font-black text-amber-900">📖 課本相關語詞：</div>
                    ${wordHits.map(w => `
                      <div class="p-2.5 rounded-2xl bg-white border border-amber-200 flex items-start justify-between gap-2">
                        <div class="min-w-0 flex-1">
                          <div class="text-sm font-black text-stone-800">${escapeHtmlSafe(w[3])} <span class="text-[10px] text-stone-400">(${w[0]}${w[1]===1?"上":"下"} L${w[2]})</span></div>
                          <div class="text-xs font-bold text-stone-600 mt-0.5">${escapeHtmlSafe(w[4])}</div>
                        </div>
                        <button type="button" data-zh-say="${escapeHtmlSafe(w[3] + '，' + w[4])}" class="btn-zh-say shrink-0 w-8 h-8 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black">🔊</button>
                      </div>`).join("")}
                  </div>` : ""}
              </div>`;
          }
        }
      }
    } else if (mode === "idiom") {
      const catBar = cardOnly ? "" : `
        <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button type="button" data-idiom-cat="" class="btn-idiom-cat shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black border ${!idiomCat ? "bg-amber-500 text-white border-amber-600" : "bg-white text-stone-600 border-amber-200"}">✨ 每日推薦</button>
          ${IDIOM_CATS.map(c => `<button type="button" data-idiom-cat="${c.key}" class="btn-idiom-cat shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black border ${idiomCat===c.key ? "bg-pink-500 text-white border-pink-600" : "bg-white text-stone-700 border-pink-200"}">${c.icon} ${c.key}</button>`).join("")}
        </div>`;

      if (Array.isArray(pickedIdiom)) {
        mainContent = `<div class="space-y-2">${catBar}${renderOfflineIdiomCard(pickedIdiom, !cardOnly)}</div>`;
      } else if (pickedIdiom && pickedIdiom.onlineTerm) {
        mainContent = `<div class="space-y-2">${catBar}${renderOnlineDictResult(onlineIdiomState, false)}</div>`;
      } else if (iq) {
        const exact = idiomMap.get(iq);
        if (exact) {
          mainContent = `<div class="space-y-2">${catBar}${renderOfflineIdiomCard(exact, false)}</div>`;
        } else {
          // Only match idiom title, meaning, or category (never hidden synonym/antonym fields!)
          const titleHits = allIdioms.filter(it => it[0].includes(iq));
          const extraHits = allIdioms.filter(it => !it[0].includes(iq) && (it[3].includes(iq) || it[2].includes(iq) || String(it[7]||"").includes(iq) || String(it[9]||"").includes(iq)));
          const hits = [...titleHits, ...extraHits];
          if (hits.length) {
            mainContent = `
              <div class="space-y-2.5">
                ${catBar}
                ${iq.length >= 2 && /^[\u4e00-\u9fff]+$/.test(iq) ? `
                  <button type="button" data-online-idiom="${escapeHtmlSafe(iq)}" class="btn-online-idiom w-full py-2 px-3 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-300 text-xs font-black text-sky-900">🌐 請布丁狗上網查「${escapeHtmlSafe(iq)}」的意思</button>` : ""}
                <div class="text-xs font-black text-amber-900">📜 找到 ${hits.length} 句相關成語（點卡片看詳解）：</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  ${hits.slice(0, 30).map(it => `
                    <button type="button" data-pick-idiom="${escapeHtmlSafe(it[0])}" class="btn-pick-idiom sanrio-btn p-2.5 rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-200 text-left space-y-0.5">
                      <div class="flex items-center justify-between gap-1">
                        <span class="text-base font-black text-stone-800">${escapeHtmlSafe(it[0])}</span>
                        <span class="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-pink-50 text-pink-700">${escapeHtmlSafe(it[2])}</span>
                      </div>
                      <div class="text-[11px] font-bold text-stone-500 line-clamp-1">${escapeHtmlSafe(it[3])}</div>
                    </button>`).join("")}
                </div>
              </div>`;
          } else if (iq.length === 1) {
            mainContent = `
              <div class="space-y-2">
                ${catBar}
                <div class="p-5 rounded-3xl bg-amber-50 border-2 border-amber-200 text-center space-y-3">
                  <div class="text-2xl">🍮</div>
                  <div class="text-xs sm:text-sm font-black text-amber-950 leading-relaxed">「${escapeHtmlSafe(iq)}」是單一個國字喔！點下面去「查字詞」，就能看它的筆順、部首和相關成語啦～</div>
                  <button type="button" data-switch-word="${escapeHtmlSafe(iq)}" class="btn-switch-to-word sanrio-btn px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-black shadow-xs">🔍 改去「查字詞」找找看 →</button>
                </div>
              </div>`;
          } else {
            mainContent = `
              <div class="space-y-2">
                ${catBar}
                ${onlineIdiomState && onlineIdiomState.term === iq
                  ? renderOnlineDictResult(onlineIdiomState, false)
                  : `<div class="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 text-center space-y-2">
                      <div class="text-xs font-black text-sky-900">隨身小字典裡還沒收錄「${escapeHtmlSafe(iq)}」，要讓布丁狗上網幫你查嗎？</div>
                      <button type="button" data-online-idiom="${escapeHtmlSafe(iq)}" class="btn-online-idiom sanrio-btn px-4 py-2 rounded-full bg-sky-500 text-white text-xs font-black">🌐 幫我線上查「${escapeHtmlSafe(iq)}」</button>
                    </div>`}
              </div>`;
          }
        }
      } else if (idiomCat) {
        const catAll = allIdioms.filter(it => it[2] === idiomCat);
        const subSet = Array.from(new Set(catAll.map(it => it[7]).filter(Boolean)));
        const list = (idiomSubCat ? catAll.filter(it => it[7] === idiomSubCat) : catAll).sort((a, b) => (a[8] || 1) - (b[8] || 1));
        const catObj = IDIOM_CATS.find(c => c.key === idiomCat);
        const subBar = subSet.length > 1 ? `
          <div class="flex items-center gap-1 overflow-x-auto pb-0.5">
            <button type="button" data-idiom-sub="" class="btn-idiom-sub shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-black border ${!idiomSubCat ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-white text-stone-600 border-amber-200"}">全部 (${catAll.length})</button>
            ${subSet.map(sc => `<button type="button" data-idiom-sub="${escapeHtmlSafe(sc)}" class="btn-idiom-sub shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-black border ${idiomSubCat===sc ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-white text-stone-600 border-amber-200"}">${escapeHtmlSafe(sc)}</button>`).join("")}
          </div>` : "";
        mainContent = `
          <div class="space-y-2">
            ${catBar}
            ${subBar}
            <div class="text-xs font-black text-pink-900">${catObj ? catObj.icon : "📜"} 「${escapeHtmlSafe(idiomCat)}${idiomSubCat ? "・" + escapeHtmlSafe(idiomSubCat) : ""}」（共有 ${list.length} 句，常考必學排前面喔！）：</div>
            <div class="grid grid-cols-2 gap-1.5">
              ${list.slice(0, 80).map(it => `
                <button type="button" data-pick-idiom="${escapeHtmlSafe(it[0])}" class="btn-pick-idiom sanrio-btn p-2.5 rounded-2xl bg-white hover:bg-pink-50 border-2 border-pink-200 text-left space-y-0.5">
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-sm font-black text-stone-800">${escapeHtmlSafe(it[0])}</span>
                    <span class="text-[9.5px] font-black px-1.5 py-0.5 rounded-full ${it[8]===3 ? "bg-violet-50 text-violet-700" : (it[8]===2 ? "bg-sky-50 text-sky-700" : "bg-emerald-50 text-emerald-700")}">${it[8]===3 ? "挑戰" : (it[8]===2 ? "作文" : "必學")}</span>
                  </div>
                  <div class="text-[10.5px] font-bold text-stone-500 line-clamp-1">${escapeHtmlSafe(it[3])}</div>
                </button>`).join("")}
            </div>
            ${list.length > 80 ? `<div class="text-center text-[11px] font-bold text-stone-400">點上面的小分類按鈕，或打字搜尋，就能快速找到另外 ${list.length - 80} 句喔！</div>` : ""}
          </div>`;
      } else {
        const todayIt = allIdioms[dailyIdiomIdx % Math.max(1, allIdioms.length)];
        mainContent = `
          <div class="space-y-2.5">
            ${catBar}
            ${todayIt ? `
              <div class="space-y-2">
                <div class="flex items-center justify-between px-1">
                  <span class="text-xs font-black text-amber-900">📜 布丁狗今天推薦的成語</span>
                  <button id="btn-idiom-roll" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-amber-300 text-amber-900 text-[11px] font-black">🎲 換一句</button>
                </div>
                ${renderOfflineIdiomCard(todayIt, false)}
              </div>` : ""}
          </div>`;
      }
    } else {
      // Tab 3: 📚 翻課本 — Scheme A compact dropdown prefix ("1. 水陸小高手") + Big 30px chars!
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
          <div class="flex items-center justify-between gap-2">
            <select id="sel-zh-gsem" class="flex-1 min-w-0 px-3 py-2 rounded-2xl border-2 border-amber-300 bg-white text-xs sm:text-sm font-black text-amber-950">
              ${gsOpts.map(o => `<option value="${o.v}" ${o.v === `${selGrade}_${selSem}` ? "selected" : ""}>📘 ${o.label}</option>`).join("")}
            </select>
            <button id="btn-zh-only-poly" type="button" class="shrink-0 px-3 py-2 rounded-2xl text-xs font-black border-2 whitespace-nowrap ${onlyPoly ? "bg-pink-500 text-white border-pink-600" : "bg-white text-pink-700 border-pink-300"}">⚡ 只看多音字</button>
          </div>
          <div class="flex items-center gap-1.5">
            <button id="btn-zh-les-prev" type="button" ${curLesIdx <= 0 ? "disabled" : ""} class="sanrio-btn w-9 h-9 rounded-xl bg-white border-2 border-sky-300 text-sky-900 text-xs font-black shrink-0 disabled:opacity-35">◀</button>
            <select id="sel-zh-les" class="flex-1 min-w-0 px-3 py-2 rounded-2xl border-2 border-sky-300 bg-white text-xs sm:text-sm font-black text-sky-950">
              ${lesKeys.map(lk => `<option value="${lk.num}" ${lk.num === selLes ? "selected" : ""}>${lk.num}. ${escapeHtmlSafe(lk.name)}</option>`).join("")}
            </select>
            <button id="btn-zh-les-next" type="button" ${curLesIdx < 0 || curLesIdx >= lesKeys.length - 1 ? "disabled" : ""} class="sanrio-btn w-9 h-9 rounded-xl bg-white border-2 border-sky-300 text-sky-900 text-xs font-black shrink-0 disabled:opacity-35">▶</button>
          </div>
          ${pickedCharObj ? `
            <button id="btn-zh-back-res" type="button" class="px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-black">← 回本課生字表</button>
            ${renderCharDetailCard(pickedCharObj.ch, pickedCharObj.entry)}
          ` : (lesChars.length ? `
            <div class="grid grid-cols-4 gap-2">
              ${lesChars.map(c => {
                const isP = !!(db.poly && db.poly[c[3]]);
                return `<button type="button" data-pick-zh="${escapeHtmlSafe(c[3])}" class="btn-zh-pick sanrio-btn py-2.5 px-1.5 rounded-2xl bg-white hover:bg-amber-50 border-2 ${isP ? "border-pink-300 bg-pink-50/40" : "border-amber-200"} text-center space-y-1 relative">
                  ${isP ? `<span class="absolute top-1 right-1 text-[10px] leading-none">⚡</span>` : ""}
                  <div class="zh-grid-char font-black text-stone-800">${escapeHtmlSafe(c[3])}</div>
                  <div class="zh-grid-zy font-black text-pink-600">${escapeHtmlSafe(c[4])}</div>
                </button>`;
              }).join("")}
            </div>` : `<div class="p-4 text-center text-xs font-bold text-stone-500">這一課沒有符合條件的多音字喔！</div>`)}
        </div>`;
    }

    const searchBarHtml = cardOnly ? "" : (mode === "search" ? `
      <div class="space-y-1">
        <div class="flex items-center gap-1.5">
          <input id="inp-zh-helper-q" type="text" value="${escapeHtmlSafe(queryTxt)}" placeholder="打字查國字、注音（像 ㄇㄚˇ）或詞語…" class="flex-1 min-w-0 px-3 py-2.5 rounded-2xl border-2 border-amber-300 bg-white text-sm font-black text-stone-800" />
          <button id="btn-zh-voice" type="button" title="用說的查字" class="sanrio-btn px-2.5 py-2.5 rounded-2xl bg-pink-100 hover:bg-pink-200 border-2 border-pink-300 text-pink-800 text-sm font-black shrink-0">🎤</button>
          ${queryTxt ? `<button id="btn-zh-clear" type="button" class="px-2.5 py-2.5 rounded-2xl bg-stone-100 border border-stone-300 text-xs font-black text-stone-600 shrink-0">✕</button>` : ""}
          <button id="btn-zh-go" type="button" class="sanrio-btn px-3 py-2.5 rounded-2xl bg-amber-500 text-white text-xs font-black shadow-xs shrink-0">查字詞</button>
        </div>
        <div class="text-[10.5px] font-bold text-stone-500 px-1">✍️ 不會唸？點鍵盤左下 🌐 切手寫輸入，或點 🎤 用說的查喔！</div>
      </div>` : (mode === "idiom" ? `
      <div class="space-y-1">
        <div class="flex items-center gap-1.5">
          <input id="inp-idiom-q" type="text" value="${escapeHtmlSafe(idiomQuery)}" placeholder="打字找成語或心情（像：開心、努力、狗…）" class="flex-1 min-w-0 px-3 py-2.5 rounded-2xl border-2 border-pink-300 bg-white text-sm font-black text-stone-800" />
          <button id="btn-idiom-voice" type="button" title="用說的查成語" class="sanrio-btn px-2.5 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-900 text-sm font-black shrink-0">🎤</button>
          ${idiomQuery ? `<button id="btn-idiom-clear" type="button" class="px-2.5 py-2.5 rounded-2xl bg-stone-100 border border-stone-300 text-xs font-black text-stone-600 shrink-0">✕</button>` : ""}
          <button id="btn-idiom-go" type="button" class="sanrio-btn px-3 py-2.5 rounded-2xl bg-pink-500 text-white text-xs font-black shadow-xs shrink-0">查成語</button>
        </div>
      </div>` : ""));

    const chestLabel = formatChestBadgeText(getMagicChestTotalCount());
    const topChromeHtml = cardOnly ? "" : `
        <div class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-50 to-pink-50 border-2 border-amber-300 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <div class="w-10 h-10 rounded-full bg-white border-2 border-amber-400 overflow-hidden shrink-0"><img src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></div>
            <div class="text-xs font-black text-amber-950 leading-snug">查生字筆順、看詞語造句，或逛 1,600 多句成語寶典都找我！</div>
          </div>
          <button id="btn-zh-open-chest" type="button" class="sanrio-btn shrink-0 px-2.5 py-1.5 rounded-2xl bg-white hover:bg-pink-50 border-2 border-pink-300 text-pink-800 text-[11px] font-black flex items-center gap-1">
            <img src="${ASSETS.iconMagicChest}" alt="寶箱" class="w-5 h-5 object-contain" />
            <span>寶箱</span>
          </button>
        </div>
        <div class="grid grid-cols-3 gap-1.5">
          <button id="btn-zh-tab-search" type="button" class="py-1.5 rounded-xl text-xs font-black border-2 ${mode==="search" ? "bg-amber-500 text-white border-amber-600" : "bg-white text-stone-600 border-amber-200"}">🔍 查字詞</button>
          <button id="btn-zh-tab-idiom" type="button" class="py-1.5 rounded-xl text-xs font-black border-2 ${mode==="idiom" ? "bg-pink-500 text-white border-pink-600" : "bg-white text-stone-600 border-pink-200"}">📜 查成語</button>
          <button id="btn-zh-tab-browse" type="button" class="py-1.5 rounded-xl text-xs font-black border-2 ${mode==="browse" ? "bg-sky-500 text-white border-sky-600" : "bg-white text-stone-600 border-sky-200"}">📚 翻課本</button>
        </div>`;

    showModal(modalTitle, `
      <div class="space-y-3">
        ${topChromeHtml}
        ${searchBarHtml}
        ${mainContent}
      </div>
    `, false, closeBack);

    // Chest shortcut
    const btnChest = document.getElementById("btn-zh-open-chest");
    if (btnChest) btnChest.onclick = () => {
      SFX.click(); stopStrokeAnim();
      if (typeof openMagicPocketModal === "function") openMagicPocketModal({ fromCottage, initialTab: "zh" });
    };

    // Tab bindings
    const tS = document.getElementById("btn-zh-tab-search");
    const tI = document.getElementById("btn-zh-tab-idiom");
    const tB = document.getElementById("btn-zh-tab-browse");
    if (tS) tS.onclick = () => { SFX.click(); mode = "search"; pickedCharObj = null; pickedCommonWord = null; activeFilterPanel = null; idiomReturnOrigin = null; renderHelper(); };
    if (tI) tI.onclick = () => { SFX.click(); mode = "idiom"; pickedIdiom = null; onlineIdiomState = null; activeFilterPanel = null; idiomReturnOrigin = null; renderHelper(); };
    if (tB) tB.onclick = () => { SFX.click(); mode = "browse"; pickedCharObj = null; activeFilterPanel = null; idiomReturnOrigin = null; renderHelper(); };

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
        (db.chars || []).some(c => c[3].includes(v) || (c[5] && c[5].includes(v)))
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
      showTeachFormFor = "";
      if (!v) { onlineIdiomState = null; renderHelper(); return; }
      if (idiomMap.has(v)) { onlineIdiomState = null; renderHelper(); return; }
      const fuzzy = allIdioms.filter(it => it[0].includes(v) || it[3].includes(v) || it[2].includes(v) || String(it[7]||"").includes(v) || String(it[9]||"").includes(v));
      if (!fuzzy.length && v.length >= 2) {
        triggerOnlineIdiomFetch(v);
      } else {
        onlineIdiomState = null;
        renderHelper();
      }
    };
    const btnIGo = document.getElementById("btn-idiom-go");
    if (btnIGo) btnIGo.onclick = () => { SFX.click(); goIdiomSearch(); };
    if (inpI) inpI.addEventListener("keydown", (e) => { if (e.isComposing || e.keyCode === 229) return; if (e.key === "Enter") { e.preventDefault(); goIdiomSearch(); } });
    const btnIClr = document.getElementById("btn-idiom-clear");
    if (btnIClr) btnIClr.onclick = () => { SFX.click(); idiomQuery = ""; pickedIdiom = null; onlineIdiomState = null; renderHelper(); };

    // Redirect from Idiom single-char to Word Search (preserving exact char)
    document.querySelectorAll(".btn-switch-to-word").forEach(el => el.onclick = () => {
      SFX.click();
      const sw = el.getAttribute("data-switch-word") || "";
      mode = "search";
      runWordSearch(sw);
    });

    // Teach Purin (Scheme 2A) bindings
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

    // Save to Magic Chest toggle (never force-closes cardOnly view!)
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

    // Idiom & common word pickers
    const btnIdiomRoll = document.getElementById("btn-idiom-roll");
    if (btnIdiomRoll) btnIdiomRoll.onclick = () => { SFX.click(); dailyIdiomIdx = Math.floor(Math.random() * Math.max(1, allIdioms.length)); renderHelper(); };
    const btnIdiomBack = document.getElementById("btn-idiom-back");
    if (btnIdiomBack) btnIdiomBack.onclick = () => {
      SFX.click();
      const curTitle = Array.isArray(pickedIdiom) ? pickedIdiom[0] : (pickedIdiom && pickedIdiom.onlineTerm ? pickedIdiom.onlineTerm : "");
      if (curTitle && idiomQuery.trim() === curTitle) idiomQuery = "";
      pickedIdiom = null;
      onlineIdiomState = null;
      idiomReturnOrigin = null;
      renderHelper();
    };
    const btnIdiomBackOrigin = document.getElementById("btn-idiom-back-origin");
    if (btnIdiomBackOrigin) btnIdiomBackOrigin.onclick = () => {
      SFX.click();
      if (!idiomReturnOrigin) return;
      const orig = idiomReturnOrigin;
      idiomReturnOrigin = null;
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
      if (!extIdiomsLoaded && typeof loadZhIdiomsExtBank === "function") {
        loadZhIdiomsExtBank().then(() => { extIdiomsLoaded = true; rebuildIdiomIndex(); renderHelper(); });
      }
      SFX.click(); idiomCat = el.getAttribute("data-idiom-cat") || ""; idiomQuery = ""; pickedIdiom = null; onlineIdiomState = null; renderHelper();
    });
    document.querySelectorAll(".btn-pick-idiom").forEach(el => el.onclick = () => {
      SFX.click(); const k = el.getAttribute("data-pick-idiom") || ""; const found = idiomMap.get(k); if (found) { pickedIdiom = found; renderHelper(); }
    });
    document.querySelectorAll(".btn-pick-cw").forEach(el => el.onclick = () => {
      SFX.click(); const k = el.getAttribute("data-pick-cw") || ""; const found = commonWordMap.get(k); if (found) { mode = "search"; pickedCharObj = null; pickedCommonWord = found; renderHelper(); }
    });
    document.querySelectorAll(".btn-jump-idiom").forEach(el => el.onclick = () => {
      SFX.click(); const k = el.getAttribute("data-jump-idiom") || ""; if (k) jumpToIdiom(k);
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
            bv.textContent = "🔴";
            bv.classList.add("animate-pulse");
            rec.onresult = (ev) => {
              const spoken = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || "";
              const cleanSp = String(spoken).replace(/[。，！？、\s]/g, "").trim();
              if (cleanSp) onSpoken(cleanSp);
            };
            rec.onend = () => { bv.textContent = "🎤"; bv.classList.remove("animate-pulse"); };
            rec.onerror = () => { bv.textContent = "🎤"; bv.classList.remove("animate-pulse"); };
            rec.start();
          } catch (e) { bv.textContent = "🎤"; bv.classList.remove("animate-pulse"); }
        };
      }
    };
    bindVoiceBtn("btn-zh-voice", inp, (sp) => runWordSearch(sp));
    bindVoiceBtn("btn-idiom-voice", inpI, (sp) => goIdiomSearch(sp));

    const btnRoll = document.getElementById("btn-zh-roll-egg");
    if (btnRoll) btnRoll.onclick = () => { SFX.click(); surpriseIdx = Math.floor(Math.random() * Math.max(1, polyKeys.length)); renderHelper(); };
    const btnBack = document.getElementById("btn-zh-back-res");
    if (btnBack) btnBack.onclick = () => { SFX.click(); pickedCharObj = null; pickedCommonWord = null; activeFilterPanel = null; renderHelper(); };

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
        if (stEl) { stEl.classList.remove("hidden"); stEl.textContent = "✍️ 正在載入筆順動畫…"; }
        fetchHanziStrokeData(sCh).then(res => {
          const curBox = document.getElementById("zh-tianzige-box");
          const curSt = document.getElementById("zh-stroke-status");
          if (!curBox) return;
          if (res.status === "offline") {
            if (curSt) curSt.textContent = "📡 這個字的筆順動畫需要連上網才能播放喔，連上網路看過一次就會自動存起來！";
            return;
          }
          if (res.status !== "ok" || !res.data || !res.data.strokes) {
            if (curSt) curSt.textContent = "🍮 這個字暫時沒有開源筆順動畫喔！";
            return;
          }
          const strokes = res.data.strokes;
          let step = 0;
          const drawFrame = () => {
            const bgPaths = strokes.map(d => `<path d="${d}" fill="#e7e5e4" />`).join("");
            const donePaths = strokes.slice(0, step).map((d, i) => `<path d="${d}" fill="${i === step - 1 ? "#ec4899" : "#292524"}" />`).join("");
            curBox.innerHTML = `<svg viewBox="0 0 1024 1024" class="w-full h-full"><g transform="scale(1, -1) translate(0, -900)">${bgPaths}${donePaths}</g></svg>`;
            if (curSt) curSt.textContent = `✍️ 筆順播放中：第 ${Math.min(step, strokes.length)} / ${strokes.length} 畫（參考開源字庫，細部以課本為準）`;
          };
          step = 1;
          drawFrame();
          strokeAnimTimer = setInterval(() => {
            if (!document.getElementById("zh-tianzige-box")) { stopStrokeAnim(); return; }
            step += 1;
            if (step > strokes.length) {
              stopStrokeAnim();
              if (curSt) curSt.textContent = `✅ 播完囉（共 ${strokes.length} 畫）！再點「✍️ 看筆順」可重播（參考開源字庫）`;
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
            extraDefs.innerHTML = '<div class="text-xs font-black text-sky-900">📖 教育部辭典釋義（兒童安心版）：</div>' +
              info.defs.map((df, i) => '<div class="p-2.5 rounded-xl bg-white border border-sky-200 text-xs font-bold text-stone-700 leading-relaxed">' + (i + 1) + '. ' + escapeHtmlSafe(cleanDictDefForKids(df)) + '</div>').join("");
          }
        } else if (res && res.status === "filtered") {
          if (rEl) rEl.textContent = "—";
          if (nEl) nEl.textContent = "—";
          if (cEl) cEl.textContent = "—";
          if (extraDefs) {
            extraDefs.classList.remove("hidden");
            extraDefs.innerHTML = '<div class="p-3 rounded-2xl bg-pink-50 border-2 border-pink-300 text-xs font-black text-pink-900 text-center leading-relaxed">🛡️ ' + escapeHtmlSafe(KID_SAFE_REFERRAL_MSG) + '</div>';
          }
        } else if (res && res.status === "offline") {
          if (rEl) rEl.textContent = "需連線";
          if (nEl) nEl.textContent = "—";
          if (cEl) cEl.textContent = "—";
          if (extraDefs) {
            extraDefs.classList.remove("hidden");
            if (isOut) {
              extraDefs.innerHTML = '<div class="p-3 rounded-2xl bg-sky-50 border-2 border-sky-300 text-xs font-black text-sky-900 text-center leading-relaxed">' + escapeHtmlSafe(ZH_OFFLINE_CHAR_MSG) + '</div>';
            } else {
              extraDefs.innerHTML = '<div class="text-[11px] font-bold text-sky-700 text-center">📡 目前沒有連上網路，連上網路就能查詢部首與筆畫喔！</div>';
            }
          }
        } else {
          if (rEl) rEl.textContent = "查無資料";
          if (nEl) nEl.textContent = "—";
          if (cEl) cEl.textContent = "—";
          if (extraDefs && isOut) {
            extraDefs.classList.remove("hidden");
            extraDefs.innerHTML = '<div class="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-black text-amber-900 text-center">🍮 教育部萌典找不到這個字喔，檢查看看有沒有寫錯字吧！</div>';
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
  const gradeNum = Number(opts.grade || (typeof CLOUD_GRADE === "number" ? CLOUD_GRADE : 4));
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

  const mountQuizInto = (container, closeFn) => {
    const renderQuestion = () => {
      if (!livePool.length) {
        container.innerHTML = `
          <div class="p-5 rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-4 border-amber-300 shadow-xl text-center space-y-3">
            <div class="text-5xl">🎉👑</div>
            <div class="text-lg font-black text-amber-900">英語小口袋全清空！</div>
            <div class="text-sm font-bold text-stone-600">太神啦！你把口袋裡的難字全部收服畢業囉！</div>
            <button id="btn-pq-empty-close" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-emerald-500 text-white text-base font-black shadow">✨ 開心收工</button>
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
      let autoSpeak = false;
      if (qType === "listen_zh") {
        autoSpeak = true;
        const qOpts = [target, ...others].sort(() => Math.random() - 0.5);
        promptHtml = `<div class="text-sm font-bold text-stone-700">${curPartner.name}小聲唸了一個字，是什麼意思？</div>`;
        optsHtml = qOpts.map(o => `<button type="button" data-ok="${o.en === target.en ? "1" : "0"}" class="btn-play-opt sanrio-btn py-3 px-4 rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-300 text-base font-black text-stone-800 shadow-xs">${escapeHtmlSafe(o.zh || o.en)}</button>`).join("");
      } else if (qType === "zh_to_en") {
        const qOpts = [target, ...others].sort(() => Math.random() - 0.5);
        promptHtml = `
          <div class="text-sm font-bold text-stone-700">幫${curPartner.name}找出這張英文小卡片吧！</div>
          <div class="inline-block px-4 py-1.5 rounded-2xl bg-amber-100 border-2 border-amber-300 text-lg font-black text-amber-950">${target.icon || "✨"} ${escapeHtmlSafe(target.zh)}</div>`;
        optsHtml = qOpts.map(o => `<button type="button" data-ok="${o.en === target.en ? "1" : "0"}" class="btn-play-opt sanrio-btn py-3 px-4 rounded-2xl bg-white hover:bg-sky-50 border-2 border-sky-300 text-base font-black text-sky-950 shadow-xs">${escapeHtmlSafe(o.en)}</button>`).join("");
      } else {
        autoSpeak = true;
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
        ? `<div id="play-partner-stage" class="w-16 h-16 rounded-2xl ${curPartner.bg || "bg-amber-50"} border-2 ${curPartner.ring} p-1 shadow-sm flex items-center justify-center shrink-0 ${popCls}"><img src="${curPartner.bodyImg || curPartner.img}" alt="${escapeHtmlSafe(curPartner.name)}" class="w-full h-full object-contain sprite-cutout" /></div>`
        : `<div id="play-partner-stage" class="w-12 h-12 rounded-full bg-white border-2 ${curPartner.ring} overflow-hidden shadow-sm shrink-0 ${popCls}"><img src="${curPartner.img}" alt="${escapeHtmlSafe(curPartner.name)}" class="w-full h-full object-cover" /></div>`;
      const cardShellCls = inCottage
        ? "min-h-[62dvh] flex flex-col justify-between rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-4 border-amber-300 shadow-xl p-3.5 text-center"
        : "rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-4 border-amber-300 shadow-xl p-4 space-y-3 text-center";
      const actionBtnsHtml = inCottage
        ? `<div id="play-q-actions" class="hidden pt-2">
            <button id="btn-play-next" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-amber-400 text-white text-base font-black shadow-md">🎲 再玩一題！</button>
          </div>`
        : `<div id="play-q-actions" class="hidden grid grid-cols-2 gap-2 pt-2">
            <button id="btn-play-next" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-amber-400 text-white text-sm font-black shadow">🎲 再玩一題！</button>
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
                <button id="btn-play-grad-yes" type="button" class="sanrio-btn py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-black">🎓 畢業移出！</button>
                <button id="btn-play-grad-keep" type="button" class="sanrio-btn py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-xs font-black">留在口袋</button>
              </div>
            </div>
          </div>
          ${actionBtnsHtml}
        </div>`;

      if (autoSpeak) setTimeout(() => { if (typeof speakText === "function") speakText(target.en, "en-US", 0.88); }, handoverMsg ? 260 : 120);
      container.querySelector("#btn-play-exit-top").onclick = closeFn;
      container.querySelector("#btn-play-say").onclick = () => { if (typeof speakText === "function") speakText(target.en, "en-US", 0.88); };
      container.querySelector("#btn-play-slow").onclick = () => { if (typeof speakText === "function") speakText(target.en, "en-US", 0.48); };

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
          if (psEl) { psEl.classList.add("animate-bounce"); setTimeout(() => psEl.classList.remove("animate-bounce"), 950); }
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
                const cntBadge = document.getElementById("cottage-pocket-cnt");
                if (cntBadge) { cntBadge.textContent = String(dj.pocket.length); cntBadge.classList.toggle("hidden", dj.pocket.length <= 0); }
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
            const todayK = (typeof getTodayDateStr === "function") ? getTodayDateStr() : "";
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
              setTimeout(() => {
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
          setTimeout(() => { if (typeof speakText === "function") speakText(target.en, "en-US", 0.48); }, 250);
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
        const cntBadge = document.getElementById("cottage-pocket-cnt");
        if (cntBadge) { const _pc = (ensureEnglishDojoState().pocket || []).length; cntBadge.textContent = String(_pc); cntBadge.classList.toggle("hidden", _pc <= 0); }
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
  ov.className = "fixed inset-0 z-[9999] bg-black/35 flex items-center justify-center p-3 overscroll-none";
  ov.style.touchAction = "none";
  const box = document.createElement("div");
  box.className = "w-[94vw] max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain";
  box.style.touchAction = "pan-y";
  ov.appendChild(box);
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  const closeOv = () => {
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
        ? `<div id="zhp-partner-stage" class="w-16 h-16 rounded-2xl ${curPartner.bg || "bg-amber-50"} border-2 ${curPartner.ring} p-1 shadow-sm flex items-center justify-center shrink-0 ${popCls}"><img src="${curPartner.bodyImg || curPartner.img}" alt="${escapeHtmlSafe(curPartner.name)}" class="w-full h-full object-contain sprite-cutout" /></div>`
        : `<div id="zhp-partner-stage" class="w-12 h-12 rounded-full bg-white border-2 ${curPartner.ring} overflow-hidden shadow-sm shrink-0 ${popCls}"><img src="${curPartner.img}" alt="${escapeHtmlSafe(curPartner.name)}" class="w-full h-full object-cover" /></div>`;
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
                <button id="btn-zhp-grad-yes" type="button" class="sanrio-btn py-2 rounded-xl bg-emerald-500 text-white text-sm font-black">🎓 畢業移出！</button>
                <button id="btn-zhp-grad-keep" type="button" class="sanrio-btn py-2 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-sm font-black">📌 留在詞本</button>
              </div>
            </div>
          </div>
          <div id="zhp-actions" class="hidden pt-2.5">
            <button id="btn-zhp-next" type="button" class="sanrio-btn w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-amber-400 text-white text-lg sm:text-xl font-black shadow-md">🎲 再玩一題！</button>
          </div>
        </div>`;

      container.querySelector("#btn-zhp-exit-top").onclick = closeFn;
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
          if (psEl) { psEl.classList.add("animate-bounce"); setTimeout(() => psEl.classList.remove("animate-bounce"), 950); }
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
            const todayK = (typeof getTodayDateStr === "function") ? getTodayDateStr() : "";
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
              setTimeout(renderQ, 440);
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
  ov.className = "fixed inset-0 z-[9999] bg-black/45 flex items-center justify-center p-3 overscroll-none";
  ov.style.touchAction = "none";
  const box = document.createElement("div");
  box.className = "w-[95vw] max-w-lg max-h-[90dvh] overflow-y-auto overscroll-contain my-auto";
  box.style.touchAction = "pan-y";
  ov.appendChild(box);
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  const closePlay = () => {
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
  ov.className = "fixed inset-0 z-[9998] bg-black/55 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closePocket = () => {
    stopPocketRadio();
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

    let bodyHtml = "";
    if (activeTab === "en") {
      bodyHtml = `
        ${overCap ? `<div class="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] font-black text-rose-700">🍮 布丁狗提醒：英語小口袋裝超過 20 個字囉！先玩幾題收服畢業吧～</div>` : ""}
        ${enList.length ? `
          <div class="grid grid-cols-2 gap-2">
            <button id="btn-mp-play" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 text-white text-sm font-black shadow-sm whitespace-nowrap">🎮 ${fromCottage ? "找小夥伴玩！" : "跟布丁狗玩！"}</button>
            <button id="btn-mp-radio" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-black shadow-sm whitespace-nowrap">📻 幫我全部唸</button>
          </div>
          <div class="flex items-center justify-between gap-2 px-0.5">
            <span class="text-[11px] font-bold text-stone-500">💡 點單字發音${mpHideZh ? "＋偷看中文" : ""}，集滿 ⭐⭐⭐ 畢業！</span>
            <button id="btn-mp-mask-zh" type="button" class="px-2.5 py-0.5 rounded-full text-[11px] font-black border whitespace-nowrap ${mpHideZh ? "bg-amber-500 text-white border-amber-600" : "bg-white text-amber-800 border-amber-300"}">${mpHideZh ? "👀 顯示中文" : "🙈 遮中文自測"}</button>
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
          <div class="py-8 text-center space-y-2">
            <div class="text-4xl">🎉✨</div>
            <div class="text-sm font-black text-amber-900">英語小口袋清空！你把難字全都收服啦！</div>
            <div class="text-xs font-bold text-stone-500">在英文練功房或冒險答題時點「⭐ 收進口袋」，單字就會飛進魔法寶箱喔～</div>
          </div>
        `}`;
    } else {
      // 📒 國語小詞本 tab
      bodyHtml = `
        <div class="grid grid-cols-2 gap-2">
          <button id="btn-zhp-play" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 text-white text-sm font-black shadow-sm whitespace-nowrap">🎮 找小夥伴玩！</button>
          <button id="btn-zhp-radio" type="button" ${!zhFiltered.length ? "disabled" : ""} class="sanrio-btn py-2.5 px-2 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-black shadow-sm whitespace-nowrap disabled:opacity-40">📻 幫我全部唸</button>
        </div>
        <div class="flex items-center justify-between gap-1.5 flex-wrap">
          <div class="flex items-center gap-1 flex-wrap">
            <button type="button" data-zhf="all" class="btn-zhp-filter px-2.5 py-0.5 rounded-full text-[11px] font-black border ${zhFilter==="all" ? "bg-amber-500 text-white border-amber-600" : "bg-white text-stone-600 border-amber-200"}">全部(${zhAll.length})</button>
            <button type="button" data-zhf="char" class="btn-zhp-filter px-2.5 py-0.5 rounded-full text-[11px] font-black border ${zhFilter==="char" ? "bg-pink-500 text-white border-pink-600" : "bg-white text-stone-600 border-pink-200"}">🔤 生字多音</button>
            <button type="button" data-zhf="phrase" class="btn-zhp-filter px-2.5 py-0.5 rounded-full text-[11px] font-black border ${zhFilter==="phrase" ? "bg-sky-500 text-white border-sky-600" : "bg-white text-stone-600 border-sky-200"}">📜 成語詞語</button>
            ${zhMasteredCnt > 0 ? `<button id="btn-zhp-clear-grad" type="button" class="px-2.5 py-0.5 rounded-full text-[11px] font-black border bg-emerald-50 text-emerald-800 border-emerald-300">✨ 清理已收服(${zhMasteredCnt})</button>` : ""}
          </div>
          <button id="btn-zhp-mask" type="button" class="px-2.5 py-0.5 rounded-full text-[11px] font-black border whitespace-nowrap ${zhHideHint ? "bg-amber-500 text-white border-amber-600" : "bg-white text-amber-800 border-amber-300"}">${zhHideHint ? "👀 顯示提示" : "🙈 遮提示自測"}</button>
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
                            ${item.isPoly ? `<span class="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black">⚡多音</span>` : ""}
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
            <div class="text-4xl">📒✨</div>
            <div class="text-sm font-black text-amber-900">國語小詞本還是空的喔！</div>
            <div class="text-xs font-bold text-stone-500">在布丁狗生字＆成語小助手裡按「⭐ 收進寶箱」，就能收進這裡複習；也可以直接點上方「🎮 找小夥伴玩！」練 5 題多音字＆成語喔！</div>
          </div>
        `}`;
    }

    ov.innerHTML = `
      <div class="w-full max-w-md max-h-[88vh] flex flex-col rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-4 border-amber-300 shadow-2xl overflow-hidden">
        <div class="px-4 py-3 bg-gradient-to-r from-amber-200 via-yellow-100 to-pink-100 border-b-2 border-dashed border-amber-300 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-2 min-w-0">
            <div class="w-10 h-10 rounded-full bg-white border-2 border-amber-400 flex items-center justify-center overflow-hidden shrink-0"><img src="${ASSETS.iconMagicChest}" alt="魔法寶箱" class="w-8 h-8 object-contain" /></div>
            <div class="min-w-0">
              <div class="text-sm sm:text-base font-black text-amber-950 truncate">✨ 魔法寶箱</div>
              <div class="text-[11px] font-bold text-amber-800">${activeTab==="en" ? (enList.length ? `英語小口袋裝了 ${enList.length} 顆單字寶石！` : "英語小口袋空空的，好棒！") : (zhUnmastered ? `國語小詞本有 ${zhUnmastered} 筆待收服寶藏！` : "隨時都能找小夥伴玩多音字＆成語！")}</div>
            </div>
          </div>
          <button id="btn-mp-close" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-white border-2 border-amber-300 text-amber-900 text-xs font-black shrink-0">收起寶箱</button>
        </div>
        <div class="px-3.5 pt-3 pb-1 grid grid-cols-2 gap-2 shrink-0">
          <button id="btn-chest-tab-en" type="button" class="py-1.5 rounded-2xl text-xs font-black border-2 ${activeTab==="en" ? "bg-amber-500 text-white border-amber-600" : "bg-white text-stone-600 border-amber-200"}">🔤 英語小口袋 (${enList.length})</button>
          <button id="btn-chest-tab-zh" type="button" class="py-1.5 rounded-2xl text-xs font-black border-2 ${activeTab==="zh" ? "bg-pink-500 text-white border-pink-600" : "bg-white text-stone-600 border-pink-200"}">📒 國語小詞本 (${zhAll.length})</button>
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
      openPurinPlayQuizModal({
        words: enList,
        grade: (typeof CLOUD_GRADE === "number" ? CLOUD_GRADE : 4),
        mode: "pocket",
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
    // Open pure standalone detail card (cardOnly: true) -> returns seamlessly to Magic Chest!
    ov.querySelectorAll(".btn-zhp-open").forEach(el => el.onclick = () => {
      SFX.click();
      const tp = el.getAttribute("data-zhp-open-type") || "char";
      const ky = el.getAttribute("data-zhp-open-key") || "";
      stopPocketRadio();
      if (ov && ov.parentNode) ov.remove();
      if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
      const backFn = () => openMagicPocketModal({ fromCottage, initialTab: "zh" });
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
  toast.className = "fixed bottom-5 left-1/2 -translate-x-1/2 z-[120] max-w-[92vw] sm:max-w-md px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-pink-50 to-sky-50 border-2 border-pink-300 shadow-lg text-xs sm:text-sm font-black text-pink-900 text-center pointer-events-none transition-opacity duration-500";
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
  ov.className = "fixed inset-0 z-[9999] bg-black/55 flex items-center justify-center p-2 sm:p-4 overscroll-none";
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
    const fontBtnCls = curStep > 0 ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-amber-50 text-amber-900 border-amber-300";

    ov.innerHTML = `
      <div id="tw-food-card" ${fontAttr} class="dex-detail-card w-[94vw] max-w-[390px] sm:max-w-[430px] max-h-[93dvh] flex flex-col rounded-3xl border-4 border-[#F3E9D2] shadow-2xl overflow-hidden" style="background:#FDF8EC;">
        <!-- Top bar -->
        <div class="px-3.5 pt-3 pb-1.5 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-1 flex-wrap min-w-0">
            <span class="px-2.5 py-0.5 rounded-full bg-pink-500 text-white text-[11px] font-black whitespace-nowrap">${escapeHtmlSafe(item.categoryLabel)}</span>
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
            <div class="text-[11px] font-bold text-[#8A623C] mt-0.5">🔍 點圖片放大細看＋小彩蛋</div>
          </div>

          <!-- Title & Audio -->
          <div class="flex items-center justify-between gap-2 pt-0.5">
            <div class="min-w-0 flex-1">
              <div class="dex-detail-en font-black text-stone-800 break-words">${escapeHtmlSafe(item.en)}</div>
              <div class="dex-detail-zh font-black text-pink-700 mt-0.5">${escapeHtmlSafe(item.zh)}</div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button id="btn-twf-say" type="button" class="sanrio-btn h-9 px-3.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-black shadow-xs whitespace-nowrap flex items-center gap-1">🔊 唸</button>
              <button id="btn-twf-slow" type="button" class="sanrio-btn h-9 px-3 rounded-full bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black shadow-xs whitespace-nowrap flex items-center gap-1">🐢 慢</button>
            </div>
          </div>

          <!-- Unified Dual-Track Passport Stamps -->
          <div class="grid grid-cols-2 gap-2">
            <button id="btn-twf-eaten" type="button" class="sanrio-btn py-2 px-2.5 rounded-xl border-2 text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 ${isEaten ? "bg-amber-500 border-amber-600 text-white shadow-xs" : "bg-white border-amber-300 text-amber-900 hover:bg-amber-50"}">
              <span>${isEaten ? "✓ 已吃過！" : "✓ 我吃過！"}</span>
            </button>
            <button id="btn-twf-want" type="button" class="sanrio-btn py-2 px-2.5 rounded-xl border-2 text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 ${isWant ? "bg-yellow-400 border-amber-500 text-amber-950 shadow-xs" : "bg-white border-amber-200 text-amber-800 hover:bg-yellow-50"}">
              <span>${isWant ? "★ 已收藏想吃" : "★ 好想吃！"}</span>
            </button>
          </div>

          <!-- Food Secret Note -->
          <div class="p-3 rounded-2xl bg-white border-2 border-amber-200/80 text-left space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="text-xs font-black text-amber-800">💡 美食小秘密</div>
              <button id="btn-twf-note-say" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-[11px] font-black shadow-2xs whitespace-nowrap">🔊 唸中文</button>
            </div>
            <div class="dex-detail-prose font-bold text-stone-700">${escapeHtmlSafe(item.note)}</div>
          </div>

          <!-- Practical short phrase (with both normal & slow audio) -->
          ${item.phraseEn ? `
            <div class="p-3 rounded-2xl bg-sky-50/90 border-2 border-sky-200 flex items-center justify-between gap-2 text-left">
              <div class="min-w-0 flex-1 space-y-0.5">
                <div class="text-[11px] font-black text-sky-800">🗣️ 這樣點餐／介紹：</div>
                <div class="dex-detail-phrase font-black text-stone-800 break-words">${escapeHtmlSafe(item.phraseEn)}</div>
                <div class="text-xs font-bold text-stone-500 leading-snug">${escapeHtmlSafe(item.phraseZh || "")}</div>
              </div>
              <div class="flex flex-col gap-1.5 shrink-0">
                <button id="btn-twf-phrase-say" type="button" class="sanrio-btn w-10 h-9 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-black flex items-center justify-center shadow-xs" title="正常唸例句">🔊</button>
                <button id="btn-twf-phrase-slow" type="button" class="sanrio-btn w-10 h-8 rounded-full bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black flex items-center justify-center shadow-xs" title="慢速唸例句">🐢</button>
              </div>
            </div>` : ""}

          <!-- Compare-with jump -->
          ${compItem ? `
            <button id="btn-twf-compare" type="button" class="sanrio-btn w-full py-2 px-3 rounded-xl bg-pink-50 hover:bg-pink-100 border border-pink-300 text-pink-800 text-xs font-black flex items-center justify-between gap-2 text-left">
              <span class="min-w-0">🔗 容易搞混比一比：${escapeHtmlSafe(compItem.zh)}（${escapeHtmlSafe(compItem.en)}）</span>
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
  ov.className = "fixed inset-0 z-[9999] bg-black/55 flex items-center justify-center p-2 sm:p-4 overscroll-none";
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
    if (n >= 10) return { tier: 3, badge: "👑 五星傳奇餐車", cls: "bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 border-amber-500" };
    if (n >= 6)  return { tier: 2, badge: "✨ 人氣星光餐車", cls: "bg-gradient-to-r from-pink-500 to-amber-400 text-white border-pink-400" };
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
                    <img src="${escapeHtmlSafe(f.image)}" alt="${escapeHtmlSafe(f.zh)}" class="w-12 h-12 object-contain" />
                    <span class="text-[10.5px] font-black text-stone-800 line-clamp-1">${escapeHtmlSafe(f.zh)}</span>
                  </button>`).join("")}
              </div>
            </div>` : ""}
          <button id="btn-nmo-finish-exit" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-pink-500 text-white text-sm font-black shadow">✨ 收攤回美食圖鑑</button>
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
      : `<img src="${captainId === "pochacco" ? ASSETS.pochacco : (captainId === "cinnamon" ? ASSETS.cinnamon : ASSETS.purin)}" alt="${escapeHtmlSafe(captainName)}" class="w-full h-full object-contain sprite-cutout" />`;

    const guestVisualHtml = guest.isHero && typeof renderHeroLayersHtml === "function"
      ? renderHeroLayersHtml(guest.id, null, { compact: true })
      : `<img src="${escapeHtmlSafe(guest.img)}" alt="${escapeHtmlSafe(guest.name)}" class="w-full h-full object-contain sprite-cutout" />`;

    const paint = () => {
      const curTarget = targets[Math.min(stepIdx, targets.length - 1)];
      const rank = getTruckRank(servedGuests);
      const curStepFont = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
      const fontAttr = curStepFont === 2 ? 'data-local-font="xl"' : (curStepFont === 1 ? 'data-local-font="lg"' : "");
      const fontLbl = curStepFont === 2 ? "A++" : (curStepFont === 1 ? "A+ 大" : "A+");
      const fontBtnCls = curStepFont > 0 ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-white text-amber-900 border-amber-300";

      ov.innerHTML = `
        <div ${fontAttr} class="dex-detail-card w-[95vw] max-w-[420px] max-h-[94dvh] flex flex-col rounded-3xl border-4 border-amber-300 shadow-2xl overflow-hidden" style="background:#FDF8EC;">
          <!-- Top Header -->
          <div class="px-3 py-2 bg-gradient-to-r from-amber-200 via-orange-100 to-pink-100 border-b-2 border-dashed border-amber-300 flex items-center justify-between gap-1.5 shrink-0">
            <div class="min-w-0 flex items-center gap-1.5">
              <span class="text-sm font-black text-amber-950 truncate">🛎️ 台灣美食小店長</span>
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
              <img src="./assets/images/food/tw_food_truck_bg.webp?v=6.24.1" alt="台灣美食小餐車" class="absolute inset-0 w-full h-full object-cover object-center" />

              <!-- Rank Atmosphere Badge + Twinkling Fairy Lights -->
              <div class="absolute top-1.5 left-1.5 z-30 px-2 py-0.5 rounded-full border text-[10px] font-black shadow-2xs ${rank.cls}">${rank.badge}</div>
              ${rank.tier >= 1 ? `<div class="absolute top-[33%] left-[37%] right-[35%] z-20 flex justify-between pointer-events-none text-[11px]"><span class="truck-fairy-twinkle">✨</span><span class="truck-fairy-twinkle" style="animation-delay:0.4s;">💛</span><span class="truck-fairy-twinkle" style="animation-delay:0.8s;">✨</span></div>` : ""}
              ${rank.tier >= 3 ? `<div class="absolute top-1.5 right-1.5 z-30 px-2 py-0.5 rounded-full bg-amber-400/95 border border-white text-amber-950 text-[10px] font-black shadow">👑 五星認證</div>` : ""}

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
                        <img src="${escapeHtmlSafe(sf.image)}" alt="${escapeHtmlSafe(sf.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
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
                <button id="btn-nmo-listen-toggle" type="button" class="sanrio-btn px-2 py-0.5 rounded-full border text-[10.5px] font-black whitespace-nowrap ${listeningMode ? "bg-indigo-600 text-white border-indigo-700" : "bg-stone-50 text-stone-600 border-stone-200"}">
                  ${listeningMode ? "🎧 聽力挑戰 ON" : "🎧 聽力挑戰"}
                </button>
              </div>

              <div class="dex-detail-phrase font-black text-stone-800 leading-snug">
                ${buildOrderTextHtml(curTarget)}
              </div>

              <div class="flex items-center gap-1.5 flex-wrap">
                <button id="btn-nmo-say" type="button" class="sanrio-btn h-8 px-3 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-black shadow-2xs flex items-center gap-1">🔊 聽點餐</button>
                <button id="btn-nmo-slow" type="button" class="sanrio-btn h-8 px-3 rounded-full bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black shadow-2xs flex items-center gap-1">🐢 慢速聽</button>
                ${(listeningMode && !peekRevealed && !solved) ? `<button id="btn-nmo-peek" type="button" class="sanrio-btn h-8 px-2.5 rounded-full bg-pink-50 hover:bg-pink-100 border border-pink-300 text-pink-700 text-xs font-black">👀 偷看英文</button>` : ""}
              </div>
            </div>

            <!-- Feedback Banner -->
            <div id="nmo-fb" class="${solved ? "" : "hidden"} p-2.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-center space-y-1">
              ${solved ? `
                <div class="text-sm font-black text-emerald-800">“${escapeHtmlSafe(guest.cheerEn)}”</div>
                <div class="text-xs font-bold text-emerald-700">${escapeHtmlSafe(guest.cheerZh)}</div>
                <div class="text-[11px] font-bold text-stone-600">💡 ${escapeHtmlSafe(curTarget.zh)}（${escapeHtmlSafe(curTarget.en)}）— ${escapeHtmlSafe(curTarget.note)}</div>
              ` : ""}
            </div>
            <div id="nmo-hint-fb" class="hidden p-2 rounded-xl bg-amber-50 border border-amber-200 text-center text-xs font-bold text-amber-900"></div>

            ${solved ? `<button id="btn-nmo-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-amber-400 text-white text-sm font-black shadow">🛎️ 招待下一位客人！</button>` : ""}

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
        <div class="w-16 h-16 mx-auto rounded-full bg-amber-50 border-2 border-amber-300 overflow-hidden animate-bounce"><img src="${ASSETS.pet_hood_dog}" alt="小汪" class="w-full h-full object-contain p-1" /></div>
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
      ? `🏫 英文練功房｜${activePortalObj.label}`
      : `🏫 英文練功房｜${shortGLabel}`);
  const portalBar = portals.length ? `
    <div class="p-2.5 rounded-2xl bg-gradient-to-r from-indigo-100 via-purple-50 to-pink-100 border-2 border-indigo-300 shadow-xs space-y-1.5">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <span class="text-xs font-black text-indigo-900">✨ 汪汪星光特訓門・免費解鎖神功！</span>
        ${_dojoPortalGrade ? `<button data-portal-g="" class="btn-dojo-portal sanrio-btn px-2.5 py-0.5 rounded-full bg-pink-500 text-white text-[11px] font-black shadow-xs">↩️ 回主線關卡</button>` : ""}
      </div>
      <div class="grid grid-cols-${Math.min(3, portals.length)} gap-1.5">
        ${portals.map(p => `<button data-portal-g="${p.g}" class="btn-dojo-portal sanrio-btn py-1.5 px-2 rounded-xl border-2 text-center ${_dojoPortalGrade === p.g ? "bg-indigo-600 border-indigo-700 text-white shadow-sm" : "bg-white/95 border-indigo-200 text-indigo-900 hover:bg-indigo-50"}"><div class="text-[11px] font-black leading-tight">${p.label}</div><div class="text-[9px] font-bold ${_dojoPortalGrade === p.g ? "text-indigo-100" : "text-stone-500"} mt-0.5">${p.desc}</div></button>`).join("")}
      </div>
    </div>` : "";

  const unitPills = enStages.map(st => {
    const b = getDojoTreeBadge(activeGrade, st.id);
    const active = st.id === activeSt.id;
    return `<button data-dojo-unit="${st.stageNum}" class="dojo-unit-btn sanrio-btn px-1.5 py-1.5 rounded-xl border-2 text-center leading-tight ${active ? "bg-sky-500 border-sky-600 text-white shadow-sm" : "bg-white border-sky-200 text-sky-900 hover:bg-sky-50"}">
      <div class="text-[10px] font-black ${active ? "text-sky-100" : "text-sky-600"}">${b.icon} 第 ${st.stageNum} 關</div>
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
            <img src="${ASSETS.pet_hood_dog}" alt="${escapeHtmlSafe(pupName)}" class="w-full h-full object-contain sprite-cutout" />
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
            <button id="btn-dex-nightmarket-game" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-gradient-to-r from-pink-500 to-amber-500 text-white text-[11px] font-black shadow-xs whitespace-nowrap">🛎️ 台灣美食小店長</button>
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
          <button id="btn-dex-toggle-todo" type="button" class="px-2.5 py-0.5 rounded-full text-[11px] font-black border ${_dojoDexOnlyTodo ? "bg-emerald-500 text-white border-emerald-600" : "bg-white text-stone-600 border-stone-300"}">${_dojoDexOnlyTodo ? "✅ 只看未點亮" : "○ 顯示全部"}</button>
        </div>`;

      const listHtml = isTwView ? (twFiltered.length === 0 ? `
        <div class="p-6 rounded-2xl bg-amber-50 border-2 border-amber-200 text-center space-y-1.5">
          <div class="text-3xl">🍢🔍</div>
          <div class="text-sm font-black text-amber-900">這個分類還沒有美食喔！</div>
          <div class="text-xs font-bold text-stone-500">點點美食圖片就能蓋上「😋 我吃過」或「🤤 好想吃」印章！</div>
        </div>` : `
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
          ${twFiltered.map(item => {
            const isE = twPass.eaten.includes(item.id);
            const isW = twPass.want.includes(item.id);
            return `
              <button type="button" data-open-twf="${item.id}" class="btn-open-twf sanrio-btn p-2 rounded-2xl border-2 ${isE ? "border-emerald-300 bg-emerald-50/40" : "border-[#F3E9D2] bg-[#FDF8EC]"} text-center space-y-1.5 shadow-2xs relative">
                ${isE ? `<span class="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[9.5px] font-black shadow-xs">😋吃過</span>` : (isW ? `<span class="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[9.5px] font-black shadow-xs">🤤想吃</span>` : "")}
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
          <div class="text-3xl">🍮🔍</div>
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
              ? `<span class="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 text-[9.5px] font-black">🍢小吃</span>`
              : (tierN === 1
                ? `<span class="px-1.5 py-0.2 rounded-full bg-pink-100 text-pink-700 text-[9.5px] font-black">⭐核心</span>`
                : `<span class="px-1.5 py-0.2 rounded-full bg-sky-100 text-sky-700 text-[9.5px] font-black">📚1000</span>`);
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
                    <button type="button" data-dex-master="${escapeHtmlSafe(en)}" class="btn-dex-master px-2.5 py-1 rounded-full text-[11px] font-black border ${isM ? "bg-emerald-500 text-white border-emerald-600" : "bg-white text-stone-600 border-stone-300 hover:bg-emerald-50"}">${isM ? "✅ 我會了" : "○ 我會了"}</button>
                    <button type="button" data-dex-pocket="${escapeHtmlSafe(en)}" class="btn-dex-pocket px-2 py-1 rounded-full text-[11px] font-black border ${isP ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-white text-amber-800 border-amber-300 hover:bg-amber-50"}" title="收進英語小口袋">${isP ? "🎒" : "⭐"}</button>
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
            <button id="btn-dex-open-pocket" type="button" class="sanrio-btn shrink-0 px-2.5 py-0.5 rounded-full bg-amber-400 hover:bg-amber-500 border border-amber-500 text-amber-950 text-[11px] font-black whitespace-nowrap">🎒 小口袋(${(dj.pocket || []).length}/15)</button>
          </div>
          <div class="w-full h-1.5 rounded-full bg-white border border-emerald-200 overflow-hidden">
            <div class="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all" style="width:${pctTotal}%"></div>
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
            <button type="button" data-dex-tier="${t.key}" class="btn-dex-tier sanrio-btn py-1 px-1 rounded-xl border-2 text-center ${_dojoDexTier === t.key ? "bg-pink-500 border-pink-600 text-white shadow-xs" : "bg-white border-pink-200 text-stone-700 hover:bg-pink-50"}">
              <div class="text-[11px] font-black leading-tight">${t.icon} ${t.label}</div>
              <div class="text-[9px] font-bold ${_dojoDexTier === t.key ? "text-pink-100" : "text-stone-400"}">${t.cnt}字</div>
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
          <button id="btn-dex-play-now" type="button" class="sanrio-btn shrink-0 px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-amber-400 text-white text-xs font-black shadow-xs whitespace-nowrap">🎮 隨手玩</button>
        </div>

        <div id="dex1000-results-area" class="space-y-2">
          ${window._buildDex1000ResultsHtml()}
        </div>
      </div>`;
  } else if (isPocketTab) {
    if (!dj.pocket.length) {
      bodyHtml = `<div class="p-6 rounded-2xl bg-amber-50/80 border-2 border-amber-200 text-center space-y-2">
        <div class="text-4xl">⭐📘</div>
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
    const spokenSet = new Set(dj.spokenWords || []);
    const unitSpokenCnt = vocabList.filter(v => spokenSet.has(v.en)).length;
    const spokenPct = vocabList.length ? Math.round((unitSpokenCnt / vocabList.length) * 100) : 0;

    const stepTabBtn = (key, label) => `<button data-dojo-step="${key}" class="btn-dojo-step sanrio-btn flex-1 py-2 px-1.5 rounded-xl border-2 text-xs font-black whitespace-nowrap ${_dojoStepTab === key ? "bg-pink-500 border-pink-600 text-white shadow-sm" : "bg-white border-pink-200 text-pink-800 hover:bg-pink-50"}">${label}</button>`;
    const stepBar = `
    <div class="flex items-center gap-1.5">
      <div class="grid grid-cols-3 gap-1 flex-1 min-w-0">${stepTabBtn("cards", "① 字卡發音")}${stepTabBtn("theater", "② 劇場文法")}${stepTabBtn("warmup", "③ 暖身3題")}</div>
      <button id="btn-dojo-open-magic-pocket" type="button" class="sanrio-btn shrink-0 px-2.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 border-2 border-amber-500 text-amber-950 text-[11px] font-black shadow-xs whitespace-nowrap">🎒 口袋(${(dj.pocket || []).length})</button>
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
          <span class="px-2 py-0.5 rounded-lg bg-sky-500 text-white text-[11px] font-black">${escapeHtmlSafe(pg.group)}</span>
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
                <button id="btn-dojo-match-next" class="hidden sanrio-btn px-2.5 py-0.5 rounded-full bg-sky-500 text-white text-[11px] font-black shadow-xs animate-pulse">🔄 下一輪 4 組</button>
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
            <div class="text-3xl">${spItem.icon || "🔤"}</div>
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
        cardArea = `
          <div class="p-4 rounded-3xl bg-gradient-to-b from-white to-amber-50/50 border-2 ${isSpoken ? "border-emerald-300" : "border-sky-200"} shadow-sm text-center space-y-3 relative">
            <div class="flex items-center justify-between text-[11px] font-black text-stone-500">
              <span>🃏 第 ${safeIdx + 1} / ${vocabList.length} 張</span>
              <button data-pocket-en="${escapeHtmlSafe(v.en)}" class="btn-dojo-pocket px-2.5 py-0.5 rounded-full border ${isSaved ? "bg-amber-400 border-amber-500 text-white" : "bg-white border-stone-200 text-stone-500"}">${isSaved ? "⭐ 已收口袋" : "☆ 收進口袋"}</button>
            </div>
            <div id="dojo-card-peek" class="cursor-pointer py-1 space-y-2">
              <div class="text-5xl">${v.icon || "🔤"}</div>
              <div class="text-2xl sm:text-3xl font-black tracking-wide leading-tight">
                ${showEn ? renderWordColor(v) : `<span class="px-3 py-1 rounded-xl bg-stone-200 text-stone-600 text-sm">🎧 先點下面喇叭，點卡片可偷看</span>`}
              </div>
              <div class="text-base font-black text-stone-700">${showZh ? escapeHtmlSafe(v.zh) : `<span class="px-3 py-0.5 rounded-xl bg-amber-100 text-amber-800 text-xs">🙈 點卡片一下偷看中文！</span>`}</div>
              ${showEn ? renderDojoCardPhonics(v) : ""}
            </div>
            <div class="flex items-center justify-center gap-2 flex-wrap pt-1">
              <button data-dojo-say="${escapeHtmlSafe(v.en)}" data-rate="0.92" data-unlock-spoke="1" class="btn-dojo-say sanrio-btn px-3.5 py-1.5 rounded-full bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-900 text-xs font-black">🔊 布丁狗示範唸</button>
              <button data-dojo-say="${escapeHtmlSafe(v.en)}" data-rate="0.48" data-unlock-spoke="1" class="btn-dojo-say sanrio-btn px-3.5 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-900 text-xs font-black">🐢 慢速唸</button>
              <button id="btn-dojo-spoke-single" data-dojo-spoke="${escapeHtmlSafe(v.en)}" class="btn-dojo-spoke sanrio-btn px-3.5 py-1.5 rounded-full border-2 text-xs font-black ${isSpoken ? "bg-emerald-500 border-emerald-600 text-white" : (canSpeakNow ? "bg-pink-500 border-pink-600 text-white animate-pulse" : "bg-stone-100 border-stone-200 text-stone-400")}">${isSpoken ? "🗣️ 已開口 ⭐" : (canSpeakNow ? "🗣️ 我唸完囉！" : "🔒 先聽示範")}</button>
            </div>
            <div class="grid grid-cols-2 gap-2 pt-2 border-t border-amber-100">
              <button id="btn-dojo-prev-card" class="sanrio-btn py-2 rounded-xl bg-white border-2 border-sky-200 text-sky-900 text-xs font-black">⬅️ 上一張</button>
              <button id="btn-dojo-next-card" class="sanrio-btn py-2 rounded-xl bg-sky-500 border-2 border-sky-600 text-white text-xs font-black">下一張 ➡️</button>
            </div>
          </div>
          `;
      } else {
        if (!window._dojoListFilter) window._dojoListFilter = "all";
        if (!window._dojoListPeekSet) window._dojoListPeekSet = new Set();
        const unspokenList = vocabList.filter(v => !spokenSet.has(v.en));
        const filteredList = (window._dojoListFilter === "unspoken" && unspokenList.length > 0) ? unspokenList : vocabList;
        const radioActive = !!window._dojoListRadioRunning;
        const miniPhonicsTag = (vObj) => {
          const rawEn = String(vObj.en || "").trim();
          if (!rawEn) return "";
          if (rawEn.includes(" ")) return `<span class="text-[10px] font-bold text-sky-700 bg-sky-50 border border-sky-200 px-1.5 py-0.2 rounded-md">🎵 ${escapeHtmlSafe(rawEn.split(/\s+/).join(" · "))}</span>`;
          if (isLowGrade && vObj.phonics) return `<span class="text-[10px] font-bold text-stone-500 bg-stone-50 border border-stone-200 px-1.5 py-0.2 rounded-md">🔊 ${escapeHtmlSafe(vObj.phonics)}</span>`;
          const syls = splitTrueSyllables(rawEn, vObj.phonics);
          return syls.length >= 2 ? `<span class="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.2 rounded-md">👏 ${escapeHtmlSafe(syls.join(" · "))}</span>` : "";
        };
        cardArea = `
          <div class="space-y-2">
            <div class="p-2 rounded-2xl bg-gradient-to-r from-amber-50 via-pink-50 to-sky-50 border border-amber-200 flex items-center justify-between gap-1.5 flex-wrap">
              <div class="flex items-center gap-1">
                <button id="btn-dojo-list-radio" type="button" class="sanrio-btn px-2.5 py-1 rounded-full text-[11px] font-black border ${radioActive ? "bg-rose-500 text-white border-rose-600 animate-pulse" : "bg-sky-500 text-white border-sky-600"}">${radioActive ? "⏹️ 停止連唸" : "📻 全頁連唸"}</button>
                <button id="btn-dojo-list-radio-slow" type="button" class="sanrio-btn px-2.5 py-1 rounded-full text-[11px] font-black border bg-amber-100 text-amber-900 border-amber-300">🐢 慢速連唸</button>
              </div>
              <div class="flex items-center gap-1">
                <button id="btn-dojo-list-filter-all" type="button" class="px-2 py-0.5 rounded-full text-[10px] font-black border ${window._dojoListFilter === "all" ? "bg-emerald-500 text-white border-emerald-600" : "bg-white text-stone-600 border-stone-300"}">全部 (${vocabList.length})</button>
                <button id="btn-dojo-list-filter-todo" type="button" class="px-2 py-0.5 rounded-full text-[10px] font-black border ${window._dojoListFilter === "unspoken" ? "bg-pink-500 text-white border-pink-600" : "bg-white text-stone-600 border-stone-300"}">還沒唸 (${unspokenList.length})</button>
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
                          <span class="text-base leading-none">${v.icon || "🔤"}</span>
                          <span class="text-sm sm:text-base font-black leading-tight">${showEn ? renderWordColor(v) : `<span class="px-2 py-0.5 rounded bg-stone-200 text-stone-500 text-xs">🎧 點此聽＋偷看</span>`}</span>
                          ${showEn ? miniPhonicsTag(v) : ""}
                        </div>
                        <div class="text-xs font-bold text-stone-700 mt-0.5">${showZh ? escapeHtmlSafe(v.zh) : `<span class="text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded">🙈 點卡片偷看中文</span>`}</div>
                      </div>
                      <button data-pocket-en="${escapeHtmlSafe(v.en)}" class="btn-dojo-pocket shrink-0 px-1.5 py-0.5 rounded-full border text-[11px] font-black ${isSaved ? "bg-amber-400 border-amber-500 text-white" : "bg-white border-stone-200 text-stone-400"}">${isSaved ? "⭐" : "☆"}</button>
                    </div>
                    <div class="flex items-center justify-between gap-1 pt-0.5">
                      <div class="flex items-center gap-1">
                        <button data-dojo-say="${escapeHtmlSafe(v.en)}" data-rate="0.92" class="btn-dojo-say px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-[11px] font-black">🔊 唸</button>
                        <button data-dojo-say="${escapeHtmlSafe(v.en)}" data-rate="0.48" class="btn-dojo-say px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-black">🐢 慢</button>
                      </div>
                      <button data-dojo-spoke="${escapeHtmlSafe(v.en)}" class="btn-dojo-spoke px-2.5 py-0.5 rounded-full border text-[11px] font-black ${isSpoken ? "bg-emerald-500 border-emerald-600 text-white shadow-2xs" : "bg-pink-50 border-pink-300 text-pink-700"}">${isSpoken ? "🍮 已蓋章 ⭐" : "🗣️ 我唸完囉"}</button>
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
            <button id="btn-dojo-deck-core" class="sanrio-btn py-1.5 px-2 rounded-xl border-2 text-xs font-black ${_dojoVocabDeck === "core" ? "bg-amber-400 border-amber-500 text-amber-950 shadow-xs" : "bg-white border-amber-200 text-amber-900"}">⭐ 核心必背（${coreVocab.length} 字）</button>
            <button id="btn-dojo-deck-extra" class="sanrio-btn py-1.5 px-2 rounded-xl border-2 text-xs font-black ${_dojoVocabDeck === "extra" ? "bg-violet-500 border-violet-600 text-white shadow-xs" : "bg-white border-violet-200 text-violet-900"}">🌈 課本延伸（${extraVocab.length} 字）</button>
          </div>` : ""}
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0 flex-1 space-y-0.5">
                <div class="flex items-center justify-between text-[11px] font-black text-emerald-800">
                  <span>🗣️ 開口練讀：${unitSpokenCnt} / ${vocabList.length}</span>
                  <span>${spokenPct}%</span>
                </div>
                <div class="text-[11px] font-bold text-amber-800 leading-tight whitespace-nowrap truncate">🍮 慢慢唸，布丁狗隨時會抽考唷！</div>
              </div>
              <button id="btn-dojo-play-purin" type="button" class="sanrio-btn shrink-0 pl-1 pr-2.5 py-1 rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 hover:from-amber-400 hover:to-yellow-300 border-2 border-amber-400 text-amber-950 text-xs font-black shadow-xs flex items-center gap-1.5 whitespace-nowrap">
                <span class="w-6 h-6 rounded-full bg-white border border-amber-400 overflow-hidden shrink-0 inline-flex items-center justify-center"><img src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></span>
                <span>一起玩！</span>
              </button>
            </div>
            <div class="w-full h-2 rounded-full bg-emerald-100 overflow-hidden"><div class="h-full bg-emerald-400 transition-all" style="width:${spokenPct}%;"></div></div>
          </div>

          <div class="space-y-1.5">
            <div class="grid ${gNum >= 2 ? "grid-cols-4" : "grid-cols-3"} gap-1 w-full">
              <button id="btn-dojo-view-single" class="px-1 py-1.5 rounded-full text-[11px] sm:text-xs font-black border whitespace-nowrap text-center ${cardViewNow === "single" && _dojoMiniMode === "none" ? "bg-sky-500 text-white border-sky-600 shadow-2xs" : "bg-white text-stone-600 border-stone-300"}">🃏 翻卡</button>
              <button id="btn-dojo-view-list" class="px-1 py-1.5 rounded-full text-[11px] sm:text-xs font-black border whitespace-nowrap text-center ${cardViewNow === "list" && _dojoMiniMode === "none" ? "bg-sky-500 text-white border-sky-600 shadow-2xs" : "bg-white text-stone-600 border-stone-300"}">📋 清單</button>
              <button id="btn-dojo-mini-match" class="px-1 py-1.5 rounded-full text-[11px] sm:text-xs font-black border whitespace-nowrap text-center ${_dojoMiniMode === "match" ? "bg-pink-500 text-white border-pink-600 shadow-2xs" : "bg-pink-50 text-pink-800 border-pink-300"}">🎧 速配</button>
              ${gNum >= 2 ? `<button id="btn-dojo-mini-spell" class="px-1 py-1.5 rounded-full text-[11px] sm:text-xs font-black border whitespace-nowrap text-center ${_dojoMiniMode === "spell" ? "bg-violet-500 text-white border-violet-600 shadow-2xs" : "bg-violet-50 text-violet-800 border-violet-300"}">🧩 拼字</button>` : ""}
            </div>
            ${_dojoMiniMode === "none" ? `<div class="flex items-center gap-1 flex-wrap">
              <button id="btn-dojo-mask-none" class="px-2 py-0.5 rounded-full text-[10px] font-black border ${_dojoMaskMode === "none" ? "bg-amber-500 text-white border-amber-600" : "bg-white text-stone-600 border-stone-300"}">👀 全部看</button>
              <button id="btn-dojo-mask-zh" class="px-2 py-0.5 rounded-full text-[10px] font-black border ${_dojoMaskMode === "hideZh" ? "bg-amber-500 text-white border-amber-600" : "bg-white text-stone-600 border-stone-300"}">🙈 蓋住中文</button>
              <button id="btn-dojo-mask-en" class="px-2 py-0.5 rounded-full text-[10px] font-black border ${_dojoMaskMode === "hideEn" ? "bg-amber-500 text-white border-amber-600" : "bg-white text-stone-600 border-stone-300"}">🎧 聽音猜字</button>
            </div>` : ""}
          </div>

          ${cardArea}
        </div>`;
    } else if (_dojoStepTab === "theater") {
      // ② 三狗劇場 ＋ 三狗陪教文法抓蟲 ＋ 100% 文法正確句型變魔術
      const comicRows = (les.sampleDialog || []).map((d, di) => {
        const av = getDojoHeroAvatar(d.spk);
        const avBubble = av.img
          ? `<img id="dojo-av-${di}" src="${av.img}" alt="hero" class="w-12 h-12 object-contain shrink-0 rounded-full bg-white p-0.5 border-2 border-pink-200 shadow-xs" />`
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
      const bugsHtml = bugs.length ? `
        <div class="p-3 rounded-2xl bg-amber-50/90 border-2 border-amber-300 space-y-2.5">
          <div class="text-xs font-black text-amber-900">🐶 汪汪文法小教室：幫迷糊的布丁狗抓蟲！（${bugs.length} 題）</div>
          <div class="text-xs font-bold text-stone-700 bg-white/80 px-2.5 py-1.5 rounded-xl border border-amber-200">💡 ${escapeHtmlSafe(les.grammarTip || "")}</div>
          ${bugs.map((bg, bi) => `
            <div class="p-2.5 rounded-xl bg-white border border-amber-200 space-y-2">
              <div class="text-xs font-bold text-rose-600">🍮 布丁狗誤說：<span class="line-through">${escapeHtmlSafe(bg.wrong)}</span></div>
              <div class="text-xs font-bold text-sky-800">${escapeHtmlSafe(bg.coach)}</div>
              <div class="text-xs font-black text-stone-800">👉 ${escapeHtmlSafe(bg.q)}</div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                ${bg.opts.map((opt, oi) => `<button data-bug-idx="${bi}" data-bug-opt="${oi}" class="btn-dojo-bug sanrio-btn py-1.5 px-2 rounded-xl border-2 border-stone-200 bg-stone-50 hover:bg-amber-50 text-xs font-black text-stone-800 text-left">${escapeHtmlSafe(opt)}</button>`).join("")}
              </div>
              <div id="dojo-bug-fb-${bi}" class="hidden text-xs font-bold px-2 py-1 rounded-lg"></div>
            </div>
          `).join("")}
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
              ${ss.items.map((it, vi) => `<button data-swap-idx="${vi}" class="btn-dojo-swap px-2.5 py-1 rounded-full border text-[11px] font-black ${vi === (_dojoSwapIdx % ss.items.length) ? "bg-sky-500 text-white border-sky-600" : "bg-white text-sky-900 border-sky-200"}">${it.icon || "✨"} ${escapeHtmlSafe(it.en)}</button>`).join("")}
            </div>
          </div>`;
      }

      tabContent = `
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-1.5">
            <button id="btn-dojo-theater-play" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 text-white text-xs font-black shadow-xs flex items-center gap-1 whitespace-nowrap">🎬 開演！</button>
            <button id="btn-dojo-toggle-dlg" class="px-2.5 py-1 rounded-full bg-white border border-pink-300 text-[11px] font-black text-pink-700 shrink-0 whitespace-nowrap">${_dojoHideDlgZh ? "👀 顯示中文" : "🙈 遮中文"}</button>
          </div>
          <div id="dojo-theater-rows" class="space-y-2.5">${comicRows}</div>
          ${bugsHtml}
          ${swapStageHtml}
          <button id="btn-dojo-next-to-wu" class="sanrio-btn w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs shadow-xs">看懂文法與對話了！前往 ③ 暖身 3 題 ➜</button>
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
            ${w.opts.map((opt, oi) => `<button data-wu-idx="${wi}" data-opt-idx="${oi}" class="btn-dojo-wu sanrio-btn py-2 px-2.5 rounded-xl border-2 border-stone-200 bg-stone-50 hover:bg-sky-50 text-xs font-black text-stone-800 text-left">${escapeHtmlSafe(opt)}</button>`).join("")}
          </div>
          <div id="dojo-wu-fb-${wi}" class="hidden text-xs font-bold px-2.5 py-1.5 rounded-xl leading-relaxed"></div>
        </div>
      `).join("");

      tabContent = `
        <div class="space-y-2.5">
          <div class="text-xs font-black text-emerald-900">🎯 ${wuCoachName}（答錯不扣血，完成領元氣獎＋實戰 EXP +15%！）</div>
          ${warmupHtml}
          <div id="dojo-wu-complete" class="hidden p-3.5 rounded-2xl bg-gradient-to-r from-amber-100 via-pink-50 to-sky-100 border-2 border-amber-300 text-center space-y-2">
            <div id="dojo-wu-reward-txt" class="text-xs sm:text-sm font-black text-amber-900 leading-relaxed"></div>
            ${!_dojoPortalGrade ? `<button id="btn-dojo-go-battle" class="sanrio-btn w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black text-sm shadow">⚔️ 前往挑戰「${escapeHtmlSafe(activeSt.short)}」（熱身 EXP +15%！）</button>` : `<button id="btn-dojo-portal-back" class="sanrio-btn w-full py-2.5 rounded-xl bg-indigo-500 text-white font-black text-sm shadow">↩️ 基礎練完囉！回${escapeHtmlSafe(mainMeta.label)}</button>`}
          </div>
        </div>`;
    }

    bodyHtml = `
      <div class="space-y-2.5">
        <div class="px-3 py-1 rounded-xl bg-sky-50/80 border border-sky-200 flex items-center justify-between gap-2 text-[11px] font-black">
          <span class="text-sky-900 truncate">📖 第 ${activeSt.stageNum} 關：${escapeHtmlSafe(activeSt.short)}</span>
          <span class="px-2 py-0.2 rounded-full border shrink-0 ${badge.cls}">${badge.icon} ${badge.label}（練過 ${clears} 次）</span>
        </div>
        ${stepBar}
        ${tabContent}
      </div>`;
  }

  const dexModeBar = `
    <div class="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-sky-50 border-2 border-sky-200">
      <button id="btn-dojo-mode-lessons" type="button" class="sanrio-btn py-2 px-2 rounded-xl text-xs font-black transition-all ${!isDex1000Tab ? "bg-sky-500 text-white shadow-xs" : "bg-white text-sky-900 hover:bg-sky-100"}">🏫 課本關卡特訓</button>
      <button id="btn-dojo-mode-dex1000" type="button" class="sanrio-btn py-2 px-2 rounded-xl text-xs font-black transition-all ${isDex1000Tab ? "bg-gradient-to-r from-amber-500 to-pink-500 text-white shadow-xs" : "bg-white text-amber-900 hover:bg-amber-50"}">📘 1000單字圖鑑＋小吃</button>
    </div>`;

  showModal(modalHeaderTitle, `
    <div class="space-y-2.5">
      ${!isDex1000Tab ? `
        <div class="relative rounded-2xl overflow-hidden border-2 border-sky-200 shadow-xs">
          <img src="./assets/english_dojo_banner.webp" alt="星光英文練功房" class="w-full aspect-[21/9] object-cover" />
          <div class="absolute bottom-1.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-white/95 border border-sky-200 text-[11px] font-black text-sky-900 whitespace-nowrap shadow-xs">
            🌱 今日元氣獎剩餘 ${remDaily}/2 次（+15⭐・+1🥚）
          </div>
        </div>` : ""}
      ${dexModeBar}
      ${!isDex1000Tab ? `${portalBar}<div class="grid grid-cols-3 gap-1.5">${unitPills}</div>` : ""}
      ${bodyHtml}
    </div>
  `, false, { closeLabel: "← 挑戰", focusBackdrop: true, onClose: () => { _dojoPortalGrade = ""; openSpecialHubModal(); }, extraBtn: { label: "🏡 回小屋", onClick: () => { _dojoPortalGrade = ""; openShopAndCottageModal(); } } });

  // Portal buttons (never changes main CLOUD_GRADE)
  document.querySelectorAll(".btn-dojo-portal").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    openDojoGradePortal(b.dataset.portalG || "", 1);
  }));

  // Unit switching
  document.querySelectorAll(".dojo-unit-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const u = b.dataset.dojoUnit;
    openEnglishDojoModal(u === "pocket" ? "pocket" : Number(u), false);
  }));

  // Step tabs
  document.querySelectorAll(".btn-dojo-step").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    _dojoStepTab = b.dataset.dojoStep || "cards";
    openEnglishDojoModal(activeSt.stageNum, true);
  }));

  // TTS buttons + unlock "🗣️ 我唸完囉！" + optional avatar bounce
  document.querySelectorAll(".btn-dojo-say").forEach(b => b.addEventListener("click", () => {
    const w = b.dataset.dojoSay || "";
    const r = Number(b.dataset.rate) || 0.9;
    if (typeof speakText === "function") speakText(w, "en-US", r);
    if (typeof markDailyAction === "function") markDailyAction("tts", 1);
    if (b.dataset.unlockSpoke === "1") {
      _dojoHeardThisRender = true;
      const spkBtn = document.getElementById("btn-dojo-spoke-single");
      if (spkBtn && !spkBtn.textContent.includes("已開口")) {
        spkBtn.textContent = "🗣️ 我唸完囉！";
        spkBtn.className = "btn-dojo-spoke sanrio-btn px-3.5 py-1.5 rounded-full border-2 text-xs font-black bg-pink-500 border-pink-600 text-white animate-pulse";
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
  }));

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
          if ((dj.pocket || []).length >= 15) {
            if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
            _dojoDexNotice = "🎒 英語小口袋已經裝滿 15 個重點字囉！先回小屋找布丁狗收服幾個畢業，再裝新單字吧～";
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
    const peekCard = document.getElementById("dojo-card-peek");
    if (peekCard) peekCard.onclick = () => { SFX.click(); _dojoPeeked = !_dojoPeeked; openEnglishDojoModal(activeSt.stageNum, true); };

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
    if (prevBtn) prevBtn.onclick = () => { SFX.click(); _dojoCardIdx = (_dojoCardIdx - 1 + vocabList.length) % vocabList.length; _dojoPeeked = false; _dojoHeardThisRender = false; openEnglishDojoModal(activeSt.stageNum, true); };
    if (nextBtn) nextBtn.onclick = () => { SFX.click(); _dojoCardIdx = (_dojoCardIdx + 1) % vocabList.length; _dojoPeeked = false; _dojoHeardThisRender = false; openEnglishDojoModal(activeSt.stageNum, true); };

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
          fb.textContent = "🍮 布丁狗：「哇～謝謝你幫我改對了！我記起來囉！」";
        }
      } else {
        if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
        b.className = "btn-dojo-bug sanrio-btn py-1.5 px-2 rounded-xl border-2 border-rose-300 bg-rose-50 text-xs font-black text-rose-700 text-left";
        if (fb) {
          fb.className = "text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900";
          fb.textContent = "🐾 帕恰狗：「差一點點！再看一次上面的紅字提示喔～」";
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
        if (enBtn) { enBtn.disabled = true; enBtn.className = "btn-match-en w-full py-2.5 px-2 rounded-xl bg-emerald-100 border-2 border-emerald-400 text-xs font-black text-emerald-800"; enBtn.textContent = `✅ ${selEn}`; }
        selEn = "";
        if (matchedCnt >= totalMatchPairs) {
          if (fb) fb.textContent = "🎉 全配對成功！🐾 帕恰狗給你一個超級擊掌！";
          const nxtBtn = document.getElementById("btn-dojo-match-next");
          if (nxtBtn) nxtBtn.classList.remove("hidden");
        } else if (fb) {
          fb.textContent = "🍮 軟綿綿答對了！繼續配對下一個～";
        }
      } else {
        if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
        if (fb) fb.textContent = "💡 沒關係！再點一次左邊喇叭聽聽看喔～";
      }
    }));
    const nxtMatchBtn = document.getElementById("btn-dojo-match-next");
    if (nxtMatchBtn) nxtMatchBtn.onclick = () => { SFX.click(); _dojoMatchRound++; openEnglishDojoModal(activeSt.stageNum, true); };

    // Spell blocks
    document.querySelectorAll(".btn-spell-pick").forEach(b => b.addEventListener("click", () => {
      const pick = b.dataset.spellPick;
      const ans = b.dataset.spellAns;
      const fb = document.getElementById("dojo-spell-fb");
      const slot = document.getElementById("dojo-spell-slot");
      if (pick === ans) {
        SFX.win();
        if (slot) { slot.textContent = ans; slot.className = "inline-block px-2.5 py-0.5 mx-0.5 rounded-lg bg-emerald-100 border-2 border-emerald-400 text-emerald-800"; }
        if (fb) { fb.className = "text-xs font-black text-emerald-700"; fb.textContent = "🎉 拼對了！🍮 布丁狗送你一個大讚！"; }
        setTimeout(() => { _dojoCardIdx = (_dojoCardIdx + 1) % vocabList.length; openEnglishDojoModal(activeSt.stageNum, true); }, 1100);
      } else {
        if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
        if (fb) { fb.className = "text-xs font-black text-amber-800"; fb.textContent = "💡 差一點點！點「🐢 慢速」再聽聽最前面的聲音喔！"; }
      }
    }));

    // Pocket toggle
    document.querySelectorAll(".btn-dojo-pocket").forEach(b => b.addEventListener("click", (e) => {
      e.stopPropagation();
      SFX.click();
      const en = b.dataset.pocketEn;
      const vObj = vocabList.find(x => x.en === en);
      if (!vObj) return;
      const idx = dj.pocket.findIndex(x => x.en === en);
      if (idx >= 0) dj.pocket.splice(idx, 1);
      else dj.pocket.unshift({ en: vObj.en, zh: vObj.zh, phonics: vObj.phonics, onset: vObj.onset, rime: vObj.rime, icon: vObj.icon });
      saveState();
      openEnglishDojoModal(activeSt.stageNum, true);
    }));

    // Anti-mash Spoken button + Purin 5-word Blind Listening Check!
    document.querySelectorAll(".btn-dojo-spoke").forEach(b => b.addEventListener("click", () => {
      const en = b.dataset.dojoSpoke;
      if (b.id === "btn-dojo-spoke-single" && !_dojoHeardThisRender && !dj.spokenWords.includes(en)) {
        if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
        if (typeof speakText === "function") speakText(en, "en-US", 0.9);
        _dojoHeardThisRender = true;
        b.textContent = "🗣️ 我唸完囉！";
        b.className = "btn-dojo-spoke sanrio-btn px-3.5 py-1.5 rounded-full border-2 text-xs font-black bg-pink-500 border-pink-600 text-white animate-pulse";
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
        ov.className = "fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-3 overscroll-none";
        ov.style.touchAction = "none";
        ov.innerHTML = `
          <div class="w-[94vw] max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-3xl bg-gradient-to-b from-amber-50 via-white to-pink-50 border-4 border-amber-300 shadow-2xl p-5 space-y-3.5 text-center relative" style="touch-action:pan-y;">
            <div class="flex flex-col items-center gap-1.5">
              <div class="w-20 h-20 rounded-full bg-white border-4 border-amber-300 overflow-hidden shadow-md animate-bounce"><img src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></div>
              <div class="text-lg font-black text-amber-900">🍮 布丁狗突擊抽考！</div>
              <div class="text-sm font-bold text-stone-600">剛唸過的字裡，布丁狗現在唸的是哪一個？</div>
            </div>
            <div class="flex items-center justify-center gap-2.5">
              <button id="btn-dojo-pq-say" type="button" class="sanrio-btn px-4 py-2 rounded-full bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-900 text-sm font-black">🔊 再聽一次</button>
              <button id="btn-dojo-pq-slow" type="button" class="sanrio-btn px-4 py-2 rounded-full bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-900 text-sm font-black">🐢 慢速聽</button>
            </div>
            <div class="grid grid-cols-1 gap-2.5 pt-1">
              ${qOpts.map(o => `<button type="button" data-pq-en="${escapeHtmlSafe(o.en)}" class="btn-pq-opt sanrio-btn py-3.5 px-4 rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-300 text-base font-black text-stone-800 shadow-xs">${escapeHtmlSafe(o.zh)}</button>`).join("")}
            </div>
            <div id="dojo-pq-fb" class="text-sm font-black text-amber-900 min-h-[22px]"></div>
            <button id="btn-dojo-pq-done" type="button" class="hidden sanrio-btn w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-base font-black shadow">✨ 繼續練功</button>
          </div>`;
        document.body.appendChild(ov);
        if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
        setTimeout(() => { if (typeof speakText === "function") speakText(target.en, "en-US", 0.88); }, 120);
        const closeOv = () => { if (ov && ov.parentNode) ov.remove(); if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock(); };
        document.getElementById("btn-dojo-pq-done").onclick = closeOv;
        document.getElementById("btn-dojo-pq-say").onclick = () => { if (typeof speakText === "function") speakText(target.en, "en-US", 0.88); };
        document.getElementById("btn-dojo-pq-slow").onclick = () => { if (typeof speakText === "function") speakText(target.en, "en-US", 0.48); };
        let pqSolved = false;
        ov.querySelectorAll(".btn-pq-opt").forEach(qb => qb.onclick = () => {
          if (pqSolved) return;
          const fb = document.getElementById("dojo-pq-fb");
          if (qb.dataset.pqEn === target.en) {
            pqSolved = true;
            SFX.win();
            if (typeof confetti === "function") confetti({ particleCount: 60, spread: 70, origin: { y: 0.55 } });
            qb.className = "btn-pq-opt sanrio-btn py-3.5 px-4 rounded-2xl bg-emerald-100 border-2 border-emerald-500 text-base font-black text-emerald-900 shadow-xs";
            if (fb) fb.textContent = `🎉 真的有聽懂耶！就是「${target.en}（${target.zh}）」！`;
            const doneBtn = document.getElementById("btn-dojo-pq-done");
            if (doneBtn) doneBtn.classList.remove("hidden");
          } else {
            if (typeof SFX.petBoop === "function") SFX.petBoop();
            qb.className = "btn-pq-opt sanrio-btn py-3.5 px-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-base font-black text-rose-400 opacity-75";
            if (fb) fb.textContent = "💡 差一點點！布丁狗再偷偷唸慢一點給你聽喔～";
            setTimeout(() => { if (typeof speakText === "function") speakText(target.en, "en-US", 0.48); }, 260);
          }
        });
      }
    }));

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
      if (rBtn) { rBtn.textContent = "⏹️ 停止連唸"; rBtn.className = "sanrio-btn px-2.5 py-1 rounded-full text-[11px] font-black border bg-rose-500 text-white border-rose-600 animate-pulse"; }
      let idx = 0;
      const playNext = () => {
        if (!window._dojoListRadioRunning || idx >= cards.length || !document.getElementById("dojo-list-row-0")) {
          stopDojoListRadio();
          const rb2 = document.getElementById("btn-dojo-list-radio");
          if (rb2) { rb2.textContent = "📻 全頁連唸"; rb2.className = "sanrio-btn px-2.5 py-1 rounded-full text-[11px] font-black border bg-sky-500 text-white border-sky-600"; }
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
        btnListRadio.textContent = "📻 全頁連唸";
        btnListRadio.className = "sanrio-btn px-2.5 py-1 rounded-full text-[11px] font-black border bg-sky-500 text-white border-sky-600";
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
      if (tp) { tp.textContent = "🎬 開演！"; tp.className = "sanrio-btn px-3 py-1.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 text-white text-xs font-black shadow-xs flex items-center gap-1 whitespace-nowrap"; }
    };
    stopTheaterPlay();
    const btnTheaterPlay = document.getElementById("btn-dojo-theater-play");
    if (btnTheaterPlay) {
      btnTheaterPlay.onclick = () => {
        SFX.click();
        if (window._dojoTheaterPlaying) { stopTheaterPlay(); return; }
        const rows = Array.from(document.querySelectorAll(".dojo-dlg-row"));
        if (!rows.length) return;
        window._dojoTheaterPlaying = true;
        btnTheaterPlay.textContent = "⏹️ 停演";
        btnTheaterPlay.className = "sanrio-btn px-3 py-1.5 rounded-full bg-rose-500 text-white text-xs font-black shadow-xs flex items-center gap-1 whitespace-nowrap animate-pulse";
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
          fb.textContent = `✅ ${cheers[wi % cheers.length]}`;
        }
        if (wuDoneSet.size >= wuTotal) {
          const pKey = `${activeGrade}_${activeSt.id}`;
          dj.progress[pKey] = (dj.progress[pKey] || 0) + 1;
          if (!_dojoPortalGrade) dj.warmupStageId = `${CLOUD_GRADE}_${activeSt.id}`;
          let rTxt = `🌟 暖身完成！本關已累積練功 ${dj.progress[pKey]} 次${!_dojoPortalGrade ? "，下一場挑戰獲得 EXP +15% 熱身加成！" : "！"}`;
          if ((dj.dailyReward.count || 0) < 2) {
            dj.dailyReward.count = (dj.dailyReward.count || 0) + 1;
            state.stars = (state.stars || 0) + 15;
            state.bondExp = (state.bondExp || 0) + 2;
            if (typeof addPetEggProgress === "function") addPetEggProgress(1);
            rTxt = `🎉 練功元氣達成！獲得 +15⭐、孵蛋 +1、友誼 +2${!_dojoPortalGrade ? "，且挑戰本關 EXP +15%！" : "！"}`;
          }
          saveState();
          renderHUD();
          if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.6 } });
          const compBox = document.getElementById("dojo-wu-complete");
          const rEl = document.getElementById("dojo-wu-reward-txt");
          if (rEl) rEl.textContent = rTxt;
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
          fb.textContent = `💡 沒關係不扣血！小提示：${wObj.hint || "再試試看另一個選項喔！"}`;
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
    { id: "study", label: "🎯 自主練功", activeCls: "bg-gradient-to-r from-[#FDECC8] to-[#FCE0E6] text-[#7A3B1E] border-[#E3AE88] shadow-2xs", badge: dueWrongCnt > 0 ? dueWrongCnt : 0 },
    { id: "party", label: "🎮 遊戲派對", activeCls: "bg-gradient-to-r from-[#E4DDF8] to-[#FBDCE9] text-[#532E78] border-[#C2A4DF] shadow-2xs", badge: 0 },
    { id: "ai", label: "📷 AI 拍照館", activeCls: "bg-gradient-to-r from-[#F5DCF7] to-[#DFEAFA] text-[#5B2E7A] border-[#CCA3DE] shadow-2xs", badge: 0 }
  ];

  const tabsHtml = tabMeta.map(t => {
    const isAct = t.id === curTab;
    const badgeHtml = t.badge > 0
      ? `<span class="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-black leading-none ${isAct ? "bg-white text-rose-600" : "bg-rose-500 text-white animate-pulse"}">${t.badge > 99 ? "99+" : t.badge}</span>`
      : "";
    return `<button type="button" data-hub-tab="${t.id}" class="hub-tab-btn sanrio-btn py-2 px-1.5 rounded-2xl border-2 text-xs font-black flex items-center justify-center gap-1 whitespace-nowrap transition-all ${isAct ? t.activeCls : "bg-white border-pink-200 text-stone-700 hover:bg-pink-50"}"><span>${t.label}</span>${badgeHtml}</button>`;
  }).join("");

  let panelHtml = "";
  if (curTab === "study") {
    panelHtml = `
      <div class="space-y-2.5">
        <button id="hub-go-starlight-exam" class="sanrio-btn w-full p-3 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 flex items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center gap-2.5 text-left min-w-0">
            <img src="./assets/images/icons/icon_mode_target.webp" alt="星光自選挑戰" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-amber-950 whitespace-nowrap">星光自選挑戰</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 whitespace-nowrap">自選 1–6 關模擬卷</span>
              </div>
              <div class="text-[11px] font-bold text-stone-600 truncate">自由挑選單元・10/20 題輕鬆練＋小夥伴成長紀錄！</div>
            </div>
          </div>
          <span class="text-xs font-black text-amber-800 shrink-0 whitespace-nowrap">開考 ➜</span>
        </button>

        <button id="hub-go-purify" class="sanrio-btn w-full p-3 rounded-2xl border-2 ${dueWrongCnt > 0 ? "border-rose-400 bg-gradient-to-r from-rose-50 via-pink-50 to-purple-50 hover:from-rose-100 hover:to-purple-100" : "border-purple-300 bg-gradient-to-r from-purple-50 via-white to-pink-50 hover:bg-purple-100"} flex items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center gap-2.5 text-left min-w-0">
            <img src="./assets/images/icons/icon_mode_clock.webp" alt="記憶小鬧鐘" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-purple-900 whitespace-nowrap">記憶小鬧鐘</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${dueWrongCnt > 0 ? "bg-rose-100 border border-rose-300 text-rose-900" : "bg-purple-100 border border-purple-300 text-purple-900"} whitespace-nowrap">${dueWrongCnt > 0 ? `今日到期 ${dueWrongCnt} 題` : (wrongCnt > 0 ? `共 ${wrongCnt} 題待記` : "錯題全清空 ✨")}</span>
              </div>
              <div class="text-[11px] font-bold text-stone-600 truncate">1→3→7 天間隔記憶複習・每日首輪 +20⭐/+25EXP！</div>
            </div>
          </div>
          <span class="text-xs font-black ${dueWrongCnt > 0 ? "text-rose-700" : "text-purple-700"} shrink-0 whitespace-nowrap">暖身 ➜</span>
        </button>

        <button id="hub-go-en-dojo" class="sanrio-btn w-full p-3 rounded-2xl border-2 border-sky-300 bg-gradient-to-r from-sky-50 via-amber-50 to-pink-50 hover:from-sky-100 hover:to-pink-100 flex items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center gap-2.5 text-left min-w-0">
            <img src="./assets/images/icons/icon_mode_school.webp" alt="星光英文練功房" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-sky-900 whitespace-nowrap">星光英文練功房</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-900 whitespace-nowrap">對應 1–6 關教學</span>
                <span id="hub-sp-pocket-pill" class="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 whitespace-nowrap">🎒 口袋 ${pocketCnt}</span>
              </div>
              <div class="text-[11px] font-bold text-stone-600 truncate">拆音字卡＋布丁小劇場＋零扣血暖身，練完再戰 EXP +15%！</div>
            </div>
          </div>
          <span class="text-xs font-black text-sky-700 shrink-0 whitespace-nowrap">練功 ➜</span>
        </button>
      </div>`;
  } else if (curTab === "party") {
    panelHtml = `
      <div class="grid grid-cols-2 gap-2.5">
        <button id="hub-go-tower" class="sanrio-btn p-3 rounded-2xl border-2 border-[#D0D3EE] bg-[#FFFDF9] hover:bg-indigo-50/60 flex flex-col items-center justify-center gap-1 text-center shadow-2xs">
          <img src="./assets/images/icons/icon_mode_tower.webp" alt="星光無限塔" class="w-12 h-12 object-contain drop-shadow-xs" />
          <span class="text-sm font-black text-indigo-900 whitespace-nowrap">星光無限塔</span>
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E4E7FA] text-[#3B3F8A]">最高第 ${bestFloor} 層</span>
        </button>

        <button id="hub-go-coop" class="sanrio-btn p-3 rounded-2xl border-2 border-[#C2E2DA] bg-[#FFFDF9] hover:bg-teal-50/60 flex flex-col items-center justify-center gap-1 text-center shadow-2xs">
          <img src="./assets/images/icons/icon_mode_party.webp" alt="雙人派對＆連線" class="w-12 h-12 object-contain drop-shadow-xs" />
          <span class="text-sm font-black text-teal-900 whitespace-nowrap">雙人派對＆連線</span>
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#D7F0E9] text-[#1D5C50]">同機5玩法＋連線PK</span>
        </button>

        <button id="hub-go-monopoly" class="sanrio-btn p-3 rounded-2xl border-2 border-[#EED2DC] bg-[#FFFDF9] hover:bg-pink-50/60 flex flex-col items-center justify-center gap-1 text-center shadow-2xs">
          <img src="./assets/images/icons/icon_mode_monopoly.webp" alt="三麗鷗大富翁" class="w-12 h-12 object-contain drop-shadow-xs" />
          <span class="text-sm font-black text-pink-900 whitespace-nowrap">三麗鷗大富翁</span>
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FCE2EB] text-[#8A2F50]">完賽 ${state.monopolyClears || 0} 局</span>
        </button>

        <button id="hub-go-tf" class="sanrio-btn p-3 rounded-2xl border-2 border-[#F0CFD4] bg-[#FFFDF9] hover:bg-rose-50/60 flex flex-col items-center justify-center gap-1 text-center shadow-2xs">
          <img src="./assets/images/icons/icon_mode_blitz.webp" alt="是非快打作戰" class="w-12 h-12 object-contain drop-shadow-xs" />
          <span class="text-sm font-black text-rose-900 whitespace-nowrap">是非快打作戰</span>
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D]">最高 ${state.bestTfScore || 0} 題</span>
        </button>

        <button id="hub-go-match" class="sanrio-btn p-3 rounded-2xl border-2 border-[#ECDAB8] bg-[#FFFDF9] hover:bg-amber-50/60 flex flex-col items-center justify-center gap-1 text-center shadow-2xs">
          <img src="./assets/images/icons/icon_mode_memory.webp" alt="知識配對連連看" class="w-12 h-12 object-contain drop-shadow-xs" />
          <span class="text-sm font-black text-amber-900 whitespace-nowrap">知識配對連連看</span>
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FDEFD1] text-[#7A4B0E]">過關 ${state.matchClears || 0} 次</span>
        </button>

        <button id="hub-go-math" class="sanrio-btn p-3 rounded-2xl border-2 border-[#C5DFEE] bg-[#FFFDF9] hover:bg-sky-50/60 flex flex-col items-center justify-center gap-1 text-center shadow-2xs">
          <img src="./assets/images/icons/icon_mode_math.webp" alt="數學心算大鍵盤" class="w-12 h-12 object-contain drop-shadow-xs" />
          <span class="text-sm font-black text-sky-900 whitespace-nowrap">數學心算大鍵盤</span>
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#DCF0FA] text-[#1D5475]">最高 ${state.bestMathScore || 0} 題</span>
        </button>

        <button id="hub-go-spell" class="sanrio-btn col-span-2 p-3 rounded-2xl border-2 border-[#DCCCF0] bg-[#FFFDF9] hover:bg-violet-50/60 flex items-center justify-between gap-2 shadow-2xs">
          <div class="flex items-center gap-2.5 text-left min-w-0">
            <img src="./assets/images/icons/icon_mode_listening.webp" alt="英文聽力＆拼字" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-violet-900 whitespace-nowrap">英文聽力＆拼字</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EDE3FA] text-[#553185] whitespace-nowrap">通關 ${state.spellClears || 0} 次</span>
              </div>
              <div class="text-[11px] font-bold text-stone-600 truncate">聽發音拼出正確英文單字，鍛鍊耳朵與拼字力！</div>
            </div>
          </div>
          <span class="text-xs font-black text-violet-700 shrink-0 whitespace-nowrap">開始 ➜</span>
        </button>
      </div>`;
  } else {
    panelHtml = `
      <div class="space-y-2.5">
        <div class="px-3 py-2 rounded-2xl bg-fuchsia-50/80 border border-fuchsia-200 text-[11px] font-bold text-fuchsia-900">
          ✨ 拍下課本、習作或考卷，AI 幫你秒變專屬 RPG 關卡與單字本！
        </div>
        <button id="hub-go-dungeon" class="sanrio-btn w-full p-3.5 rounded-2xl border-2 border-fuchsia-300 bg-gradient-to-r from-fuchsia-50 via-pink-50 to-amber-50 hover:from-fuchsia-100 hover:to-amber-100 flex items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center gap-2.5 text-left min-w-0">
            <img src="./assets/images/icons/icon_mode_scroll.webp" alt="AI 拍照專屬副本館" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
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
            <img src="./assets/images/icons/icon_mode_book.webp" alt="AI 拍照英文單字道場" class="w-11 h-11 object-contain shrink-0 drop-shadow-xs" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-indigo-900 whitespace-nowrap">AI 拍照英文單字道場</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 border border-indigo-300 text-indigo-900 whitespace-nowrap">已有 ${vocabDeckCnt} 本</span>
              </div>
              <div class="text-[11px] font-bold text-stone-600 truncate">帶讀＋闖關＋5 款英文遊樂場，背單字像玩遊戲！</div>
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
  bind("hub-go-spell", () => { SFX.click(); openSpellingLauncher(); });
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
      <div class="text-4xl">⚡⭕❌</div>
      <div class="text-sm font-black text-rose-800">選擇挑戰科目，60 秒內快速判斷答案對不對！</div>
      <p class="text-xs text-stone-600">已自動過濾雙重否定陷阱題！每 5 連擊觸發 <b>🔥 FEVER 時間 +3 秒</b>，單場最高 +75 ⭐ / +120 EXP！</p>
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
  const filtered = rawAll.filter(q => !isDoubleNegativeQuestion(q.q));
  const pool = shuffle(filtered.length >= 10 ? filtered : rawAll);
  tfState = {
    subj,
    pool,
    idx: 0,
    timeLeft: 60,
    score: 0,
    wrong: 0,
    combo: 0,
    maxCombo: 0,
    locked: false,
    curIsTrue: true,
    curCorrectText: ""
  };

  showModal(`⚡ 是非快打｜${subj}`, `
    <div class="space-y-3">
      <div class="flex items-center justify-between gap-2 bg-rose-50 border-2 border-rose-200 rounded-2xl px-3.5 py-2 text-xs sm:text-sm font-black">
        <span id="tf-timer" class="text-rose-600">⏱️ 60 秒</span>
        <span id="tf-combo" class="text-amber-600">🔥 0 連擊</span>
        <span id="tf-score" class="text-emerald-700">✅ 答對 0 題</span>
      </div>
      <div class="p-4 rounded-2xl bg-white border-2 border-pink-200 shadow-sm space-y-2.5 min-h-[155px] flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <span id="tf-tag" class="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-700">題目</span>
          <button id="tf-speak-btn" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-black">🔊 唸題</button>
        </div>
        <div id="tf-q-text" class="text-sm sm:text-base font-black text-stone-800 leading-relaxed"></div>
        <div id="tf-prop-wrap" class="p-2.5 rounded-xl bg-amber-50 border-2 border-amber-200 text-sm sm:text-base font-black text-amber-900">
          👉 答案：<span id="tf-prop-ans" class="text-pink-600"></span>
        </div>
      </div>
      <div id="tf-fb" class="min-h-[28px] text-center text-xs sm:text-sm font-black"></div>
      <div class="grid grid-cols-2 gap-3">
        <button id="btn-tf-true" class="sanrio-btn py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-lg sm:text-xl shadow-md">⭕ 正確</button>
        <button id="btn-tf-false" class="sanrio-btn py-4 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-lg sm:text-xl shadow-md">❌ 錯誤</button>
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
    tfState.locked = true;
    const ok = (choice === tfState.curIsTrue);
    const fbEl = document.getElementById("tf-fb");
    if (ok) {
      SFX.attack();
      tfState.score += 1;
      tfState.combo += 1;
      if (tfState.combo > tfState.maxCombo) tfState.maxCombo = tfState.combo;
      let feverMsg = "";
      if (tfState.combo > 0 && tfState.combo % 5 === 0) {
        tfState.timeLeft += 3;
        SFX.win();
        const tEl = document.getElementById("tf-timer");
        if (tEl) tEl.textContent = `⏱️ ${tfState.timeLeft} 秒`;
        feverMsg = " 🔥 FEVER 時間 +3 秒！";
      }
      if (fbEl) { fbEl.className = "min-h-[28px] text-center text-xs sm:text-sm font-black text-emerald-600"; fbEl.textContent = `🎉 答對了！（🔥 ${tfState.combo} 連擊）${feverMsg}`; }
    } else {
      SFX.hit();
      tfState.wrong += 1;
      tfState.combo = 0;
      if (fbEl) { fbEl.className = "min-h-[28px] text-center text-xs sm:text-sm font-black text-rose-600"; fbEl.textContent = `❌ 哎呀！正確答案是「${tfState.curCorrectText}」`; }
    }
    const cEl = document.getElementById("tf-combo");
    const sEl = document.getElementById("tf-score");
    if (cEl) cEl.textContent = `🔥 ${tfState.combo} 連擊`;
    if (sEl) sEl.textContent = `✅ 答對 ${tfState.score} 題`;
    setTimeout(() => {
      if (tfState && tfState.timeLeft > 0) renderNextTf();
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
    if (antiSpam) {
      rawStars = Math.max(2, Math.round(rawStars * 0.5));
      eggProg = Math.floor(eggProg * 0.5);
    }
    const revStars = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(rawStars) : rawStars;
    const starsWon = (typeof applySpecialQuotaStars === "function") ? applySpecialQuotaStars(revStars) : revStars;
    const expWon = Math.min(120, st.score * 4);
    state.stars += starsWon;
    state.totalCorrect = (state.totalCorrect || 0) + st.score;
    if (typeof addPetEggProgress === "function" && eggProg > 0) addPetEggProgress(eggProg);
    state.bondExp = (state.bondExp || 0) + 3;
    if (st.score > (state.bestTfScore || 0)) state.bestTfScore = st.score;
    grantExp(expWon);
    saveState();
    renderHUD();
    const accPct = Math.round(acc * 100);
    showModal("🏆 是非快打結算", `
      <div class="text-center space-y-3 py-2">
        <div class="text-5xl">⚡🎉</div>
        <div class="text-lg font-black text-rose-700">60 秒挑戰完成！（${st.subj}｜正確率 ${accPct}%）</div>
        ${antiSpam ? `<div class="p-2 rounded-xl bg-amber-50 border border-amber-300 text-xs font-black text-amber-800">💡 正確率未達 60%，星星與孵蛋獎勵減半，看清楚題目再按喔！</div>` : ""}
        <div class="grid grid-cols-3 gap-2 text-xs font-black">
          <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-stone-500">答對</div><div class="text-lg text-emerald-700">${st.score} 題</div></div>
          <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-stone-500">最高連擊</div><div class="text-lg text-amber-700">${st.maxCombo}</div></div>
          <div class="p-2.5 rounded-2xl bg-pink-50 border border-pink-200"><div class="text-stone-500">獲得獎勵</div><div class="text-xs sm:text-sm leading-tight text-pink-700"><div>+${starsWon} ⭐</div><div class="text-[11px] text-amber-700">+${expWon} EXP${eggProg > 0 ? `｜🥚+${eggProg}` : ""}</div></div></div>
        </div>
        <div class="flex justify-center gap-2 pt-2">
          <button id="btn-tf-again" class="sanrio-btn px-5 py-2.5 rounded-2xl bg-rose-500 text-white font-black text-sm">🔄 再打一場</button>
          <button id="btn-tf-hub" class="sanrio-btn px-4 py-2.5 rounded-2xl bg-stone-200 text-stone-700 font-black text-sm">返回挑戰中心</button>
        </div>
      </div>
    `, false, { lockClose: true });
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
        <div class="text-stone-700 font-bold">1️⃣ 60 秒內用數字大鍵盤算出答案（每 5 連擊 FEVER 時間 +3 秒！）</div>
        <div class="text-stone-700 font-bold">2️⃣ 開啟「⚡ 自動秒過」打對數字瞬間過關；答錯會教速算小撇步！</div>
        <div class="text-stone-700 font-bold">3️⃣ 每題 +4⭐（上限 90⭐）＋ 孵蛋進度＋ 3 星光友誼！</div>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-1.5">
        ${focusList.map(([k, lbl]) => `<button data-m-focus="${k}" class="m-focus-btn px-2.5 py-1 rounded-full border text-xs font-black ${focus === k ? 'bg-sky-500 text-white border-sky-600' : 'bg-white text-sky-800 border-sky-200'}">${lbl}</button>`).join("")}
        <button id="btn-m-autopass" class="px-2.5 py-1 rounded-full border text-xs font-black ${autoPass ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-stone-100 text-stone-600 border-stone-300'}">${autoPass ? '⚡ 自動秒過 ON' : '⚡ 手動按送出'}</button>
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
        <span id="math-combo" class="text-amber-600">🔥 0 連擊</span>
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
        <button id="math-key-ok" class="sanrio-btn py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-base shadow">✅ 送出</button>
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
        fever = " 🔥 FEVER +3秒！";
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
    if (cEl) cEl.textContent = `🔥 ${mathState.combo} 連擊`;
    setTimeout(() => { if (mathState) nextProblem(); }, val === mathState.cur.ans ? 300 : 1250);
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
    if (antiSpam) { rawMathStars = Math.max(2, Math.round(rawMathStars * 0.5)); mathEgg = Math.floor(mathEgg * 0.5); }
    const revMathStars = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(rawMathStars) : rawMathStars;
    const starsWon = (typeof applySpecialQuotaStars === "function") ? applySpecialQuotaStars(revMathStars) : revMathStars;
    const expWon = Math.min(140, st.score * 6);
    state.stars += starsWon;
    state.bondExp = (state.bondExp || 0) + 3;
    state.totalCorrect = (state.totalCorrect || 0) + st.score;
    if (typeof addPetEggProgress === "function" && mathEgg > 0) addPetEggProgress(mathEgg);
    grantExp(expWon);
    if (st.score > (state.bestMathScore || 0)) state.bestMathScore = st.score;
    saveState();
    renderHUD();
    SFX.win();
    showModal("🏆 心算大鍵盤結算", `
      <div class="text-center space-y-3 py-2">
        <div class="text-5xl">🧮🎉</div>
        <div class="text-lg font-black text-sky-800">60 秒心算完成！（${st.lvLabel}｜正確率 ${Math.round(acc*100)}%）</div>
        ${antiSpam ? `<div class="p-2 rounded-xl bg-amber-50 border border-amber-300 text-xs font-black text-amber-800">💡 正確率未達 50%，星星減半，看準題目再算喔！</div>` : ""}
        <div class="grid grid-cols-3 gap-2 text-xs font-black">
          <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-stone-500">答對</div><div class="text-lg text-emerald-700">${st.score} 題</div></div>
          <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-stone-500">最高連擊</div><div class="text-lg text-amber-700">${st.maxCombo}</div></div>
          <div class="p-2.5 rounded-2xl bg-pink-50 border border-pink-200"><div class="text-stone-500">獲得獎勵</div><div class="text-xs sm:text-sm leading-tight text-pink-700"><div>+${starsWon} ⭐</div><div class="text-[11px] text-amber-700">+${expWon} EXP${mathEgg > 0 ? `｜🥚+${mathEgg}` : ""}</div></div></div>
        </div>
        <div class="flex justify-center gap-2 pt-2">
          <button id="btn-math-again" class="sanrio-btn px-5 py-2.5 rounded-2xl bg-sky-500 text-white font-black text-sm">🔄 再算一場</button>
          <button id="btn-math-hub" class="sanrio-btn px-4 py-2.5 rounded-2xl bg-stone-200 text-stone-700 font-black text-sm">返回挑戰中心</button>
        </div>
      </div>
    `, false, { lockClose: true });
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
      if (mathState.timeLeft <= 10) tEl.className = "px-2 py-0.5 rounded-full bg-rose-500 text-white text-base animate-pulse";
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
  if (p === "slow") return 0.48;
  if (p === "fast") return 0.62;
  return 0.52;
}
function getEnNormRate() {
  return 0.88;
}
function speakSlow(text) {
  if (soundMuted) return;
  try {
    const s = String(text || "").trim();
    if (!s) return;
    const _fallbackSlowTts = () => {
      if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;
      const ttsSafe = s
        .replace(/\b([A-Za-z])\.([A-Za-z])\./g, "$1 $2")
        .replace(/\b([A-Za-z])\.([A-Za-z])\b/g, "$1 $2")
        .replace(/\s+/g, " ")
        .trim();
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
          <button data-sp-th="${k}" class="sp-th-pill sanrio-btn py-1.5 px-1 rounded-xl border-2 text-[11px] font-black whitespace-nowrap ${selTheme === k ? 'bg-violet-500 text-white border-violet-600 shadow-sm' : 'bg-white text-violet-800 border-violet-200 hover:bg-violet-50'}">${lbl}</button>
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
  `, false, { backTo: "special" });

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
            <button id="fc-play" class="sanrio-btn px-4 py-2 rounded-full bg-sky-500 text-white text-xs sm:text-sm font-black shadow">🔊 正常念</button>
            <button id="fc-slow" class="sanrio-btn px-4 py-2 rounded-full bg-teal-500 text-white text-xs sm:text-sm font-black shadow">🐢 慢速跟讀</button>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button id="fc-prev" ${idx === 0 ? "disabled" : ""} class="sanrio-btn py-2.5 rounded-2xl border-2 font-black text-sm ${idx === 0 ? 'bg-stone-100 border-stone-200 text-stone-400' : 'bg-white border-amber-300 text-amber-900'}">◀ 上一字</button>
          <button id="fc-next" class="sanrio-btn py-2.5 rounded-2xl bg-violet-500 hover:bg-violet-600 text-white font-black text-sm shadow">${isLast ? "🎉 完成預習！" : "下一字 ▶"}</button>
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
          <div class="text-5xl">🃏✨</div>
          <div class="text-base font-black text-violet-900">${bonusMsg}</div>
          <div class="space-y-2">
            <button id="fc-go-spell" class="sanrio-btn w-full py-2.5 rounded-2xl bg-violet-500 text-white font-black text-sm shadow">🔤 馬上玩拼字（+5⭐/題）</button>
            <button id="fc-go-listen" class="sanrio-btn w-full py-2.5 rounded-2xl bg-sky-500 text-white font-black text-sm shadow">👂 馬上練聽力（+4⭐/題）</button>
            <button id="fc-back-sp" class="sanrio-btn w-full py-2 rounded-2xl bg-stone-100 border border-stone-300 text-stone-700 font-black text-xs">返回英文選單</button>
          </div>
        </div>
      `, false, { backToSpecial: true });
      document.getElementById("fc-go-spell").addEventListener("click", () => { SFX.click(); startSpellingGame("spell", theme); });
      document.getElementById("fc-go-listen").addEventListener("click", () => { SFX.click(); startSpellingGame("listen", theme); });
      document.getElementById("fc-back-sp").addEventListener("click", () => { SFX.click(); openSpellingLauncher(); });
    });
    setTimeout(() => speakText(item.w.toLowerCase()), 180);
  };
  renderCard();
}

function startSpellingGame(mode, theme) {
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
            ? `<div class="flex flex-col items-center gap-1"><img src="${HEROES.cinnamon.img}" class="w-16 h-16 object-contain sprite-cutout" alt="大耳狗加油" />${cinnSpellBonus > 0 ? `<span class="px-2.5 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-800 text-[11px] font-black">☁️ 大耳狗隊長全對加碼 +${cinnSpellBonus} ⭐！</span>` : `<span class="text-[11px] font-black text-sky-700">☁️ 大耳狗：「英文唸得越來越棒囉！」</span>`}</div>`
            : `<div class="text-5xl">🎧🌟</div>`
          }
          <div class="text-lg font-black text-violet-800">${perfect ? "零失誤完美通關！" : "完成 8 題英文訓練！"}</div>
          <div class="grid grid-cols-3 gap-2 text-xs font-black">
            <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-stone-500">答對</div><div class="text-lg text-emerald-700">${sp.correct}/${sp.list.length}</div></div>
            <div class="p-2.5 rounded-2xl bg-rose-50 border border-rose-200"><div class="text-stone-500">失誤次數</div><div class="text-lg text-rose-700">${sp.mistakes} 次</div></div>
            <div class="p-2.5 rounded-2xl bg-pink-50 border border-pink-200"><div class="text-stone-500">獲得獎勵</div><div class="text-xs sm:text-sm leading-tight text-pink-700"><div>+${starsWon} ⭐</div><div class="text-[11px] text-amber-700">+${expWon} EXP${spellEgg > 0 ? `｜🥚+${spellEgg}` : ""}</div></div></div>
          </div>
          ${wrongReviewHtml}
          <div class="flex justify-center gap-2 pt-1">
            <button id="btn-sp-again" class="sanrio-btn px-5 py-2.5 rounded-2xl bg-violet-500 text-white font-black text-sm">🔄 再玩一局</button>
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
              <button id="sp-play-btn" class="sanrio-btn px-5 py-2.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-black text-sm shadow">🔊 正常念</button>
              <button id="sp-slow-btn" class="sanrio-btn px-5 py-2.5 rounded-full bg-teal-500 hover:bg-teal-600 text-white font-black text-sm shadow">🐢 慢速念</button>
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
          setTimeout(() => { sp.idx += 1; renderRound(); }, ok ? 1050 : 1600);
        });
      });
      setTimeout(() => speakText(item.w.toLowerCase()), 180);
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
                <button id="sp-play-btn" class="sanrio-btn px-4 py-1.5 rounded-full bg-sky-500 text-white text-xs font-black">🔊 正常念</button>
                <button id="sp-slow-btn" class="sanrio-btn px-4 py-1.5 rounded-full bg-teal-500 text-white text-xs font-black">🐢 慢速念</button>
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
              setTimeout(() => { sp.idx += 1; renderRound(); }, 1250);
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
      setTimeout(() => speakText(item.w.toLowerCase()), 180);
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
  const tilesHtml = MONOPOLY_TILES.map(t => {
    const isHere = monoState.pos === t.idx;
    const isStamped = !!monoState.stamped[t.idx];
    return `
      <div style="grid-row:${t.r}; grid-column:${t.c};"
           class="relative rounded-2xl ${isHere ? "ring-[3px] ring-pink-400/90 bg-white/40 scale-[1.04] z-10 shadow-md" : "bg-transparent"} flex flex-col items-center justify-center ${t.r === 5 ? "pt-0.5 pb-1.5" : "p-0.5"} text-center transition-all select-none">
        ${isStamped ? `<span class="absolute top-0.5 right-0.5 text-[11px] leading-none drop-shadow">⭐</span>` : ""}
        ${isHere
          ? `<img src="${heroImg}" alt="hero" class="w-8 h-8 sm:w-10 sm:h-10 object-contain drop-shadow animate-bounce" />
             <span class="text-[9px] sm:text-[10px] font-black leading-none -mt-0.5 bg-white/90 text-pink-700 px-1.5 py-0.5 rounded-full shadow-sm whitespace-nowrap">${t.label}</span>`
          : `${t.img ? `<img src="${t.img}" alt="${t.label}" class="w-6 h-6 sm:w-7 sm:h-7 object-contain drop-shadow-xs" />` : `<span class="text-lg sm:text-xl leading-none drop-shadow-sm">${t.icon}</span>`}
             <span class="text-[9.5px] sm:text-[10.5px] font-black text-stone-800 leading-tight mt-0.5 whitespace-nowrap px-1 rounded-full bg-white/75">${t.label}</span>`
        }
      </div>
    `;
  }).join("");

  showModal("🎲 三麗鷗知識大富翁", `
    <div class="space-y-2.5">
      <div class="flex items-center justify-between gap-2 bg-pink-50 border-2 border-pink-200 rounded-2xl px-3 py-1.5 text-xs font-black">
        <span class="text-pink-800 whitespace-nowrap">🎲 剩餘 ${monoState.rollsLeft} 次</span>
        <span class="text-amber-700 whitespace-nowrap">⭐ 本局 +${monoState.earnedStars}</span>
        <span class="text-emerald-700 whitespace-nowrap">🏅 蓋章 ${Object.keys(monoState.stamped).length} 格</span>
      </div>

      <div class="relative mx-auto w-full max-w-[390px] aspect-square rounded-3xl overflow-hidden border-2 border-pink-300 shadow-md bg-[#fffaf2]"
           style="padding:3%; background-image:url('${ASSETS.monopolyBoard}'); background-size:100% 100%; background-position:center;">
        <div class="grid grid-cols-5 grid-rows-5 w-full h-full" style="gap:2.2%;">
          ${tilesHtml}
          <div style="grid-row:2 / 5; grid-column:2 / 5;" class="pointer-events-none flex items-start justify-center pt-1">
            ${monoState.busy ? `<div class="px-3 py-1 rounded-full bg-white/90 border-2 border-pink-300 text-pink-700 font-black text-sm shadow-md animate-bounce">🎲 骰出 ${monoState.lastDice} 點！</div>` : ""}
          </div>
        </div>
      </div>

      ${activeQuizHtml ? activeQuizHtml : `
        <div class="p-2.5 rounded-2xl bg-amber-50/90 border border-amber-200 text-xs font-bold text-stone-700 text-center">${monoState.log}</div>
        <div class="flex items-center justify-center gap-2">
          ${monoState.rollsLeft > 0
            ? `<button id="btn-mono-roll" ${monoState.busy ? "disabled" : ""} class="sanrio-btn flex-1 max-w-[240px] py-3 rounded-2xl bg-gradient-to-r from-pink-100 to-rose-100 hover:from-pink-200 hover:to-rose-200 border-2 border-pink-300 text-pink-900 font-black text-base shadow-sm ${monoState.busy ? "opacity-60" : ""}">🎲 擲骰前進！</button>`
            : `<button id="btn-mono-finish" class="sanrio-btn flex-1 max-w-[240px] py-3 rounded-2xl bg-gradient-to-r from-amber-100 to-orange-100 hover:from-amber-200 hover:to-orange-200 border-2 border-amber-300 text-amber-950 font-black text-base shadow-sm">🏆 領取完賽獎勵！</button>`
          }
          <button id="btn-mono-hub" class="sanrio-btn px-3.5 py-3 rounded-2xl bg-stone-100 border border-stone-300 text-stone-700 font-black text-xs">返回</button>
        </div>
      `}
    </div>
  `, false, { backTo: "monopoly", gameMode: true });

  const rollBtn = document.getElementById("btn-mono-roll");
  if (rollBtn) rollBtn.addEventListener("click", handleMonopolyRoll);
  const finBtn = document.getElementById("btn-mono-finish");
  if (finBtn) finBtn.addEventListener("click", finishMonopolyGame);
  const hubBtn = document.getElementById("btn-mono-hub");
  if (hubBtn) hubBtn.addEventListener("click", () => { SFX.click(); stopMonopolyTimers(); openSpecialHubModal(); });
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
      ? "🍮 在布丁下午茶站休息！獲得 +10 ⭐（🍮 布丁狗加碼 +5 ⭐）、+15 EXP！"
      : "🍮 在布丁下午茶站休息！獲得 +10 ⭐、+15 EXP 與 +2 星光友誼！";
    SFX.attack();
    renderMonopolyBoard();
    return;
  }
  if (tile.type === "lucky" || tile.type === "chance") {
    const events = [
      { msg: "🎁 布丁狗請吃焦糖布丁！直接獲得 +15 ⭐！", stars: 15, extraRoll: 0 },
      { msg: "🐾 帕恰狗在草地上撿到流星！獲得 +12 ⭐ 與 +20 EXP！", stars: 12, exp: 20, extraRoll: 0 },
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
        monoState.log = `✅ ${tile.label}答對蓋章！獲得 +${rewardStar + extraStar} ⭐ / +${rewardExp} EXP${extraNote}！`;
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

  showModal("🏆 大富翁冒險完賽！", `
    <div class="text-center space-y-3 py-2">
      <div class="text-5xl">🎲🎉</div>
      <div class="text-lg font-black text-pink-700">完成一趟三麗鷗 16 格星光之旅！</div>
      <div class="grid grid-cols-3 gap-2 text-xs font-black">
        <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-stone-500">答對題數</div><div class="text-lg text-emerald-700">${st.correctCount} 題</div></div>
        <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-stone-500">收集印章</div><div class="text-lg text-amber-700">${Object.keys(st.stamped).length} 格</div></div>
        <div class="p-2.5 rounded-2xl bg-pink-50 border border-pink-200"><div class="text-stone-500">總獲得</div><div class="text-xs sm:text-sm leading-tight text-pink-700"><div>+${totalStars} ⭐</div><div class="text-[11px] text-amber-700">+${totalExp} EXP</div></div></div>
      </div>
      <p class="text-[11px] text-stone-500">（含完賽加碼 +20 ⭐ 與 +30 EXP）</p>
      <div class="flex justify-center gap-2 pt-2">
        <button id="btn-mono-again" class="sanrio-btn px-5 py-2.5 rounded-2xl bg-pink-500 text-white font-black text-sm">🎲 再玩一局</button>
        <button id="btn-mono-back" class="sanrio-btn px-4 py-2.5 rounded-2xl bg-stone-200 text-stone-700 font-black text-sm">返回挑戰中心</button>
      </div>
    </div>
  `, false, { lockClose: true });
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
  const badMatchStemRe = /哪一句話|文法.*正確|完全正確|下列何者|何者正確|何者錯誤|何者不是|選出正確/;
  const modMap = window.SANRIO_SUBJECT_BANKS && window.SANRIO_SUBJECT_BANKS[CLOUD_GRADE];
  if (modMap) {
    const curPairs = [];
    const wantSubs = isAll ? ["國語", "社會", "自然"] : [subj];
    wantSubs.forEach(sb => {
      if (modMap[sb] && Array.isArray(modMap[sb].matchPairs)) {
        curPairs.push(...modMap[sb].matchPairs.filter(p => p && !badMatchStemRe.test(String(p.left || ""))));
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
  for (const maxQLen of [28, 55]) {
    for (const q of rawPool) {
      if (pairs.length >= 5) break;
      if (badMatchStemRe.test(String(q.q || ""))) continue;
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
    { key: "英文", icon: "🪄", label: "英文單字配對（附發音）" },
    { key: "國語", icon: "🌸", label: "國語詞義配對" },
    { key: "自然", icon: "🌿", label: "自然原理配對" },
    { key: "社會", icon: "⛵", label: "社會知識配對" },
    { key: "全科", icon: "🌈", label: "全科綜合配對" }
  ];
  showModal("🃏 知識配對連連看", `
    <div class="space-y-3 text-center">
      <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-left text-xs space-y-1">
        <div class="flex items-center justify-between">
          <span class="font-black text-amber-900">📖 3 步驟馬上上手</span>
          <button id="btn-match-rule-speak" class="sanrio-btn px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[11px] font-black">🔊 唸規則</button>
        </div>
        <div class="text-stone-700 font-bold">1️⃣ 先點左邊卡片，再點右邊正確配對，5 組全消除過關！</div>
        <div class="text-stone-700 font-bold">2️⃣ 英文卡片點選時會自動唸發音，也能隨時點「🔤 大字」放大！</div>
        <div class="text-stone-700 font-bold">3️⃣ 過關 +25⭐（零失誤 +10⭐）＋ 40 EXP ＋ 3 孵蛋！</div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
        ${modes.map(m => `<button data-match-subj="${m.key}" class="match-start-btn sanrio-btn py-2.5 px-3 rounded-2xl border-2 border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 font-black text-sm">${m.icon} ${m.label}</button>`).join("")}
      </div>
    </div>
  `, false, { backToSpecial: true });
  document.getElementById("btn-match-rule-speak").addEventListener("click", () => speakText("點選左邊題目再點右邊正確答案，把五組卡片全部消除就過關囉！零失誤還會多送十顆星星！"));
  document.querySelectorAll(".match-start-btn").forEach(btn => {
    btn.addEventListener("click", () => { SFX.click(); startMatchGame(btn.dataset.matchSubj); });
  });
}

function startMatchGame(subj) {
  const { pairs, rightOrder } = buildCleanMatchPairs(subj);
  let selLeft = null, selRight = null, mistakes = 0, streak = 0;
  const matched = new Set();
  const tStart = Date.now();

  const renderBoard = (msg = "👆 先點左邊題目，再點右邊正確答案進行配對！") => {
    const fc = getCoopFontClasses();
    showModal(`🃏 知識配對｜${subj}（${matched.size}/${pairs.length}）`, `
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2 text-xs font-black bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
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
              const isEn = /^[A-Za-z][A-Za-z\s'?!.-]{1,28}$/.test(p.left.replace(/^💬\s*/, ""));
              return `<button data-m-left="${p.id}" ${done ? "disabled" : ""} class="m-left-btn w-full min-h-[60px] p-2.5 rounded-xl border-2 text-left ${fc.opt} font-black leading-snug transition-all ${done ? "bg-emerald-100 border-emerald-300 text-emerald-700 opacity-55 line-through" : (active ? "bg-pink-100 border-pink-500 ring-2 ring-pink-300 text-pink-900 scale-[1.02]" : "bg-white border-pink-200 hover:bg-pink-50 text-stone-800")}">${done ? "✅ " : (isEn ? "🔊 " : "")}${escapeHtmlSafe(p.left)}</button>`;
            }).join("")}
          </div>
          <div class="space-y-2">
            <div class="text-center text-xs font-black text-sky-600">✨ 答案區</div>
            ${rightOrder.map(p => {
              const done = matched.has(p.id);
              const active = selRight === p.id;
              return `<button data-m-right="${p.id}" ${done ? "disabled" : ""} class="m-right-btn w-full min-h-[60px] p-2.5 rounded-xl border-2 text-center ${fc.opt} font-black leading-snug transition-all ${done ? "bg-emerald-100 border-emerald-300 text-emerald-700 opacity-55" : (active ? "bg-sky-100 border-sky-500 ring-2 ring-sky-300 text-sky-900 scale-[1.02]" : "bg-amber-50/70 border-amber-200 hover:bg-amber-100 text-amber-950")}">${done ? "✅ " : ""}${escapeHtmlSafe(p.right)}</button>`;
            }).join("")}
          </div>
        </div>
      </div>
    `, false, { backTo: "match_solo", gameMode: true });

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
              <div class="text-5xl">🃏🎉</div>
              <div class="text-lg font-black text-amber-800">太神啦！全部 ${pairs.length} 組配對成功！</div>
              <p class="text-xs sm:text-sm font-bold text-stone-600">花費時間 ${sec} 秒｜失誤 ${mistakes} 次${perfectBonus ? "（🌟 完美零失誤 +10⭐！）" : ""}</p>
              <div class="inline-block px-4 py-2 rounded-2xl bg-amber-100 border-2 border-amber-300 text-sm font-black text-amber-900">獲得 +${starsWon} ⭐ ｜ +40 EXP ｜ 🥚+3 ｜ +3 星光友誼</div>
              <div class="flex justify-center gap-2 pt-2">
                <button id="btn-match-again" class="sanrio-btn px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-sm">🔄 再玩一局（換新題）</button>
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
        setTimeout(() => renderBoard("💭 再仔細看看，點選正確的配對！"), 380);
      }
    };

    document.querySelectorAll(".m-left-btn").forEach(b => b.addEventListener("click", () => {
      SFX.click();
      selLeft = Number(b.dataset.mLeft);
      const p = pairs.find(x => x.id === selLeft);
      if (p && /^[A-Za-z][A-Za-z\s'?!.-]{1,28}$/.test(p.left.replace(/^💬\s*/, ""))) speakText(p.left.replace(/^💬\s*/, ""));
      if (selRight !== null) checkPair(); else renderBoard("✨ 已選題目！請點右邊對應的答案");
    }));
    document.querySelectorAll(".m-right-btn").forEach(b => b.addEventListener("click", () => {
      SFX.click();
      selRight = Number(b.dataset.mRight);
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
    ["parent", "👨‍👩‍👧 家長專區"]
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
      portal: { id: "cottage", label: "🏠 回冒險小屋看看小夥伴", cls: "bg-pink-500 hover:bg-pink-600 text-white" },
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
            <p class="text-stone-700">答對題目就會累積孵蛋進度！小汪加經驗、倉鼠加星星、龍貓幫打怪、小貓掉寶、小鴨加友誼、獨角獸加攻擊，<strong>Lv.3</strong> 還會出來 3 連擊追擊喔！</p>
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
      portal: { id: "map", label: "🗺️ 回地圖挑一關出發", cls: "bg-gradient-to-r from-pink-500 to-amber-500 text-white" },
      html: `
        <div class="space-y-2.5 text-xs sm:text-sm leading-relaxed">
          <div class="p-3 rounded-2xl bg-rose-50/90 border-2 border-rose-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-rose-800 text-sm">🔥 先打 2x 雙倍關＆自信宣言</strong>
              ${microBtn("map", "看地圖", "bg-white border-rose-300 text-rose-700")}
            </div>
            <p class="text-stone-700">每天轉動 <strong>🎰 幸運拉霸機</strong> 抽 3 道 <strong>2 倍星星＆經驗關</strong>！戰鬥中可喊 1 次 <strong>🔥 我超確定</strong>，壓在黃金幸運題答對觸發 <strong>👑 黃金大預言</strong>！</p>
          </div>
          <div class="p-3 rounded-2xl bg-purple-50/90 border-2 border-purple-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-purple-900 text-sm">💎 一鍵配裝＆0 星免費特訓</strong>
              ${microBtn("dex", "開圖鑑", "bg-white border-purple-300 text-purple-800")}
            </div>
            <p class="text-stone-700">百寶圖鑑可點 <strong>⚔️ 推關火力裝 / ⭐ 尋寶孵蛋裝</strong> 一鍵配好！星星樂園的 <strong>🎓 特訓室</strong> 認真重溫題目就能 <strong>0⭐ 免費升級</strong>。</p>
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
      portal: { id: "dojo", label: "🏫 前往星光英文練功房", cls: "bg-sky-500 hover:bg-sky-600 text-white" },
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
              <strong class="text-sky-900 text-sm">🏫 英文練功房・熱身 EXP +15%</strong>
              ${microBtn("dojo", "去練功", "bg-white border-sky-300 text-sky-800")}
            </div>
            <p class="text-stone-700">先聽拆音字卡、看三狗小劇場，再做 <strong>零扣血 3 題暖身</strong>，每天前 2 次送 <strong>+15⭐、+1🥚</strong>，去打對應主線關卡享 <strong>EXP +15%</strong>！</p>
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
      buddy: { name: "🐾 帕恰狗", img: ASSETS.avatarPochacco, line: "換換口味玩大富翁、爬無限塔，或找爸媽同學一起 PK！" },
      portal: { id: "special", label: "⚔️ 打開特別挑戰中心", cls: "bg-purple-500 hover:bg-purple-600 text-white" },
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
            <p class="text-stone-700">特別挑戰內建 <strong>16 格大富翁、心算大鍵盤、是非快打、連連看與錯題淨化道場</strong>；小遊戲統一由左上角返回，不怕手滑誤觸。</p>
          </div>
          <div class="p-3 rounded-2xl bg-teal-50/90 border-2 border-teal-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-teal-900 text-sm">🎮 同機面對面 5 玩法＆連線 PK</strong>
              ${microBtn("coop", "開派對", "bg-white border-teal-300 text-teal-800")}
            </div>
            <p class="text-stone-700">一支手機平放就能面對面玩 <strong>拔河、奪地、傳炸彈、打魔王、搶答</strong>；兩支手機輸入 <strong>4 碼房號</strong> 就能大字聊天連線對戰！</p>
          </div>
        </div>`
    },
    tips: {
      buddy: { name: "🍮 布丁狗", img: ASSETS.avatarPurin, line: "把這幾個小秘訣記起來，星星越存越快喔！" },
      portal: { id: "daily", label: "📅 去領今日任務獎勵", cls: "bg-rose-500 hover:bg-rose-600 text-white" },
      html: `
        <div class="space-y-2.5 text-xs sm:text-sm leading-relaxed">
          <div class="p-3 rounded-2xl bg-emerald-50/90 border-2 border-emerald-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-emerald-900 text-sm">🎁 兩大免費解鎖省星必看</strong>
              ${microBtn("dex", "看進度", "bg-white border-emerald-300 text-emerald-800")}
            </div>
            <p class="text-stone-700">百寶圖鑑收滿 <strong>25 顆寶物</strong> 免費開第 2 格裝備槽；擴建 <strong>2 號甜點吧</strong> 免費送第 3 個小跟班位子！</p>
          </div>
          <div class="p-3 rounded-2xl bg-amber-50/90 border-2 border-amber-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-amber-900 text-sm">🎰 知識 7 折抽＋滿袋換 50⭐</strong>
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
      portal: { id: "parentCenter", label: "🛡️ 開啟家長管理中心（週報・護眼・備份）", cls: "bg-indigo-500 hover:bg-indigo-600 text-white" },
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
  const tabBtns = tabs.map(([k, lbl]) => `
    <button data-guide-tab="${k}" class="guide-tab-btn px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border-2 whitespace-nowrap text-center ${guideTab === k ? "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0] shadow-2xs" : "bg-[#FFFDF9] text-stone-700 border-[#D5E6F0] hover:bg-sky-50/70"}">${lbl}</button>
  `).join("");

  showModal("📘 冒險小百科", `
    <div class="space-y-3">
      <div class="grid grid-cols-3 gap-1.5">${tabBtns}</div>
      <div class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-pink-50 to-sky-50 border-2 border-amber-200 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <div class="w-10 h-10 rounded-full bg-white border-2 border-amber-300 overflow-hidden shrink-0"><img src="${curPage.buddy.img}" alt="${escapeHtmlSafe(curPage.buddy.name)}" class="w-full h-full object-cover" /></div>
          <div class="text-xs font-bold text-stone-700 leading-snug"><strong class="text-pink-700">${escapeHtmlSafe(curPage.buddy.name)}：</strong>${escapeHtmlSafe(curPage.buddy.line)}</div>
        </div>
        <button id="btn-guide-speak" class="sanrio-btn shrink-0 px-2.5 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-black whitespace-nowrap">🔊 唸這頁</button>
      </div>
      ${curPage.html}
      ${curPage.portal ? `<button id="btn-guide-portal" class="sanrio-btn w-full py-2.5 rounded-2xl ${curPage.portal.cls} font-black text-sm shadow-sm">${curPage.portal.label} ➜</button>` : ""}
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
  "國語": { icon: "🌸", badge: "bg-rose-500", border: "border-rose-300", bg: "bg-rose-50", text: "text-rose-900" },
  "數學": { icon: "💎", badge: "bg-sky-500", border: "border-sky-300", bg: "bg-sky-50", text: "text-sky-900" },
  "自然": { icon: "🌿", badge: "bg-emerald-500", border: "border-emerald-300", bg: "bg-emerald-50", text: "text-emerald-900" },
  "社會": { icon: "⛵", badge: "bg-amber-500", border: "border-amber-300", bg: "bg-amber-50", text: "text-amber-900" },
  "英文": { icon: "🪄", badge: "bg-indigo-500", border: "border-indigo-300", bg: "bg-indigo-50", text: "text-indigo-900" }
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
    return { action: "upgraded", nextLv: entry.srsLv, waitDays, label: `⬆️ 升級 Lv.${entry.srsLv}！小鬧鐘會在 ${waitDays} 天後提醒複習` };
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
    1: { text: "🌱 Lv.1 初次見面", cls: "bg-amber-100 text-amber-900 border-amber-300" },
    2: { text: "🌿 Lv.2 記1天", cls: "bg-emerald-100 text-emerald-900 border-emerald-300" },
    3: { text: "🌳 Lv.3 記3天", cls: "bg-sky-100 text-sky-900 border-sky-300" },
    4: { text: "👑 Lv.4 7天挑戰", cls: "bg-violet-100 text-violet-900 border-violet-300" }
  };
  const info = lvMap[lv] || lvMap[1];
  const due = isWrongEntryDue(entry, todayStr);
  let dueText = "⏰ 今日到期";
  let dueCls = "bg-rose-500 text-white";
  if (!due && entry.nextDue) {
    const diff = Math.max(1, diffDaysYmd(todayStr, entry.nextDue));
    dueText = `📅 ${diff} 天後`;
    dueCls = "bg-stone-100 text-stone-600 border border-stone-200";
  }
  return { lvText: info.text, lvCls: info.cls, dueText, dueCls, due };
}

let _memoryAlarmFilter = "全科";
let _memoryAlarmNotice = "";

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
    return `<button type="button" data-ma-subj="${s}" class="ma-subj-tab sanrio-btn px-2.5 py-1 rounded-full border-2 text-[11px] font-black whitespace-nowrap ${active ? "bg-purple-500 border-purple-600 text-white shadow-sm" : "bg-white border-purple-200 text-purple-800 hover:bg-purple-50"}">${s}${cnt > 0 ? ` (${cnt})` : ""}</button>`;
  }).join("");

  const listHtml = sorted.length === 0
    ? `<div class="p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-200 text-center space-y-1.5">
         <div class="text-3xl">🎉</div>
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
                ${isHot ? `<span class="px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-black">🔥 重點 ×${w.failCnt}</span>` : ""}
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

  showModal("⏰ 記憶小鬧鐘・溫故知新", `
    <div class="space-y-3">
      <div class="p-3 rounded-2xl bg-gradient-to-r from-purple-50 via-pink-50 to-amber-50 border-2 border-purple-200 space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="text-xs sm:text-sm font-black text-purple-950">🧠 黃金遺忘曲線排程（1天 → 3天 → 7天 → 🎓畢業）</div>
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black ${dailyBonusDone ? "bg-emerald-100 text-emerald-800" : "bg-amber-400 text-amber-950"}">${dailyBonusDone ? "✓ 今日首輪獎勵已領" : "🎁 每日首輪 +20⭐/+25EXP"}</span>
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
        <button id="btn-ma-start-due" type="button" ${dueList.length === 0 ? "disabled" : ""} class="sanrio-btn py-2.5 px-3 rounded-2xl border-2 ${dueList.length > 0 ? "border-rose-400 bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-sm" : "border-stone-200 bg-stone-100 text-stone-400 cursor-not-allowed"} font-black text-xs sm:text-sm">
          ⏰ 今日暖身練習（${Math.min(8, dueList.length)}/${dueList.length} 題）
        </button>
        <button id="btn-ma-start-all" type="button" ${sorted.length === 0 ? "disabled" : ""} class="sanrio-btn py-2.5 px-3 rounded-2xl border-2 ${sorted.length > 0 ? "border-purple-400 bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-sm" : "border-stone-200 bg-stone-100 text-stone-400 cursor-not-allowed"} font-black text-xs sm:text-sm">
          ⚡ 一次全部暖身（${Math.min(12, sorted.length)}/${sorted.length} 題）
        </button>
      </div>

      <div class="flex items-center justify-between gap-2 text-[11px] font-bold text-stone-500 px-1">
        <span>點「✓ 我會了」兩下可自主移出（不計星星）</span>
        ${allWb.length > 0 ? `<button id="btn-ma-classic-battle" type="button" class="text-purple-700 underline font-black whitespace-nowrap">⚔️ 重溫戰鬥道場</button>` : ""}
      </div>

      <div class="space-y-2 max-h-[36dvh] overflow-y-auto pr-0.5">${listHtml}</div>
    </div>
  `, false, { backToSpecial: true });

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
        btn.className = "ma-self-remove-btn sanrio-btn px-2.5 py-0.5 rounded-full bg-rose-500 border border-rose-600 text-white text-[10px] font-black whitespace-nowrap";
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
      <button id="${idPrefix}-en-play" type="button" class="sanrio-btn flex-1 min-w-[120px] py-2 px-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white text-xs sm:text-sm font-black shadow-sm">🔊 聽英文發音</button>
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
          <div class="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all" style="width:${pct}%"></div>
        </div>
        <div class="p-3.5 rounded-2xl bg-gradient-to-br from-purple-50 via-white to-pink-50 border-2 border-purple-200 space-y-2">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="px-2 py-0.5 rounded-full bg-purple-500 text-white text-[10px] font-black">${_v69Esc(item.subject || "綜合")}</span>
              <span class="px-2 py-0.5 rounded-full border text-[10px] font-black ${b.lvCls}">${b.lvText}</span>
              ${isHot ? `<span class="px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-black">🔥 易錯</span>` : ""}
            </div>
            <button id="ma-q-speak" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-black">🔊 唸題</button>
          </div>
          <div class="text-sm sm:text-base font-black text-stone-800 leading-relaxed">${_v69Esc(stem)}</div>
          ${buildListeningAudioBarHtml(ttsWord, "ma-q")}
        </div>

        <div class="grid grid-cols-1 gap-2">
          ${(item.opts || []).map((o, oi) => `
            <button type="button" data-ma-oi="${oi}" class="ma-opt-btn sanrio-btn text-left px-3.5 py-2.5 rounded-2xl border-2 border-purple-200 bg-white hover:bg-purple-50 text-xs sm:text-sm font-black text-stone-800">
              <span class="inline-block w-6 text-purple-600">${["A", "B", "C", "D"][oi] || (oi + 1)}.</span>${_v69Esc(_v69HeroText(o))}
            </button>
          `).join("")}
        </div>

        <div id="ma-q-fb" class="hidden p-3 rounded-2xl border-2 text-xs font-bold space-y-1.5"></div>
        <div class="flex items-center justify-between gap-2 pt-1">
          <button id="ma-q-exit" type="button" class="sanrio-btn px-3 py-2 rounded-xl bg-stone-100 text-stone-600 text-xs font-black">← 返回鬧鐘清單</button>
          <button id="ma-q-next" type="button" class="hidden sanrio-btn flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs sm:text-sm font-black shadow-sm">${qState.idx + 1 >= qState.list.length ? "查看複習成果 🎉" : "下一題 ➜"}</button>
        </div>
      </div>
    `, false, { lockClose: true, gameMode: true });

    const spk = document.getElementById("ma-q-speak");
    if (spk) spk.addEventListener("click", () => speakText(stem));
    bindListeningAudioBar(ttsWord, "ma-q");
    const exitBtn = document.getElementById("ma-q-exit");
    if (exitBtn) exitBtn.addEventListener("click", () => { SFX.click(); openMemoryAlarmModal(); });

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
          fb.className = `p-3 rounded-2xl border-2 text-xs font-bold space-y-1 ${ok ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-rose-50 border-rose-300 text-rose-900"}`;
          const expTxt = item.exp ? `<div class="text-stone-700 leading-relaxed">💡 解析：${_v69Esc(_v69HeroText(item.exp))}</div>` : "";
          fb.innerHTML = `<div class="font-black">${ok ? "✅ 答對了！" : "❌ 再記一次！"} ${res.label}</div>${expTxt}`;
        }
        const nxt = document.getElementById("ma-q-next");
        if (nxt) {
          nxt.classList.remove("hidden");
          nxt.addEventListener("click", () => {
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
      state.stars = (state.stars || 0) + 28;
      if (typeof grantExp === "function") grantExp(35);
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
        <div class="text-4xl">${acc === 100 ? "🏆" : acc >= 70 ? "🌟" : "💪"}</div>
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
          ? `<div class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-100 to-yellow-100 border-2 border-amber-300 text-xs font-black text-amber-950">🎁 今日記憶小鬧鐘首輪獎勵：+28 ⭐・+35 EXP！</div>`
          : `<div class="p-2 rounded-xl bg-purple-50 border border-purple-200 text-xs font-bold text-purple-800">小鬧鐘已幫你排好下次複習時間，每天一點點最輕鬆！</div>`}
        ${_maGentleRes ? `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-black text-emerald-800">${_maGentleRes.text}</div>` : ""}
        <div class="grid grid-cols-2 gap-2 pt-1">
          <button id="ma-fin-alarm" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-purple-500 hover:bg-purple-600 text-white text-xs sm:text-sm font-black">⏰ 回記憶小鬧鐘</button>
          <button id="ma-fin-hub" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs sm:text-sm font-black">⚔️ 回特別挑戰</button>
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
        <div class="text-4xl animate-bounce">📚</div>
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
    return `<button type="button" data-ex-subj="${s}" class="ex-subj-btn sanrio-btn py-2 px-1.5 rounded-xl border-2 text-xs font-black ${active ? `${m.badge} border-transparent text-white shadow-sm` : `bg-white ${m.border} ${m.text} hover:${m.bg}`}">${m.icon} ${s}</button>`;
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
        <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${dailyBonusDone ? "bg-emerald-100 text-emerald-800" : "bg-amber-500 text-white"}">${dailyBonusDone ? "✓ 今日首次挑戰獎勵已領" : "🎁 每日首次挑戰 +30⭐/+40EXP"}</span>
      </div>

      <div class="space-y-1.5">
        <div class="text-xs font-black text-stone-700">1️⃣ 選擇科目</div>
        <div class="grid grid-cols-5 gap-1.5">${subjBtnsHtml}</div>
      </div>

      <div class="space-y-1.5">
        <div class="flex items-center justify-between gap-1.5 flex-wrap">
          <div class="text-xs font-black text-stone-700">2️⃣ 勾選練習單元（已選 ${selSet.size} 關）</div>
          <div class="flex items-center gap-1">
            <button id="ex-pick-sem1" type="button" class="sanrio-btn px-2 py-0.5 rounded-full bg-sky-100 hover:bg-sky-200 text-sky-900 text-[10px] font-black">🍂 第一篇 1–3 關</button>
            <button id="ex-pick-sem2" type="button" class="sanrio-btn px-2 py-0.5 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[10px] font-black">🌱 第二篇 4–6 關</button>
            <button id="ex-pick-all" type="button" class="sanrio-btn px-2 py-0.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-black">✅ 全選</button>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">${stageChecksHtml}</div>
      </div>

      <div class="space-y-1.5">
        <div class="text-xs font-black text-stone-700">3️⃣ 選擇題數</div>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" data-ex-cnt="10" class="ex-cnt-btn sanrio-btn py-2 px-3 rounded-2xl border-2 text-xs font-black ${_starlightExamSetup.qCount === 10 ? "border-amber-500 bg-amber-500 text-white shadow-sm" : "border-amber-200 bg-white text-amber-900"}">⚡ 10 題快速挑戰</button>
          <button type="button" data-ex-cnt="20" class="ex-cnt-btn sanrio-btn py-2 px-3 rounded-2xl border-2 text-xs font-black ${_starlightExamSetup.qCount === 20 ? "border-amber-500 bg-amber-500 text-white shadow-sm" : "border-amber-200 bg-white text-amber-900"}">📝 20 題完整挑戰</button>
        </div>
      </div>

      <div class="text-[11px] font-bold text-stone-500 text-center">🧠 智慧抽題：優先抽出「記憶小鬧鐘重溫題」與「尚未 3★ 單元題目」</div>

      <button id="btn-ex-launch" type="button" ${actualDraw === 0 ? "disabled" : ""} class="sanrio-btn w-full py-3 rounded-2xl border-2 ${actualDraw > 0 ? "border-amber-500 bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 text-white shadow-md" : "border-stone-200 bg-stone-100 text-stone-400 cursor-not-allowed"} text-sm font-black">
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
          <div class="h-full bg-gradient-to-r from-amber-500 to-pink-500 transition-all" style="width:${pct}%"></div>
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
          <button id="ex-q-next" type="button" class="hidden sanrio-btn flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-pink-500 text-white text-xs sm:text-sm font-black shadow-sm">${ex.idx + 1 >= ex.questions.length ? "查看練習總覽 📊" : "下一題 ➜"}</button>
        </div>
      </div>
    `, false, { lockClose: true, gameMode: true });

    const spk = document.getElementById("ex-q-speak");
    if (spk) spk.addEventListener("click", () => speakText(stem));
    bindListeningAudioBar(ttsWord, "ex-q");
    const abortBtn = document.getElementById("ex-q-abort");
    if (abortBtn) abortBtn.addEventListener("click", () => {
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
      state.stars = (state.stars || 0) + 38;
      if (typeof grantExp === "function") grantExp(50);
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
      const barCls = pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-amber-500" : "bg-rose-500";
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

        ${gotDailyBonus ? `<div class="p-2 rounded-xl bg-amber-100 border border-amber-300 text-xs font-black text-amber-950 text-center">🎁 今日首次挑戰獎勵入袋：+38 ⭐・+50 EXP！</div>` : ""}
        ${_exGentleRes ? `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-black text-emerald-800 text-center">${_exGentleRes.text}</div>` : ""}

        <div class="p-3 rounded-2xl bg-white border-2 border-amber-200 space-y-2">
          <div class="text-xs font-black text-amber-900">📈 各單元正確率診斷</div>
          <div class="space-y-2">${unitBarsHtml}</div>
        </div>

        ${wrongCnt > 0 ? `
          <div class="space-y-2">
            <button id="btn-ex-send-srs" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs sm:text-sm font-black shadow-sm">
              📥 不熟的題目送進記憶小鬧鐘（${wrongCnt} 題）
            </button>
            <button id="btn-ex-retry-wrong" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl border-2 border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-900 text-xs sm:text-sm font-black">
              🔁 只重溫剛才答錯的題目（${wrongCnt} 題）
            </button>
          </div>
        ` : `<div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-800 text-center">🏆 零失誤全對！沒有任何錯題喔！</div>`}

        <div class="grid grid-cols-2 gap-2 pt-0.5">
          <button id="btn-ex-again" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs sm:text-sm font-black">🎯 再玩一回</button>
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
        <div class="text-4xl">🛡️</div>
        <div class="text-sm font-black text-indigo-950">這是爸媽的「家長管理中心」喔！</div>
        <p class="text-xs font-bold text-stone-600">請點選下方正確算式答案進入（建議進到設定頁後可順手設定 4 碼家長密碼）：</p>
        <div class="text-lg font-black text-pink-700">${a} + ${b} = ？</div>
        <div class="flex justify-center gap-2.5">
          ${choices.map(c => `<button type="button" data-pc-gate="${c}" class="pc-gate-btn sanrio-btn px-5 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-sm shadow-xs">${c}</button>`).join("")}
        </div>
        <div id="pc-gate-err" class="text-xs font-black text-rose-600 min-h-[16px]"></div>
      </div>
    `, false, { closeLabel: "返回首頁", onClose: () => closeModal(true) });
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
    <button type="button" data-pc-tab="${k}" class="pc-tab-btn py-2 px-1.5 rounded-xl text-xs font-black border-2 transition-all whitespace-nowrap truncate ${activeTab === k ? "bg-indigo-500 text-white border-indigo-600 shadow-xs" : "bg-white text-indigo-900 border-indigo-200 hover:bg-indigo-50"}">${lbl}</button>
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
          ${subjs.map(s => `<button type="button" data-pc-qsubj="${s}" class="pc-qsubj-pill px-2.5 py-1 rounded-full text-xs font-black border ${_pcQuestSubj === s ? "bg-amber-500 text-white border-amber-600 shadow-2xs" : "bg-white text-amber-900 border-amber-200 hover:bg-amber-50"}">${s}${s === weakestSubj ? "・推" : ""}</button>`).join("")}
        </div>
        <div class="flex items-center gap-1.5">
          <span class="text-xs font-bold text-stone-600 shrink-0">指定單元：</span>
          <select id="pc-sel-quest-stage" class="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border border-amber-300 bg-white text-xs font-bold text-stone-800">
            <option value="">全部單元（【${_pcQuestSubj}】任一關卡／單元練習皆可）</option>
            ${stageOptionsHtml}
          </select>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button id="btn-pr-dispatch-alarm" type="button" class="sanrio-btn py-2 px-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black text-xs shadow-xs">📌 派小夥伴邀重溫重點題</button>
          <button id="btn-pr-dispatch-exam" type="button" class="sanrio-btn py-2 px-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-xs shadow-xs">📌 派小夥伴邀練【${_pcQuestSubj}】</button>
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
          <div class="text-xs font-bold text-amber-900">🎁 系統免費附贈：保底 <strong>+80⭐・+60 EXP</strong> ＋ 隨機開 🥚+2／🌟+70⭐／💖友誼+5！</div>
          <div class="flex flex-wrap gap-1.5">
            ${PARENT_ROLES.map((r, i) => `<button type="button" data-parent-role="${escapeHtmlSafe(r.label)}" class="btn-pr-role sanrio-btn px-2.5 py-1 rounded-full text-xs font-black border-2 ${i === 0 ? "bg-rose-500 text-white border-rose-600" : "bg-white text-rose-800 border-rose-200"}">${r.label}</button>`).join("")}
          </div>
          <div class="flex flex-wrap gap-1">
            ${PARENT_QUICK_NOTES.map(n => `<button type="button" data-parent-note="${escapeHtmlSafe(n)}" class="btn-pr-quick sanrio-btn px-2 py-1 rounded-full bg-white hover:bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">${escapeHtmlSafe(n)}</button>`).join("")}
          </div>
          <textarea id="inp-pr-msg" rows="2" maxlength="40" placeholder="點上方快速語或手寫一句鼓勵孩子的話（限 40 字）" class="w-full px-3 py-2 rounded-xl border-2 border-rose-200 bg-white text-xs sm:text-sm font-bold resize-none">${PARENT_QUICK_NOTES[0]}</textarea>
          <div id="pr-mail-err" class="text-xs font-black text-rose-600 min-h-[14px]"></div>
          <button id="btn-pr-send-mail" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 text-white font-black text-sm shadow">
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
        ${activeQuestMail ? `<div class="px-2.5 py-1.5 rounded-xl bg-amber-100/80 border border-amber-300 text-xs font-black text-amber-950">📬 目前信箱進行中：${escapeHtmlSafe(activeQuestMail.title)}（再派發會自動換成新便條）</div>` : ""}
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
        <button id="btn-pc-copy-report" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-black">📋 複製文字學習週報（可貼到 LINE）</button>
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
          <button type="button" data-vc-fulfill="${escapeHtmlSafe(v.id || v.code)}" class="pc-vc-fulfill sanrio-btn px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black shadow-2xs">✓ 已完成兌現</button>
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
              <button type="button" id="pc-btn-edit-save" data-save-rw="${escapeHtmlSafe(r.id)}" class="sanrio-btn px-3 py-1 rounded-lg bg-sky-500 text-white text-xs font-black">💾 儲存</button>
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
                  <button type="button" data-tpl-add="${t.id}" ${exists ? "disabled" : ""} class="pc-tpl-add shrink-0 px-2.5 py-1 rounded-lg text-xs font-black ${exists ? "bg-stone-100 text-stone-400" : "bg-indigo-500 hover:bg-indigo-600 text-white"}">${exists ? "已加入" : "+ 加入"}</button>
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
            <button id="pc-btn-add-rw" type="button" class="sanrio-btn px-4 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-black">➕ 新增到清單</button>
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
              ${[15,20,25,30].map(m => `<button type="button" data-pc-eye-min="${m}" class="pc-eye-min-pill px-2 py-0.5 rounded-md text-xs font-black border ${(state.eyeRestIntervalMin||20)===m ? "bg-sky-500 text-white border-sky-600" : "bg-sky-50 text-sky-800 border-sky-200"}">${m}分</button>`).join("")}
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
              ${[[0,"不鎖"],[30,"30秒"],[60,"1分"],[180,"3分"],[300,"5分"]].map(([s,lbl]) => `<button type="button" data-pc-eye-sec="${s}" class="pc-eye-sec-pill px-2 py-0.5 rounded-md text-xs font-black border ${(state.eyeRestLockSec !== undefined ? state.eyeRestLockSec : 60)===s ? "bg-emerald-500 text-white border-emerald-600" : "bg-emerald-50 text-emerald-800 border-emerald-200"}">${lbl}</button>`).join("")}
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

      <div class="p-3 rounded-2xl bg-amber-50 border-2 border-amber-200 space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <div class="text-xs sm:text-sm font-black text-amber-950">🔐 4 碼家長密碼鎖</div>
            <div class="text-xs font-bold text-stone-600">${state.parentPin ? "目前保護中：進入家長管理中心或刪除練習副本時需輸入密碼" : "尚未設定密碼，建議設定 4 碼以防孩子誤改設定"}</div>
          </div>
          <div class="flex items-center gap-1.5">
            ${state.parentPin ? `
              <button id="pc-btn-pin-change" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-xl bg-sky-500 text-white font-black text-xs">🔄 變更密碼</button>
              <button id="pc-btn-pin-lock" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-xl bg-amber-500 text-white font-black text-xs">🔒 立即上鎖</button>
            ` : `
              <button id="pc-btn-pin-setup" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-pink-500 text-white font-black text-xs">🔐 設定 4 碼密碼</button>
            `}
          </div>
        </div>
      </div>
    `;
  } else {
    const tb = getTreasureBonuses("");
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
          <button id="pc-btn-export-save" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-amber-400 text-amber-950 text-xs font-black">📤 複製存檔代碼</button>
          <button id="pc-btn-import-save" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-sky-500 text-white text-xs font-black">📥 貼上代碼還原</button>
        </div>
        <textarea id="pc-txt-save-code" rows="3" placeholder="點擊「複製存檔代碼」產生備份碼，或在此貼上備份碼後點選「貼上代碼還原」..." class="w-full p-2 rounded-xl border border-sky-300 text-xs font-mono bg-sky-50/40"></textarea>
        <div id="pc-save-code-msg" class="text-xs font-bold text-emerald-700 min-h-[16px]"></div>
      </div>

      <div class="p-3 rounded-2xl bg-pink-50/80 border-2 border-pink-200 space-y-2">
        <div class="text-xs sm:text-sm font-black text-pink-900">🔄 PWA 版本檢查與強制更新</div>
        <button id="pc-btn-check-update" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-xs font-black">🔄 檢查並更新版本（${typeof APP_VERSION !== "undefined" ? APP_VERSION : "v6.20.0"}）</button>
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

    const questMsgEl = document.getElementById("pr-quest-msg");
    const bindDispatch = (btnId, qType) => {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      btn.addEventListener("click", () => {
        SFX.win();
        const res = (typeof dispatchCompanionStudyQuest === "function")
          ? dispatchCompanionStudyQuest(qType, _pcQuestSubj, qType === "exam" ? _pcQuestStageId : "")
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
            x.className = `btn-pr-role sanrio-btn px-2.5 py-1 rounded-full text-xs font-black border-2 ${act ? "bg-rose-500 text-white border-rose-600" : "bg-white text-rose-800 border-rose-200"}`;
          });
        });
      });
      document.querySelectorAll(".btn-pr-quick").forEach(b => {
        b.addEventListener("click", () => {
          SFX.click();
          if (msgInput) msgInput.value = b.getAttribute("data-parent-note") || "";
        });
      });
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
          btn.className = "pc-vc-refund sanrio-btn px-2.5 py-1 rounded-lg bg-rose-500 text-white text-xs font-black";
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
          btn.className = "pc-rw-del px-2 py-1 rounded-lg bg-rose-500 text-white text-xs font-black";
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
        state = { ...cloneDefaultState(), ...parsed };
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
  return `<svg viewBox="0 0 24 24" class="w-5 h-5 drop-shadow-sm" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="${bgHex}" stroke="${ringHex}" stroke-width="2.2"/><path d="M7.6 12.4l3 3.1 6-6.4" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function dexStarStickerSvg() {
  return `<svg viewBox="0 0 24 24" class="w-5 h-5 drop-shadow-sm" aria-hidden="true"><path d="M12 2.4l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.3l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="#fde047" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 3.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.6l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z" fill="#facc15" stroke="#b45309" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
}

function dexMoonStickerSvg() {
  return `<svg viewBox="0 0 24 24" class="w-5 h-5 drop-shadow-sm" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1e1b4b" stroke="#fde68a" stroke-width="1.8"/><path d="M14.8 6.8a5.8 5.8 0 1 0 3.4 9.5 4.8 4.8 0 0 1-3.4-9.5z" fill="#fde047"/></svg>`;
}

async function openThemePokedexHubModal(opts = {}) {
  const fromCottage = !!(opts && opts.fromCottage);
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
      <div class="p-6 text-center space-y-2">
        <div class="text-4xl animate-bounce">📚</div>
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
        bar: "bg-amber-500",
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
        bar: "bg-purple-500",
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
        bar: "bg-emerald-500",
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
        bar: "bg-teal-500",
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
        bar: "bg-indigo-500",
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
        bar: "bg-rose-500",
        titleCol: "text-rose-950"
      }
    ];

    showModal("✨ 星光圖書館", `
      <div class="space-y-3">
        <div class="px-3 py-2 rounded-2xl bg-gradient-to-r from-amber-50 via-rose-50 to-sky-50 border border-amber-200 text-center text-xs sm:text-sm font-black text-amber-950">
          📚 挑一本喜歡的繪本圖鑑翻開看看吧！
        </div>
        <div class="grid grid-cols-2 gap-2.5 pt-0.5">
          ${books.map(b => {
            const pct = b.total ? Math.min(100, Math.round((b.done / b.total) * 100)) : 0;
            return `
              <button type="button" data-shelf-open="${b.tab}" class="shelf-book-btn sanrio-btn relative overflow-visible p-2.5 rounded-2xl bg-gradient-to-br ${b.grad} border-2 ${b.border} flex flex-col items-center text-center gap-1.5 shadow-sm">
                ${b.isNew ? `<span class="absolute -top-2 -right-1.5 z-10 px-2 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 text-white text-[10px] font-black shadow-xs">✨ NEW</span>` : ""}
                <div class="relative w-full aspect-square rounded-2xl bg-[#FFFDF7] border border-white/90 shadow-2xs overflow-hidden flex items-center justify-center p-1.5">
                  <span class="absolute top-1.5 left-1.5 z-10 px-2 py-0.5 rounded-full bg-white/90 border border-stone-200/80 text-[10.5px] font-black text-stone-600 shadow-2xs">${b.badge}</span>
                  ${b.thumb ? `<img src="${escapeHtmlSafe(b.thumb)}" alt="${escapeHtmlSafe(b.title)}" loading="lazy" class="w-full h-full object-contain" />` : `<span class="text-5xl">${b.icon}</span>`}
                </div>
                <div class="inline-flex items-center justify-center gap-1 text-[13px] sm:text-sm font-black ${b.titleCol} leading-tight w-full"><img src="${escapeHtmlSafe(b.miniImg)}" alt="" class="w-4 h-4 object-contain shrink-0" /><span class="line-clamp-1">${escapeHtmlSafe(b.title)}</span></div>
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
    return;
  }

  const POKEDEX_IMG_SCALE_MAP = {
    tw_food_07: 1.28, // 肉圓
    tw_food_39: 1.22, // 茶葉蛋
    tw_plt_01: 1.32,  // 櫻花
    tw_plt_16: 1.24,  // 桂花
    tw_plt_04: 1.20,  // 波斯菊
    sky_15: 1.34,     // 氣象百葉箱與雨量計
    sky_16: 1.24,     // 太陽
    sky_17: 1.24,     // 地球
    sky_20: 1.26,     // 日食
    sky_22: 1.24,     // 水星
    sky_23: 1.24,     // 金星
    sky_24: 1.24,     // 火星
    sky_25: 1.22,     // 木星
    sky_26: 1.20,     // 土星
    sky_27: 1.22      // 冰巨星
  };
  const getDexScaleStyle = (id) => POKEDEX_IMG_SCALE_MAP[id] ? `style="transform:scale(${POKEDEX_IMG_SCALE_MAP[id]});"` : "";
  const getDexBlendStyle = (id) => {
    const sc = POKEDEX_IMG_SCALE_MAP[id] ? `transform:scale(${POKEDEX_IMG_SCALE_MAP[id]});` : "";
    return `style="${sc}mix-blend-mode:multiply;filter:brightness(1.03) contrast(1.02);"`;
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
      { id: "all", lbl: `🍢 全部 (${foods.length})` },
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
          <button id="btn-hub-nm-game" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-[#FFF1E0] hover:bg-[#FDE2C4] border-2 border-[#E3B27A] text-[#6E3B09] text-xs font-black shadow-2xs whitespace-nowrap">🛎️ 台灣美食小店長</button>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${renderStatusPillHtml("done", "✓ 吃過", fPass.eaten.length, "bg-[#FDECC8] text-[#6E3B09] border-[#E0B06A]", "bg-white/95 text-amber-900 border-amber-300", statusFilter === "done")}
          ${renderStatusPillHtml("wish", "★ 想吃", fPass.want.length, "bg-[#FEF0B8] text-[#6E450A] border-[#DFB95E]", "bg-white/95 text-amber-800 border-amber-200", statusFilter === "wish")}
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${fCats.map(c => `<button type="button" data-hub-fcat="${c.id}" class="hub-fcat-btn dex-filter-pill px-2.5 py-1 rounded-full font-black border ${_twFoodSubCat === c.id ? "bg-[#FDECC8] text-[#6E3B09] border-[#E0B06A]" : "bg-white text-amber-900 border-amber-200"}">${c.lbl}</button>`).join("")}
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
              <div class="dex-card-title font-black text-stone-800 line-clamp-1 w-full">${escapeHtmlSafe(item.zh)}</div>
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
          <button id="btn-hub-stylist-game" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-[#F5EAFA] hover:bg-[#EBD8F6] border-2 border-[#CFA4E2] text-[#5B2A73] text-xs font-black shadow-2xs whitespace-nowrap">🎭 文化穿搭小店長</button>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${renderStatusPillHtml("done", "✓ 認識", cPass.worn.length, "bg-[#EFE0F8] text-[#5B2A73] border-[#C498DC]", "bg-white/95 text-purple-900 border-purple-300", statusFilter === "done")}
          ${renderStatusPillHtml("wish", "★ 想穿", cPass.wish.length, "bg-[#FEF0B8] text-[#6E450A] border-[#DFB95E]", "bg-white/95 text-amber-800 border-amber-200", statusFilter === "wish")}
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${cCats.map(c => `<button type="button" data-hub-ccat="${c.id}" class="hub-ccat-btn dex-filter-pill px-2.5 py-1 rounded-full font-black border ${_costumeSubCat === c.id ? "bg-[#EFE0F8] text-[#5B2A73] border-[#C498DC]" : "bg-white text-purple-900 border-purple-200"}">${c.lbl}</button>`).join("")}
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
              <div class="dex-card-title font-black text-stone-800 line-clamp-1 w-full">${escapeHtmlSafe(item.zh)}</div>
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
          <button id="btn-hub-florist-game" type="button" class="sanrio-btn w-full py-2 px-3 rounded-xl bg-[#E8F6EE] hover:bg-[#D5EEE0] border-2 border-[#9AD0B3] text-[#1E563B] shadow-2xs flex items-center justify-between gap-2">
            <span class="text-xs sm:text-[13px] font-black">🌸 陽光溫室小花坊</span>
            <span class="px-2 py-0.5 rounded-full bg-white/85 border border-[#B2DEC6] text-[#286848] text-[10px] font-black whitespace-nowrap">點單・雙胞胎・5盆花架 →</span>
          </button>
          <div class="grid grid-cols-2 gap-1.5">
            <button id="btn-hub-bouquet-game" type="button" class="sanrio-btn py-1.5 px-2 rounded-xl bg-[#FCEBF2] hover:bg-[#F9D9E6] border-2 border-[#E5A7BE] text-[#7D2B4C] text-[11px] font-black shadow-2xs whitespace-nowrap">🎁 手作花草木禮盒</button>
            <button id="btn-hub-press-game" type="button" class="sanrio-btn py-1.5 px-2 rounded-xl bg-[#FFF3DF] hover:bg-[#FDE6C4] border-2 border-[#E3B77E] text-[#6E3B09] text-[11px] font-black shadow-2xs whitespace-nowrap">✉️ 押花標本配對室</button>
          </div>
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${pCats.map(c => `<button type="button" data-hub-pcat="${c.id}" class="hub-pcat-btn dex-filter-pill px-2.5 py-1 rounded-full font-black border ${_plantSubCat === c.id ? "bg-[#DCF2E5] text-[#1E563B] border-[#8CC7A7]" : "bg-white text-emerald-900 border-emerald-200"}">${c.lbl}</button>`).join("")}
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
              <div class="dex-card-title font-black text-stone-800 line-clamp-1 w-full">${escapeHtmlSafe(item.zh)}</div>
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
        <div class="grid grid-cols-2 gap-1.5">
          <button id="btn-hub-ani-habitat" type="button" class="sanrio-btn py-1.5 px-2 rounded-xl bg-[#E8F6F8] hover:bg-[#D5EEF2] border-2 border-[#9CCED8] text-[#1A5563] text-[11px] font-black shadow-2xs whitespace-nowrap">🔭 送迷路動物回家</button>
          <button id="btn-hub-ani-detective" type="button" class="sanrio-btn py-1.5 px-2 rounded-xl bg-[#FFF3DF] hover:bg-[#FDE6C4] border-2 border-[#E3B77E] text-[#6E3B09] text-[11px] font-black shadow-2xs whitespace-nowrap">🔍 保育小偵探</button>
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${aCats.map(c => `<button type="button" data-hub-acat="${c.id}" class="hub-acat-btn dex-filter-pill px-2.5 py-1 rounded-full font-black border ${_animalSubCat === c.id ? "bg-[#DAF0F3] text-[#1A5563] border-[#8AC2CD]" : "bg-white text-teal-900 border-teal-200"}">${c.lbl}</button>`).join("")}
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
              <div class="dex-card-title font-black ${isNight ? (isStar ? "text-amber-200" : "text-slate-200") : "text-stone-800"} line-clamp-1 w-full">${escapeHtmlSafe(item.zh)}</div>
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
      { id: "sun_moon_earth", lbl: "🌙 日月地" },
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
          <button id="btn-hub-sky-night" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black border-2 shadow-2xs ${isNight ? "bg-amber-400 text-slate-950 border-amber-200" : "bg-[#EEF0FB] hover:bg-[#E1E5F8] text-[#37427A] border-[#B6BFE8]"}">${isNight ? "☀️ 白晝觀雲" : "🌙 星空模式"}</button>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${renderStatusPillHtml("done", "✓ 認識", sPass.seen.length, "bg-[#E6E3FA] text-[#3B3078] border-[#ABA3DF]", "bg-white/95 text-indigo-900 border-indigo-300", statusFilter === "done")}
          ${renderStatusPillHtml("wish", "★ 想看", sPass.wish.length, "bg-[#FEF0B8] text-[#6E450A] border-[#DFB95E]", "bg-white/95 text-amber-800 border-amber-200", statusFilter === "wish")}
          ${renderStatusPillHtml("co", "💗 親子", sPass.coLearned.length, "bg-[#FCE1EC] text-[#7D2B4C] border-[#E09BB5]", "bg-white/95 text-pink-800 border-pink-200", statusFilter === "co")}
        </div>
        <div class="grid grid-cols-3 gap-1.5">
          <button id="btn-hub-sky-weather" type="button" class="sanrio-btn py-1.5 px-1 rounded-xl bg-[#E8F6F8] hover:bg-[#D5EEF2] border-2 border-[#9CCED8] text-[#1A5563] text-[11px] font-black shadow-2xs whitespace-nowrap">🎒 氣象主播</button>
          <button id="btn-hub-sky-telescope" type="button" class="sanrio-btn py-1.5 px-1 rounded-xl bg-[#F1ECFA] hover:bg-[#E4DAF6] border-2 border-[#BFAEE5] text-[#453175] text-[11px] font-black shadow-2xs whitespace-nowrap">🔭 望遠鏡</button>
          <button id="btn-hub-sky-altitude" type="button" class="sanrio-btn py-1.5 px-1 rounded-xl bg-[#FCEBF2] hover:bg-[#F9D9E6] border-2 border-[#E5A7BE] text-[#7D2B4C] text-[11px] font-black shadow-2xs whitespace-nowrap">🚀 宅急便</button>
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${sCats.map(c => `<button type="button" data-hub-scat="${c.id}" class="hub-scat-btn dex-filter-pill px-2.5 py-1 rounded-full font-black border ${_skySubCat === c.id ? "bg-[#E6E3FA] text-[#3B3078] border-[#ABA3DF]" : "bg-white text-indigo-900 border-indigo-200"}">${c.lbl}</button>`).join("")}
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
              <div class="w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center ${isNight ? `bg-gradient-to-br ${item.cardGrad || "from-sky-50 to-indigo-50"}` : "bg-[#FFFDF7]"} p-1">
                <img src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" class="w-full h-full object-contain" ${isNight ? getDexScaleStyle(item.id) : `style="mix-blend-mode:multiply;filter:brightness(1.04) contrast(1.02);-webkit-mask-image:radial-gradient(ellipse 76% 76% at 50% 50%, #000 66%, transparent 100%);mask-image:radial-gradient(ellipse 76% 76% at 50% 50%, #000 66%, transparent 100%);"`} onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
                <div style="display:none;" class="w-full h-full items-center justify-center text-4xl">${item.fallbackEmoji || "✨"}</div>
              </div>
              <div class="dex-card-title font-black ${isNight ? (isStar ? "text-amber-200" : "text-slate-200") : "text-stone-800"} line-clamp-1 w-full">${escapeHtmlSafe(item.zh)}</div>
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
          <div class="text-xs sm:text-sm font-black text-rose-950">${escapeHtmlSafe(lms.title)}・${lPass.seen.length}/${landmarks.length}</div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${renderStatusPillHtml("done", "✓ 認識", lPass.seen.length, "bg-[#FCE1EC] text-[#7D2B4C] border-[#E09BB5]", "bg-white/95 text-rose-900 border-rose-300", statusFilter === "done")}
            ${renderStatusPillHtml("wish", "★ 想去", lPass.wish.length, "bg-[#FEF0B8] text-[#6E450A] border-[#DFB95E]", "bg-white/95 text-amber-800 border-amber-200", statusFilter === "wish")}
          </div>
        </div>
        <div class="grid grid-cols-3 gap-1.5">
          <button id="btn-hub-lm-monopoly" type="button" class="sanrio-btn py-2 px-1 rounded-xl bg-[#FFF3DF] hover:bg-[#FDE6C4] border-2 border-[#E3B77E] text-[#6E3B09] text-xs font-black shadow-2xs whitespace-nowrap">🎲 環島大富翁</button>
          <button id="btn-hub-lm-guide" type="button" class="sanrio-btn py-2 px-1 rounded-xl bg-[#E8F6F8] hover:bg-[#D5EEF2] border-2 border-[#9CCED8] text-[#1A5563] text-xs font-black shadow-2xs whitespace-nowrap">🗺️ 環島小導遊</button>
          <button id="btn-hub-lm-postcard" type="button" class="sanrio-btn py-2 px-1 rounded-xl bg-[#FCEBF2] hover:bg-[#F9D9E6] border-2 border-[#E5A7BE] text-[#7D2B4C] text-xs font-black shadow-2xs whitespace-nowrap">🧳 環島明信片</button>
        </div>
      </div>
      <div class="space-y-1.5">
        <div class="flex flex-wrap gap-1.5">
          ${lRegions.map(c => `<button type="button" data-hub-lcat="${c.id}" class="hub-lcat-btn dex-filter-pill px-2.5 py-1 rounded-full font-black border ${_landmarkSubCat === c.id ? "bg-[#FCE1EC] text-[#7D2B4C] border-[#E09BB5]" : "bg-white text-rose-900 border-rose-200"}">${c.lbl}</button>`).join("")}
        </div>
        <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5" style="scrollbar-width:none;">
          ${lNatures.map(n => `<button type="button" data-hub-lnat="${n.id}" class="hub-lnat-btn dex-filter-pill shrink-0 px-2.5 py-0.5 rounded-full font-black border ${_landmarkNatureCat === n.id ? "bg-[#FDECC8] text-[#6E3B09] border-[#E0B06A]" : "bg-amber-50/80 text-amber-900 border-amber-200"}">${n.lbl}</button>`).join("")}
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
              <div class="dex-card-title font-black text-stone-800 line-clamp-1 w-full">${escapeHtmlSafe(item.zh)}</div>
              <div class="dex-card-sub font-bold text-rose-700/90 line-clamp-1 w-full">${escapeHtmlSafe(item.locationShort)}</div>
            </button>`;
        }).join("") : emptyStateHtml("這個條件下目前還沒有符合的地標卡片喔！")}
      </div>
    `;
  }

  showModal(activeBook.fullTitle, `
    <div class="space-y-2.5">
      ${contentHtml}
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

  const oldOv = document.getElementById("costume-pokedex-overlay");
  if (oldOv) oldOv.remove();

  const ov = document.createElement("div");
  ov.id = "costume-pokedex-overlay";
  ov.className = "fixed inset-0 z-[9999] bg-black/55 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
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

  const closeModalFn = (fromPopstate = false) => {
    window.removeEventListener("keydown", onKeyDown);
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
    window._closeCostumePokedexModal = null;
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (pushedHistory && !fromPopstate) {
      pushedHistory = false;
      try { if (history.state && history.state.costumeModal) history.back(); } catch (e) {}
    }
    if (typeof onUpdated === "function") onUpdated();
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
    const fontBtnCls = curStep > 0 ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-amber-50 text-amber-900 border-amber-300";

    ov.innerHTML = `
      <div id="costume-card" ${fontAttr} class="dex-detail-card w-[94vw] max-w-[390px] sm:max-w-[430px] max-h-[93dvh] flex flex-col rounded-3xl border-4 border-purple-200 shadow-2xl overflow-hidden" style="background:#FFFDF7;">
        <div class="px-3.5 pt-3 pb-1.5 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-1 flex-wrap min-w-0">
            <span class="px-2.5 py-0.5 rounded-full bg-purple-500 text-white text-[10.5px] font-black whitespace-nowrap">${escapeHtmlSafe(item.cultureBadge || item.categoryLabel)}</span>
            <span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10.5px] font-black whitespace-nowrap">${escapeHtmlSafe(item.originBadge || "")}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="btn-cos-local-font" type="button" class="btn-detail-local-font sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black whitespace-nowrap shadow-2xs ${fontBtnCls}" title="暫時放大圖卡文字（關閉後恢復預設）">${fontLbl}</button>
            <button id="btn-cos-close" type="button" aria-label="關閉" class="w-9 h-9 rounded-full bg-white hover:bg-purple-50 border-2 border-purple-200 text-stone-600 font-black text-base flex items-center justify-center shrink-0 shadow-xs">✕</button>
          </div>
        </div>

        <div class="px-4 pb-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
          <div class="flex flex-col items-center">
            <button id="btn-cos-img-say" type="button" title="點圖片聽發音（連點 3 下有小彩蛋！）" class="relative w-[200px] h-[200px] sm:w-[216px] sm:h-[216px] rounded-2xl border-3 border-purple-100 bg-[#FFFDF7] shadow-sm overflow-hidden flex items-center justify-center active:scale-95 transition-transform">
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
              <button id="btn-cos-say" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-black shadow-xs whitespace-nowrap">🔊 唸</button>
              <button id="btn-cos-slow" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-full bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black shadow-xs whitespace-nowrap">🐢 慢</button>
            </div>
          </div>

          <div class="flex flex-wrap gap-1">${tagsHtml}</div>

          <div class="grid grid-cols-2 gap-1.5">
            <button id="btn-cos-worn" type="button" class="sanrio-btn py-1.5 px-2 rounded-xl border-2 text-xs font-black transition-all ${isWorn ? "bg-purple-500 border-purple-600 text-white shadow-xs" : "bg-white border-purple-200 text-purple-800 hover:bg-purple-50"}">${isWorn ? "✅ 👗 認識／穿過了" : "👗 認識／穿過了"}</button>
            <button id="btn-cos-wish" type="button" class="sanrio-btn py-1.5 px-2 rounded-xl border-2 text-xs font-black transition-all ${isWish ? "bg-amber-400 border-amber-500 text-amber-950 shadow-xs" : "bg-white border-amber-200 text-amber-800 hover:bg-amber-50"}">${isWish ? "⭐ ✨ 下次想穿" : "✨ 下次想穿"}</button>
          </div>

          <div class="p-2.5 rounded-2xl bg-white border-2 border-purple-200/80 text-left space-y-1">
            <div class="flex items-center justify-between gap-2">
              <div class="text-[11px] font-black text-purple-800">💡 文化小故事</div>
              <button id="btn-cos-note-say" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-900 text-[11px] font-black shadow-2xs whitespace-nowrap">🔊 唸中文</button>
            </div>
            <div class="dex-detail-prose font-bold text-stone-700">${escapeHtmlSafe(item.note)}</div>
          </div>

          ${item.phraseEn ? `
            <div class="p-3 rounded-2xl bg-sky-50/90 border-2 border-sky-200 flex items-center justify-between gap-2 text-left">
              <div class="min-w-0 flex-1 space-y-0.5">
                <div class="text-[11px] font-black text-sky-800">🗣️ 生活英文這樣說：</div>
                <div class="dex-detail-phrase font-black text-stone-800 break-words">${escapeHtmlSafe(item.phraseEn)}</div>
                <div class="text-xs font-bold text-stone-500 leading-snug">${escapeHtmlSafe(item.phraseZh || "")}</div>
              </div>
              <div class="flex flex-col gap-1.5 shrink-0">
                <button id="btn-cos-phrase-say" type="button" class="sanrio-btn w-10 h-9 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-black flex items-center justify-center shadow-xs" title="正常唸例句">🔊</button>
                <button id="btn-cos-phrase-slow" type="button" class="sanrio-btn w-10 h-8 rounded-full bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black flex items-center justify-center shadow-xs" title="慢速唸例句">🐢</button>
              </div>
            </div>` : ""}

          ${compItem ? `
            <button id="btn-cos-compare" type="button" class="sanrio-btn w-full py-1.5 px-3 rounded-xl bg-pink-50 hover:bg-pink-100 border border-pink-300 text-pink-800 text-xs font-black flex items-center justify-between gap-2">
              <span>🔗 文化比一比：${escapeHtmlSafe(compItem.zh)}（${escapeHtmlSafe(compItem.en)}）</span>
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
  ov.className = "fixed inset-0 z-[9999] bg-black/55 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeGame = () => {
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (typeof onDone === "function") onDone();
  };

  const captainId = (state && state.hero) || "purin";
  const cinName = (typeof resolveHeroText === "function") ? resolveHeroText("{{CIN_ZH}}") : "雲朵好友";
  const captainName = captainId === "pochacco" ? "帕恰狗" : (captainId === "cinnamon" ? cinName : "布丁狗");
  const captainVisualHtml = (typeof renderHeroLayersHtml === "function")
    ? renderHeroLayersHtml(captainId, null, { compact: true })
    : `<img src="${captainId === "pochacco" ? ASSETS.pochacco : (captainId === "cinnamon" ? ASSETS.cinnamon : ASSETS.purin)}" alt="${escapeHtmlSafe(captainName)}" class="w-full h-full object-contain sprite-cutout" />`;

  const allGuests = [
    { id: "purin", name: "布丁狗", img: ASSETS.avatarPurin, cheerEn: "So cute! I love this outfit!", cheerZh: "🍮 哇～就是這套！穿起來一定超可愛，謝謝小店長！" },
    { id: "pochacco", name: "帕恰狗", img: ASSETS.avatarPochacco, cheerEn: "Awesome style! Thank you!", cheerZh: "🐾 太棒了！小店長好懂我想要的風格，好開心！" }
  ];
  if (state && (state.cinnamorollUnlocked || state.cinnamonUnlocked)) {
    allGuests.push({ id: "cinnamon", name: cinName, img: ASSETS.avatarCinnamon, cheerEn: "How lovely! Thank you so much!", cheerZh: "☁️ 好喜歡這套文化服飾，謝謝你溫柔地幫我搭配！" });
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
        <div class="w-16 h-16 mx-auto rounded-full bg-purple-50 border-2 border-purple-300 overflow-hidden"><img src="${restHost.img}" alt="${escapeHtmlSafe(restHost.name)}" class="w-full h-full object-cover" /></div>
        <div class="inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-black ${rank.cls}">${rank.badge}</div>
        <div class="text-lg font-black text-purple-950">☕ 星光服飾小店打烊休息囉！</div>
        <div class="text-sm font-bold text-stone-700 leading-relaxed">
          ${served > 0
            ? `小店長今天幫了 <strong class="text-pink-600">${served} 位</strong>小夥伴挑到心儀的文化服飾，辛苦啦～我們先把衣架整理好、泡杯熱可可休息一下，下次再來開店喔！`
            : `先休息一下沒關係喔～隨時想幫小夥伴挑漂亮服飾時，再回來開店吧！`}
        </div>
        <button id="btn-sty-finish" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-black text-sm shadow">📚 回到傳統文化服飾</button>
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
    const guestVisualHtml = (typeof renderHeroLayersHtml === "function")
      ? renderHeroLayersHtml(guest.id, null, { compact: true })
      : `<img src="${escapeHtmlSafe(guest.img)}" alt="${escapeHtmlSafe(guest.name)}" class="w-full h-full object-contain sprite-cutout" />`;

    const curStepFont = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStepFont === 2 ? 'data-local-font="xl"' : (curStepFont === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStepFont === 2 ? "A++" : (curStepFont === 1 ? "A+ 大" : "A+");
    const fontBtnCls = curStepFont > 0 ? "bg-purple-500 text-white border-purple-600" : "bg-white text-purple-900 border-purple-300";

    const enDisplayHtml = (!listeningMode || peekRevealed || solved)
      ? `<span class="text-pink-700 font-black">${escapeHtmlSafe(target.en)}</span>`
      : `<span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-black">🎧 聽力模式（點「聽英文」猜猜看！）</span>`;

    ov.innerHTML = `
      <div ${fontAttr} class="dex-detail-card w-[95vw] max-w-[420px] max-h-[94dvh] flex flex-col rounded-3xl border-4 border-purple-300 shadow-2xl overflow-hidden" style="background:#FDF8FC;">
        <!-- Top Header -->
        <div class="px-3 py-2 bg-gradient-to-r from-purple-200 via-pink-100 to-amber-100 border-b-2 border-dashed border-purple-300 flex items-center justify-between gap-1.5 shrink-0">
          <div class="min-w-0 flex items-center gap-1.5">
            <span class="text-sm font-black text-purple-950 truncate">👗 文化穿搭小店長</span>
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
            <img src="./assets/images/pokedex2/costume_boutique_bg.webp" alt="星光服飾小店" class="absolute inset-0 w-full h-full object-cover object-center" />

            <!-- Rank Badge & Sparkles -->
            <div class="absolute top-1.5 left-1.5 z-30 px-2 py-0.5 rounded-full border text-[10px] font-black shadow-2xs ${rank.cls}">${rank.badge}</div>
            ${rank.tier >= 1 ? `<div class="absolute top-2 left-[42%] right-[24%] z-20 flex justify-between pointer-events-none text-[11px]"><span class="truck-fairy-twinkle">✨</span><span class="truck-fairy-twinkle" style="animation-delay:0.4s;">🎀</span><span class="truck-fairy-twinkle" style="animation-delay:0.8s;">✨</span></div>` : ""}
            ${rank.tier >= 3 ? `<div class="absolute top-1.5 right-1.5 z-30 px-2 py-0.5 rounded-full bg-amber-400/95 border border-white text-amber-950 text-[10px] font-black shadow">👑 五星精品店</div>` : ""}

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
                  <img src="${escapeHtmlSafe(target.image)}" alt="${escapeHtmlSafe(target.zh)}" class="w-full h-full object-contain" />
                </div>
              </div>` : ""}
          </div>

          <!-- Middle Guest Request Speech Bubble -->
          <div class="p-3 rounded-2xl bg-white border-2 border-purple-200 shadow-xs space-y-2">
            <div class="flex items-center justify-between gap-1.5 flex-wrap">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-xs font-black text-purple-900 truncate">🎀 ${escapeHtmlSafe(guest.name)} 逛店挑選中</span>
              </div>
              <button id="btn-sty-listen-toggle" type="button" class="sanrio-btn px-2 py-0.5 rounded-full border text-[10.5px] font-black whitespace-nowrap ${listeningMode ? "bg-indigo-600 text-white border-indigo-700" : "bg-stone-50 text-stone-600 border-stone-200"}">
                ${listeningMode ? "🎧 聽力挑戰 ON" : "🎧 聽力挑戰"}
              </button>
            </div>

            <div class="dex-detail-prose font-bold text-stone-800 leading-relaxed">「${escapeHtmlSafe(askLine)}」</div>
            <div class="text-xs font-bold text-stone-500">✨ 英文：${enDisplayHtml}</div>

            <div class="flex items-center gap-1.5 flex-wrap pt-0.5">
              <button id="btn-sty-say-zh" type="button" class="sanrio-btn h-8 px-2.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-black">🔊 唸題目</button>
              <button id="btn-sty-say" type="button" class="sanrio-btn h-8 px-3 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-black shadow-2xs">🔊 聽英文</button>
              <button id="btn-sty-slow" type="button" class="sanrio-btn h-8 px-2.5 rounded-full bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-900 text-xs font-black">🐢 慢速聽</button>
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
              <div class="text-[11px] font-bold text-stone-600">💡 ${escapeHtmlSafe(target.zh)}（${escapeHtmlSafe(target.en)}）${target.note ? `— ${escapeHtmlSafe(target.note)}` : ""}</div>
            </div>
            <button id="btn-sty-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-black shadow">🎀 招待下一位小客人！</button>
          ` : (hintFeedback ? `<div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-center text-xs font-bold text-amber-900 leading-relaxed space-y-1"><div>${escapeHtmlSafe(hintFeedback)}</div>${target.originBadge ? `<div><span class="inline-block px-2 py-0.5 rounded-full bg-purple-100 border border-purple-200 text-purple-800 text-[10.5px] font-black">💡 文化小線索：${escapeHtmlSafe(target.originBadge)}</span></div>` : ""}</div>` : "")}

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

  const oldOv = document.getElementById("plant-pokedex-overlay");
  if (oldOv) oldOv.remove();

  const ov = document.createElement("div");
  ov.id = "plant-pokedex-overlay";
  ov.className = "fixed inset-0 z-[9999] bg-black/55 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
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

  const closeModalFn = (fromPopstate = false) => {
    window.removeEventListener("keydown", onKeyDown);
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
    window._closePlantPokedexModal = null;
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (pushedHistory && !fromPopstate) {
      pushedHistory = false;
      try { if (history.state && history.state.plantModal) history.back(); } catch (e) {}
    }
    if (typeof onUpdated === "function") onUpdated();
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
    const fontBtnCls = curStep > 0 ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-amber-50 text-amber-900 border-amber-300";

    ov.innerHTML = `
      <div id="plant-card" ${fontAttr} class="dex-detail-card w-[94vw] max-w-[390px] sm:max-w-[430px] max-h-[93dvh] flex flex-col rounded-3xl border-4 border-emerald-200 shadow-2xl overflow-hidden" style="background:#FFFDF7;">
        <div class="px-3.5 pt-3 pb-1.5 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-1 flex-wrap min-w-0">
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10.5px] font-black whitespace-nowrap">${escapeHtmlSafe(item.featureBadge || item.categoryLabel)}</span>
            <span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10.5px] font-black whitespace-nowrap">${escapeHtmlSafe(item.seasonBadge || item.seasonTag || "")}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="btn-plt-local-font" type="button" class="btn-detail-local-font sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black whitespace-nowrap shadow-2xs ${fontBtnCls}" title="暫時放大圖卡文字（關閉後恢復預設）">${fontLbl}</button>
            <button id="btn-plt-close" type="button" aria-label="關閉" class="w-9 h-9 rounded-full bg-white hover:bg-emerald-50 border-2 border-emerald-200 text-stone-600 font-black text-base flex items-center justify-center shrink-0 shadow-xs">✕</button>
          </div>
        </div>

        <div class="px-4 pb-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
          <div class="flex flex-col items-center">
            <button id="btn-plt-img-say" type="button" title="點圖片聽發音（連點 3 下有小彩蛋！）" class="relative w-[198px] h-[198px] sm:w-[214px] sm:h-[214px] rounded-2xl border-3 border-emerald-100 bg-[#FFFDF7] shadow-sm overflow-hidden flex items-center justify-center active:scale-95 transition-transform">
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
              <button id="btn-plt-say" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-black shadow-xs whitespace-nowrap">🔊 唸</button>
              <button id="btn-plt-slow" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-full bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black shadow-xs whitespace-nowrap">🐢 慢</button>
            </div>
          </div>

          <div class="flex flex-wrap gap-1">
            ${tagsHtml}
            ${item.scentTag ? `<span class="px-2 py-0.5 rounded-full bg-pink-50 border border-pink-200 text-pink-800 text-[10.5px] font-black whitespace-nowrap">👃 ${escapeHtmlSafe(item.scentTag)}</span>` : ""}
          </div>

          <div class="grid grid-cols-2 gap-1.5">
            <button id="btn-plt-seen" type="button" class="sanrio-btn py-1.5 px-2 rounded-xl border-2 text-xs font-black transition-all ${isSeen ? "bg-emerald-500 border-emerald-600 text-white shadow-xs" : "bg-white border-emerald-200 text-emerald-800 hover:bg-emerald-50"}">${isSeen ? "✅ 🌱 認識／見過了" : "🌱 認識／見過了"}</button>
            <button id="btn-plt-wish" type="button" class="sanrio-btn py-1.5 px-2 rounded-xl border-2 text-xs font-black transition-all ${isWish ? "bg-amber-400 border-amber-500 text-amber-950 shadow-xs" : "bg-white border-amber-200 text-amber-800 hover:bg-amber-50"}">${isWish ? "⭐ 🌼 好想種種看" : "🌼 好想種種看"}</button>
          </div>

          <div class="p-2.5 rounded-2xl bg-white border-2 border-emerald-200/80 text-left space-y-1">
            <div class="flex items-center justify-between gap-2">
              <div class="text-[11px] font-black text-emerald-800">💡 植物小秘密</div>
              <button id="btn-plt-note-say" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-900 text-[11px] font-black shadow-2xs whitespace-nowrap">🔊 唸中文</button>
            </div>
            <div class="dex-detail-prose font-bold text-stone-700">${escapeHtmlSafe(item.note)}</div>
          </div>

          ${twin ? `
            <div class="p-2.5 rounded-2xl bg-amber-50/90 border-2 border-amber-200 text-left space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <div class="text-[11px] font-black text-amber-900">🔍 雙胞胎比一比：${escapeHtmlSafe(item.zh)} vs. ${escapeHtmlSafe(twin.otherName)}</div>
                ${twinTarget ? `<button id="btn-plt-twin-jump" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-amber-400 hover:bg-amber-500 text-amber-950 text-[10.5px] font-black shrink-0 shadow-2xs">去看${escapeHtmlSafe(twin.otherName)} →</button>` : `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-black shrink-0">💡 延伸知識</span>`}
              </div>
              <div class="text-xs font-bold text-stone-700 leading-snug space-y-1">
                <div><span class="text-emerald-800 font-black">▶ ${escapeHtmlSafe(item.zh)}：</span>${escapeHtmlSafe(twin.myTrait)}</div>
                <div><span class="text-rose-700 font-black">▶ ${escapeHtmlSafe(twin.otherName)}：</span>${escapeHtmlSafe(twin.otherTrait)}</div>
              </div>
            </div>` : ""}

          ${item.phraseEn ? `
            <div class="p-3 rounded-2xl bg-sky-50/90 border-2 border-sky-200 flex items-center justify-between gap-2 text-left">
              <div class="min-w-0 flex-1 space-y-0.5">
                <div class="text-[11px] font-black text-sky-800">🗣️ 生活英文這樣說：</div>
                <div class="dex-detail-phrase font-black text-stone-800 break-words">${escapeHtmlSafe(item.phraseEn)}</div>
                <div class="text-xs font-bold text-stone-500 leading-snug">${escapeHtmlSafe(item.phraseZh || "")}</div>
              </div>
              <div class="flex flex-col gap-1.5 shrink-0">
                <button id="btn-plt-phrase-say" type="button" class="sanrio-btn w-10 h-9 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-black flex items-center justify-center shadow-xs" title="正常唸例句">🔊</button>
                <button id="btn-plt-phrase-slow" type="button" class="sanrio-btn w-10 h-8 rounded-full bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black flex items-center justify-center shadow-xs" title="慢速唸例句">🐢</button>
              </div>
            </div>` : ""}

          ${compItem ? `
            <button id="btn-plt-compare" type="button" class="sanrio-btn w-full py-1.5 px-3 rounded-xl bg-pink-50 hover:bg-pink-100 border border-pink-300 text-pink-800 text-xs font-black flex items-center justify-between gap-2">
              <span>🔗 植物比一比：${escapeHtmlSafe(compItem.zh)}（${escapeHtmlSafe(compItem.en)}）</span>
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
  ov.className = "fixed inset-0 z-[9999] bg-black/55 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeGame = () => {
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (typeof onDone === "function") onDone();
  };

  const capId = (state && state.activeHero === "pochacco") ? "pochacco" : ((state && state.activeHero === "cinnamon" && (state.cinnamorollUnlocked || state.cinnamonUnlocked)) ? "cinnamon" : "purin");
  const captainVisualHtml = (typeof renderHeroLayersHtml === "function")
    ? renderHeroLayersHtml(capId, null, { compact: true })
    : `<img src="${capId === "pochacco" ? ASSETS.avatarPochacco : ASSETS.avatarPurin}" alt="小店長" class="w-full h-full object-contain sprite-cutout" />`;

  const cinName = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText("{{CIN_ZH}}") : "雲朵好友";
  const allGuests = [
    { id: "purin", name: "布丁狗", img: ASSETS.avatarPurin, cheer: "🍮 哇～就是這株！擺上溫室木花台整個香氣四溢，謝謝小店長！" },
    { id: "pochacco", name: "帕恰狗", img: ASSETS.avatarPochacco, cheer: "🐾 眼睛好利喔！一下就幫我挑對了，今天心情像陽光一樣暖！" }
  ];
  if (state && (state.cinnamorollUnlocked || state.cinnamonUnlocked)) {
    allGuests.push({ id: "cinnamon", name: cinName, img: ASSETS.avatarCinnamon, cheer: "☁️ 好溫柔的花草喔～擺在玻璃窗邊曬太陽一定超美！" });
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
            <img src="${escapeHtmlSafe(it.image)}" alt="${escapeHtmlSafe(it.zh)}" class="w-7 h-7 object-contain" style="mix-blend-mode:multiply;" />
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
    ov.innerHTML = `
      <div class="w-[92vw] max-w-[380px] rounded-3xl border-4 border-emerald-200 bg-[#FFFDF7] p-5 text-center space-y-3 shadow-2xl">
        <div class="w-16 h-16 mx-auto rounded-full bg-emerald-50 border-2 border-emerald-300 overflow-hidden"><img src="${restHost.img}" alt="${escapeHtmlSafe(restHost.name)}" class="w-full h-full object-cover" /></div>
        <div class="inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-black ${rank.cls}">${rank.badge}</div>
        <div class="text-lg font-black text-emerald-950">☕ 陽光溫室花坊休息囉！</div>
        <div class="text-sm font-bold text-stone-700 leading-relaxed">
          ${served > 0
            ? `小店長今天幫了 <strong class="text-emerald-600">${served} 位</strong>小夥伴挑到心儀花草，木花台擺得超漂亮！泡杯花草茶休息一下，下次再來開店喔！`
            : `先休息一下沒關係喔～想替溫室擺滿可愛花草時，隨時再回來開店吧！`}
        </div>
        ${shelfItems.length ? `
          <div class="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-2xl bg-[#F5E6D0] border border-[#D4A97A]">
            ${shelfItems.map(it => `<div class="w-11 h-11 rounded-xl bg-[#FFFDF7] border border-emerald-300 p-1 flex items-center justify-center"><img src="${escapeHtmlSafe(it.image)}" alt="${escapeHtmlSafe(it.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" /></div>`).join("")}
          </div>` : ""}
        <div class="space-y-2 pt-1">
          <button id="btn-flr-goto-box" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-400 text-white font-black text-sm shadow">🎁 帶著靈感去手作花草木禮盒 →</button>
          <button id="btn-flr-finish" type="button" class="sanrio-btn w-full py-2 rounded-2xl bg-emerald-100 border-2 border-emerald-300 text-emerald-900 font-black text-xs">📚 回到四季花草植物</button>
        </div>
      </div>`;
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
    const guestVisualHtml = (typeof renderHeroLayersHtml === "function")
      ? renderHeroLayersHtml(guest.id, null, { compact: true })
      : `<img src="${escapeHtmlSafe(guest.img)}" alt="${escapeHtmlSafe(guest.name)}" class="w-full h-full object-contain sprite-cutout" />`;

    const curStepFont = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStepFont === 2 ? 'data-local-font="xl"' : (curStepFont === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStepFont === 2 ? "A++" : (curStepFont === 1 ? "A+ 大" : "A+");
    const fontBtnCls = curStepFont > 0 ? "bg-emerald-500 text-white border-emerald-600" : "bg-white text-emerald-900 border-emerald-300";

    const enDisplayHtml = (!listeningMode || peekRevealed || solved)
      ? `<span class="text-emerald-700 font-black">${escapeHtmlSafe(target.en)}</span>`
      : `<span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-black">🎧 聽力模式（點「聽英文」猜猜看！）</span>`;

    const modeBadgeHtml = currentMode === "twin"
      ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-black">🔍 雙胞胎抓包挑戰</span>`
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
        <div class="p-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
          <!-- 3-Layer Sunlit Greenhouse Stage + Attached Wooden 5-Pot Shelf -->
          <div class="rounded-2xl overflow-hidden shadow-sm">
            <div class="relative w-full aspect-[16/8.1] overflow-hidden border-2 border-emerald-200/90 rounded-t-2xl bg-[#F5F9F0] select-none">
              <!-- Layer 1: Sunlit Greenhouse Background + Seasonal Tint -->
              <img src="./assets/images/pokedex3/plant_greenhouse_bg.webp" alt="陽光玻璃溫室花坊" class="absolute inset-0 w-full h-full object-cover object-center" />
              <div class="absolute inset-0 pointer-events-none" style="background:${atm.tint};"></div>
              <div class="absolute top-2 left-[36%] right-[16%] z-10 flex justify-between pointer-events-none text-xs opacity-80">
                <span class="truck-fairy-twinkle">${atm.particle}</span>
                <span class="truck-fairy-twinkle" style="animation-delay:0.5s;">${atm.particle}</span>
                <span class="truck-fairy-twinkle" style="animation-delay:1.0s;">${atm.particle}</span>
              </div>

              <!-- Rank Badge -->
              <div class="absolute top-1.5 left-1.5 z-30 px-2 py-0.5 rounded-full border text-[10px] font-black shadow-2xs ${rank.cls}">${rank.badge}</div>
              ${rank.tier >= 3 ? `<div class="absolute top-1.5 right-1.5 z-30 px-2 py-0.5 rounded-full bg-amber-400/95 border border-white text-amber-950 text-[10px] font-black shadow">👑 五星花坊</div>` : ""}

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
                    <img src="${escapeHtmlSafe(target.image)}" alt="${escapeHtmlSafe(target.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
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
              <button id="btn-flr-listen-toggle" type="button" class="sanrio-btn px-2 py-0.5 rounded-full border text-[10.5px] font-black ${listeningMode ? "bg-indigo-500 text-white border-indigo-600" : "bg-stone-100 text-stone-600 border-stone-300"}">🎧 聽力挑戰</button>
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
              <button id="btn-flr-say-ask" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-black">🔊 唸題目</button>
              <button id="btn-flr-say-en" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#EFF7FC] hover:bg-[#E1F1FA] border border-[#BBD9EC] text-[#1F5373] text-xs font-black">🔊 聽英文</button>
              <button id="btn-flr-say-slow" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-900 text-xs font-black">🐢 慢速聽</button>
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
                  <button id="btn-flr-sensory" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[11px] font-black shrink-0">${escapeHtmlSafe(target.sensoryAction.btnLabel || "👆 試試互動")}</button>
                </div>` : ""}
              <button id="btn-flr-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-sm shadow">下一位客人 →</button>
            </div>` : (hintFeedback ? `
            <div class="px-3 py-2 rounded-2xl bg-amber-50 border-2 border-amber-300 text-xs font-black text-amber-900 text-center">
              ${escapeHtmlSafe(hintFeedback)}
            </div>` : "")}

          <!-- 2x2 Large Choice Cards (v6.28.1 Plan A enlarged art & crisp big Chinese label) -->
          <div class="grid grid-cols-2 gap-2.5">
            ${currentChoices.map(c => {
              const isTarget = c.id === target.id;
              const ring = solved && isTarget ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-300" : "border-emerald-200 bg-[#FFFDF7] hover:border-emerald-400";
              return `
                <button type="button" data-flr-choice="${escapeHtmlSafe(c.id)}" ${solved ? "disabled" : ""} class="flr-choice-btn sanrio-btn p-2 rounded-2xl border-2 ${ring} flex flex-col items-center gap-1 shadow-2xs transition">
                  <div class="w-28 h-28 sm:w-32 sm:h-32 rounded-xl bg-[#FFFDF7] flex items-center justify-center overflow-hidden">
                    <img src="${escapeHtmlSafe(c.image)}" alt="${escapeHtmlSafe(c.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;filter:brightness(1.03) contrast(1.02);" />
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
  ov.className = "fixed inset-0 z-[9999] bg-black/55 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeStudio = () => {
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
              <img src="./assets/images/pokedex3/plant_giftbox_bg.webp" alt="手作三格木禮盒" class="absolute inset-0 w-full h-full object-cover object-center" />
              <div class="absolute inset-[18%_17%_15%_17%] rounded-xl pointer-events-none" style="background:${lt.tint};"></div>
              <div class="absolute inset-[23%_19%_17%_19%] grid grid-cols-3 gap-1.5 items-center">
                ${resultItems.map(it => {
                  const cf = getCraftForm(it);
                  return `
                    <div class="h-full rounded-xl bg-[#FFFDF7] border border-[#DFC6A5]/80 p-1 flex flex-col items-center justify-between text-center shadow-2xs">
                      <div class="w-full flex-1 flex items-center justify-center overflow-hidden">
                        <img src="${escapeHtmlSafe(it.image)}" alt="${escapeHtmlSafe(it.zh)}" class="max-w-full max-h-full object-contain" style="mix-blend-mode:multiply;filter:brightness(1.04) contrast(1.02);-webkit-mask-image:radial-gradient(ellipse 76% 76% at 50% 50%, #000 66%, transparent 100%);mask-image:radial-gradient(ellipse 76% 76% at 50% 50%, #000 66%, transparent 100%);" />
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
                <button type="button" data-box-liner="${k}" class="box-liner-btn sanrio-btn px-2.5 py-1 rounded-full text-[11px] font-black border ${linerStyle === k ? "bg-[#6B4220] text-white border-[#6B4220]" : "bg-white text-stone-700 border-stone-300"}">${v.label}</button>`).join("")}
            </div>

            <div class="p-2.5 rounded-2xl bg-white border-2 border-[#EED3B1] text-xs font-bold text-stone-700 leading-relaxed text-center">
              ${escapeHtmlSafe(ev.summary)}
            </div>

            <!-- Gift Delivery Mini-Theater -->
            ${giftedRecipient ? `
              <div class="p-3 rounded-2xl bg-gradient-to-r from-pink-50 via-amber-50 to-emerald-50 border-2 border-pink-300 flex items-center gap-2.5 shadow-xs">
                <div class="w-12 h-12 rounded-full bg-white border-2 border-pink-300 overflow-hidden shrink-0">
                  <img src="${giftedRecipient.img}" alt="${escapeHtmlSafe(giftedRecipient.name)}" class="w-full h-full object-cover" />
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
                      <img src="${r.img}" alt="${escapeHtmlSafe(r.name)}" class="w-5 h-5 rounded-full bg-white object-cover" />
                      <span>送給${escapeHtmlSafe(r.name)}</span>
                    </button>`).join("")}
                </div>
              </div>`}

            <div class="grid grid-cols-2 gap-2 pt-0.5">
              <button id="btn-box-again" type="button" class="sanrio-btn py-2 rounded-2xl bg-pink-100 hover:bg-pink-200 border-2 border-pink-300 text-pink-900 text-xs font-black shadow-2xs">🎁 再配一盒新禮盒</button>
              <button id="btn-box-back" type="button" class="sanrio-btn py-2 rounded-2xl bg-emerald-100 border-2 border-emerald-300 text-emerald-900 text-xs font-black">📚 回圖鑑</button>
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
    const shown = filterCat === "all" ? allPlt : allPlt.filter(x => x.category === filterCat);
    const cats = [
      { id: "all", lbl: `全部 (${allPlt.length})` },
      { id: "seasonal_flowers", lbl: "🌸 四季花朵" },
      { id: "aromatic_herbs", lbl: "🌿 香氛草本" },
      { id: "campus_wonders", lbl: "🍀 校園奧秘" }
    ];

    ov.innerHTML = `
      <div ${fontAttr} class="dex-detail-card w-[95vw] max-w-[420px] max-h-[94dvh] flex flex-col rounded-3xl border-4 border-[#DFB98C] shadow-2xl overflow-hidden" style="background:#FFFBF3;">
        <!-- Warm Storybook Header -->
        <div class="px-3 py-2 bg-gradient-to-r from-[#F9E4C8] via-[#FCE7F3] to-[#F9E4C8] border-b-2 border-dashed border-[#D8AC7A] flex items-center justify-between gap-1.5 shrink-0">
          <span class="text-sm font-black text-[#6B4220] truncate">🎁 手作花草木禮盒</span>
          <div class="flex items-center gap-1 shrink-0">
            <button id="btn-box-font" type="button" class="sanrio-btn px-2 py-1 rounded-full bg-white border border-[#D8AC7A] text-[11px] font-black text-[#6B4220]">${fontLbl}</button>
            <button id="btn-box-close" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border-2 border-[#D8AC7A] text-xs font-black text-[#6B4220]">關閉 ×</button>
          </div>
        </div>

        <div class="p-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
          <!-- Inspiration Wish -->
          <div class="p-2.5 rounded-2xl bg-pink-50/90 border-2 border-pink-200 flex items-center justify-between gap-2">
            <div class="text-xs font-bold text-pink-950 leading-snug">
              <span class="font-black text-pink-700">${wish.icon} 靈感許願：</span>${escapeHtmlSafe(wish.text)}
            </div>
            <button id="btn-box-wish" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-pink-300 text-[11px] font-black text-pink-800 shrink-0">換靈感</button>
          </div>

          <!-- Safety Guard Instant Bubble (姑婆芋 / 仙人掌) -->
          ${safetyAlert ? `
            <div class="p-2.5 rounded-2xl bg-amber-50 border-2 border-amber-400 flex items-center gap-2 shadow-2xs">
              <div class="w-9 h-9 rounded-full bg-white border border-amber-300 overflow-hidden shrink-0">
                <img src="${ASSETS.avatarPochacco}" alt="安全小警衛" class="w-full h-full object-cover" />
              </div>
              <div class="text-xs font-black text-amber-950 leading-snug flex-1">${escapeHtmlSafe(safetyAlert)}</div>
            </div>` : ""}

          <!-- 3 Selected Slots + Pack CTA -->
          <div class="p-2.5 rounded-2xl bg-[#F8ECDC] border-2 border-[#DFB98C] flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5">
              ${[0, 1, 2].map(i => {
                const pid = selectedIds[i];
                const it = pid ? allPlt.find(x => x.id === pid) : null;
                if (it) {
                  return `
                    <button type="button" data-box-rm="${escapeHtmlSafe(it.id)}" class="box-rm-btn relative w-12 h-12 rounded-xl bg-[#FFFDF7] border-2 border-pink-400 p-1 flex items-center justify-center shadow-2xs" title="點擊取消 ${escapeHtmlSafe(it.zh)}">
                      <img src="${escapeHtmlSafe(it.image)}" alt="${escapeHtmlSafe(it.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
                      <span class="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center">×</span>
                    </button>`;
                }
                return `<div class="w-12 h-12 rounded-xl bg-[#FFFDF7] border-2 border-dashed border-[#C79B6B] flex items-center justify-center text-sm text-[#B68452]">🌱</div>`;
              }).join("")}
            </div>
            <button id="btn-box-pack" type="button" ${selectedIds.length < 3 ? "disabled" : ""} class="sanrio-btn px-3.5 py-2 rounded-2xl font-black text-xs shadow ${selectedIds.length === 3 ? "bg-gradient-to-r from-pink-100 to-amber-100 hover:from-pink-200 hover:to-amber-200 border-2 border-pink-300 text-pink-900" : "bg-stone-200 text-stone-400 cursor-not-allowed"}">🎁 裝進木禮盒 (${selectedIds.length}/3)</button>
          </div>

          <!-- Category Filter -->
          <div class="flex flex-wrap gap-1.5">
            ${cats.map(c => `<button type="button" data-box-cat="${c.id}" class="box-cat-btn px-2.5 py-1 rounded-full text-[11px] font-black border ${filterCat === c.id ? "bg-pink-100 text-pink-900 border-pink-300 shadow-2xs" : "bg-white text-stone-700 border-[#DFB98C]"}">${c.lbl}</button>`).join("")}
          </div>

          <!-- Seamless #FFFDF7 Plant Grid -->
          <div class="grid grid-cols-3 gap-2">
            ${shown.map(it => {
              const picked = selectedIds.includes(it.id);
              const cf = getCraftForm(it);
              return `
                <button type="button" data-box-pick="${escapeHtmlSafe(it.id)}" class="box-pick-btn sanrio-btn relative p-1.5 rounded-2xl bg-[#FFFDF7] border-2 ${picked ? "border-pink-500 ring-2 ring-pink-200" : "border-[#E9D5B5] hover:border-pink-300"} flex flex-col items-center gap-1 shadow-2xs">
                  ${picked ? `<span class="absolute top-1 right-1 w-5 h-5 rounded-md bg-emerald-500 text-white text-[11px] font-black flex items-center justify-center shadow-2xs">✓</span>` : ""}
                  <div class="w-full aspect-square rounded-xl bg-[#FFFDF7] flex items-center justify-center p-1 overflow-hidden">
                    <img src="${escapeHtmlSafe(it.image)}" alt="${escapeHtmlSafe(it.zh)}" loading="lazy" class="w-full h-full object-contain" style="mix-blend-mode:multiply;filter:brightness(1.04) contrast(1.02);-webkit-mask-image:radial-gradient(ellipse 76% 76% at 50% 50%, #000 66%, transparent 100%);mask-image:radial-gradient(ellipse 76% 76% at 50% 50%, #000 66%, transparent 100%);" />
                  </div>
                  <div class="text-[11px] font-black text-stone-800 leading-tight truncate w-full text-center">${escapeHtmlSafe(it.zh)}</div>
                  <div class="text-[9px] font-bold text-stone-500 leading-none">${cf.icon} ${cf.label}</div>
                </button>`;
            }).join("")}
          </div>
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
  const oldOv = document.getElementById("plant-press-overlay");
  if (oldOv) oldOv.remove();

  const ov = document.createElement("div");
  ov.id = "plant-press-overlay";
  ov.className = "fixed inset-0 z-[9999] bg-black/55 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closePress = () => {
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (typeof onDone === "function") onDone();
  };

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
  let gentleHint = "";
  let phase = "match"; // "match" | "pressing" | "postcard"
  let paperKey = "ivory";
  let sealKey = "sakura";
  let chosenTargetId = "far_friend";
  let mailedTarget = null;

  const dealNewRound = () => {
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
    matched = {};
    selectedSlipId = null;
    selectedPlantId = chosen[0] ? chosen[0].id : null;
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
      const nextPlant = roundPlants.find(p => !matched[p.id]);
      selectedPlantId = nextPlant ? nextPlant.id : null;
      gentleHint = "";
      render();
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
      ov.innerHTML = `
        <div class="w-[88vw] max-w-[340px] rounded-3xl border-4 border-[#DFB98C] bg-[#FFFDF7] p-6 text-center space-y-3 shadow-2xl">
          <div class="text-4xl animate-bounce">🌸📖✨</div>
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
              <img src="./assets/images/icon_mail_new.webp" alt="" class="w-5 h-5 object-contain" />
              <span>復古植物押花明信片</span>
            </span>
            <button id="btn-prs-close" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-white border-2 border-[#DFB98C] text-xs font-black text-[#5C3A1E]">關閉 ×</button>
          </div>
          <div class="p-3.5 overflow-y-auto overscroll-contain space-y-3 flex-1" style="touch-action:pan-y;">
            <!-- Vintage Hand-Drawn 3-Slot Botanical Pressed-Flower Postcard (v6.28.0: seamless multiply + italic serif EN + crisp ZH) -->
            <div class="space-y-2">
              <div class="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-md border-2 border-[#D9B181] select-none bg-[#FFFDF7]">
                <img src="./assets/images/pokedex3/plant_postcard_bg.webp" alt="復古植物押花明信片" class="absolute inset-0 w-full h-full object-cover object-center" />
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
                        <img src="${escapeHtmlSafe(p.image)}" alt="${escapeHtmlSafe(p.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;filter:brightness(1.04) contrast(1.03);-webkit-mask-image:radial-gradient(ellipse 72% 72% at 50% 50%, #000 62%, transparent 100%);mask-image:radial-gradient(ellipse 72% 72% at 50% 50%, #000 62%, transparent 100%);" />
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
                <button id="btn-prs-say-en" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-[#EFF7FC] hover:bg-[#E1F1FA] border border-[#BBD9EC] text-[#1F5373] text-[13px] font-black shrink-0">🔊 聽三株英文</button>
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
                  ? `<div class="w-12 h-12 rounded-full bg-white border-2 border-[#E99CB3] overflow-hidden shrink-0"><img src="${mailedTarget.img}" alt="${escapeHtmlSafe(mailedTarget.name)}" class="w-full h-full object-cover" /></div>`
                  : `<div class="w-12 h-12 rounded-full bg-white border-2 border-[#E99CB3] flex items-center justify-center text-2xl shrink-0">🕊️</div>`}
                <div class="text-sm font-bold text-stone-800 leading-relaxed flex-1">
                  ${escapeHtmlSafe(getMailReplyText(mailedTarget, roundPlants))}
                </div>
              </div>` : `
              <div class="p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#EED3B1] space-y-2.5">
                <div class="text-sm font-black text-center text-[#5C3A1E] flex items-center justify-center gap-1.5">
                  <img src="./assets/images/icon_mail_new.webp" alt="" class="w-5 h-5 object-contain" />
                  <span>選擇收件人，寄出押花明信片</span>
                </div>
                <div class="grid grid-cols-2 gap-2">
                  ${mailTargets.map(t => `
                    <button type="button" data-prs-to="${t.id}" class="prs-to-btn sanrio-btn py-2.5 px-2.5 rounded-2xl text-sm font-black border-2 flex items-center justify-center gap-1.5 ${chosenTargetId === t.id ? "bg-[#FDE2EA] text-[#8E2A4A] border-[#E495AE] shadow-2xs" : "bg-white text-stone-800 border-[#EAD4B6] hover:bg-amber-50/60"}">
                      ${t.img ? `<img src="${t.img}" alt="" class="w-6 h-6 rounded-full object-cover shrink-0" />` : `<span>${t.icon}</span>`}
                      <span class="truncate">${escapeHtmlSafe(t.name)}</span>
                    </button>`).join("")}
                </div>
                <button id="btn-prs-send" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] text-[15px] font-black shadow-xs flex items-center justify-center gap-1.5">
                  <img src="./assets/images/icon_mail_new.webp" alt="" class="w-5 h-5 object-contain" />
                  <span>投進星光郵筒・寄出明信片！</span>
                </button>
              </div>`}

            <div class="grid grid-cols-2 gap-2">
              <button id="btn-prs-again" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-[#FFFDF9] hover:bg-amber-50/70 border-2 border-[#DFB98C] text-[#5C3A1E] text-sm font-black">🔄 再做一張新押花</button>
              <button id="btn-prs-back" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-[#FFFDF9] hover:bg-emerald-50/70 border-2 border-[#BEE0CE] text-[#225840] text-sm font-black">📚 回圖鑑</button>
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
      { id: "all", lbl: "🎲 隨機" },
      { id: "seasonal_flowers", lbl: "🌸 花朵" },
      { id: "aromatic_herbs", lbl: "🌿 草本" },
      { id: "campus_wonders", lbl: "🍀 校園" }
    ];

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
          <div class="flex items-center justify-between gap-1">
            <div class="flex items-center gap-1 flex-wrap">
              ${themeCats.map(c => `<button type="button" data-prs-cat="${c.id}" class="prs-cat-btn px-2 py-1 rounded-full text-xs font-black border ${catFilter === c.id ? "bg-[#FDECC8] text-[#7A4B0E] border-[#DFAC5B]" : "bg-white text-stone-700 border-[#DFB98C]"}">${c.lbl}</button>`).join("")}
            </div>
            <button id="btn-prs-reroll" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-white hover:bg-amber-50 border border-[#DFB98C] text-xs font-black text-[#6B4220]">🔄 換三株</button>
          </div>

          <div class="px-2.5 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#ECD6B5] text-xs sm:text-[13px] font-black text-[#6B4220] text-center">
            ${allMatched ? "✨ 三張特徵全部配對成功！快按下「製作押花」吧！" : "👆 看上方亮起來的植物，直接點下方對應的「特徵紙條」就貼上！"}
          </div>

          <!-- Top 3 Plant Specimen Cards -->
          <div class="grid grid-cols-3 gap-2">
            ${roundPlants.map(p => {
              const mSlip = matched[p.id];
              const isSel = selectedPlantId === p.id;
              return `
                <button type="button" data-prs-plant="${escapeHtmlSafe(p.id)}" ${mSlip ? "disabled" : ""} class="prs-plant-btn sanrio-btn relative p-1.5 rounded-2xl bg-[#FFFDF7] border-2 ${mSlip ? "border-[#84C9A8] bg-emerald-50/40" : (isSel ? "border-[#E37A96] ring-2 ring-[#F9C6D4]" : "border-[#DFB98C] hover:border-amber-500 opacity-85")} flex flex-col items-center gap-1 shadow-2xs">
                  ${mSlip ? `<span class="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#34A877] text-white text-[11px] font-black flex items-center justify-center shadow-2xs">✓</span>` : ""}
                  <div class="w-full aspect-square rounded-xl bg-[#FFFDF7] flex items-center justify-center p-1 overflow-hidden">
                    <img src="${escapeHtmlSafe(p.image)}" alt="植物標本" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
                  </div>
                  ${mSlip
                    ? `<div class="w-full px-1 py-1 rounded-lg bg-[#E4F7ED] border border-[#9FD7BA] text-xs sm:text-[13px] font-black text-[#1E5D46] leading-tight truncate">${escapeHtmlSafe(p.zh)}</div>`
                    : `<div class="w-full px-1 py-1 rounded-lg border border-dashed ${isSel ? "border-[#E37A96] bg-[#FFF0F4] text-[#9E3554]" : "border-[#C79B6B] bg-[#FAF1E4] text-[#8E6236]"} text-xs font-black leading-tight">${isSel ? "👇 選紙條" : "點我切換"}</div>`}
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
                <button type="button" data-prs-slip="${escapeHtmlSafe(s.id)}" ${used ? "disabled" : ""} class="prs-slip-btn sanrio-btn w-full px-3 py-2 rounded-2xl border-2 text-left flex items-center justify-between gap-2 transition ${used ? "bg-emerald-50/70 border-[#A6D8BE] text-[#266047] opacity-65" : (isSel ? "bg-[#FFF0F4] border-[#E37A96] text-[#8E2A4A] ring-2 ring-[#F9C6D4]" : "bg-[#FAF0DF] border-[#D8B282] text-[#5C3A1E] hover:border-amber-500")}">
                  <div class="min-w-0 flex-1">
                    <div class="text-[13.5px] sm:text-sm font-black leading-snug">${escapeHtmlSafe(parts.main)}</div>
                    ${parts.sub ? `<div class="text-xs font-bold ${used ? "text-[#3B7D60]" : "text-[#8A623C]"} mt-0.5">${escapeHtmlSafe(parts.sub)}</div>` : ""}
                  </div>
                  <span class="text-xs font-black shrink-0">${used ? "✅ 已貼" : (isSel ? "📌 已選" : "貼上")}</span>
                </button>`;
            }).join("")}
          </div>

          <!-- Press Action CTA -->
          <button id="btn-prs-make" type="button" ${allMatched ? "" : "disabled"} class="sanrio-btn w-full py-2.5 rounded-2xl font-black text-sm shadow-xs transition ${allMatched ? "bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C]" : "bg-stone-200 text-stone-400 cursor-not-allowed"}">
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
        if (matched[pid]) return;
        SFX.click();
        if (selectedSlipId) {
          tryMatch(pid, selectedSlipId);
        } else {
          selectedPlantId = (selectedPlantId === pid) ? null : pid;
          render();
        }
      };
    });
    const makeBtn = ov.querySelector("#btn-prs-make");
    if (makeBtn) makeBtn.onclick = () => {
      if (!allMatched) return;
      SFX.win();
      phase = "pressing";
      render();
      setTimeout(() => {
        phase = "postcard";
        if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.55 } });
        render();
      }, 600);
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

  const existing = document.getElementById("animal-pokedex-overlay");
  if (existing) existing.remove();

  const ov = document.createElement("div");
  ov.id = "animal-pokedex-overlay";
  ov.className = "fixed inset-0 z-[95] flex items-center justify-center p-2.5 bg-black/55 backdrop-blur-xs";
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

  const closeModalFn = (fromPopstate = false) => {
    window.removeEventListener("keydown", onKeyDown);
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
    window._closeAnimalPokedexModal = null;
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (pushedHistory && !fromPopstate) {
      pushedHistory = false;
      try { if (history.state && history.state.animalModal) history.back(); } catch (e) {}
    }
    if (typeof onUpdated === "function") onUpdated();
  };
  window._closeAnimalPokedexModal = closeModalFn;

  const checkMilestoneCelebration = (beforeCount, afterCount) => {
    const thresholds = [8, 18, 30];
    const hit = thresholds.find(t => beforeCount < t && afterCount >= t);
    if (!hit) return;
    const ms = getAnimalMilestoneInfo(afterCount);
    if (typeof SFX.win === "function") SFX.win();
    if (typeof confetti === "function") confetti({ particleCount: 90, spread: 80, origin: { y: 0.55 } });
    showModal("🎉 野生動物圖鑑新里程碑！", `
      <div class="p-3 text-center space-y-2.5">
        <div class="text-4xl">🏅</div>
        <div class="text-base font-black text-teal-900">${escapeHtmlSafe(ms.title)}</div>
        <div class="text-xs font-bold text-stone-600 leading-relaxed">${escapeHtmlSafe(ms.message)}</div>
        <div class="text-[11px] font-black text-amber-700">已認識 ${afterCount} / ${allAni.length} 位台灣野生動物好朋友！</div>
      </div>
    `, false, { lockClose: true, closeLabel: "太棒了！" });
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
    const fontBtnCls = curStep > 0 ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-amber-50 text-amber-900 border-amber-300";

    ov.innerHTML = `
      <div id="animal-card" ${fontAttr} class="dex-detail-card w-[94vw] max-w-[390px] sm:max-w-[430px] max-h-[93dvh] flex flex-col rounded-3xl border-4 ${nightGlow ? "border-amber-400" : "border-teal-200"} shadow-2xl overflow-hidden" style="background:#FFFDF7;">
        <div class="px-3.5 pt-3 pb-1.5 flex items-center justify-between gap-1.5 shrink-0">
          <div class="flex items-center gap-1 flex-wrap min-w-0">
            <span class="px-2 py-0.5 rounded-full bg-teal-600 text-white text-[10.5px] font-black whitespace-nowrap">${hab.icon} ${escapeHtmlSafe(hab.shortLabel)}</span>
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
            <button id="btn-ani-tap" type="button" title="點插畫互動（連點 3 下有小彩蛋！）" class="relative w-[198px] h-[198px] sm:w-[214px] sm:h-[214px] rounded-2xl border-3 ${nightGlow ? "border-amber-300 shadow-md" : "border-teal-100 shadow-sm"} bg-[#FFFDF7] overflow-hidden flex items-center justify-center active:scale-95 transition-transform">
              <img id="ani-card-img" src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" decoding="async" class="w-full h-full object-contain" />
            </button>
            <div class="text-[10.5px] font-bold text-stone-400 mt-1">👆 輕點動物插畫看牠的小動作！</div>
            <div id="ani-toast-slot" class="${toastMsg ? "mt-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-50 via-teal-50 to-sky-50 border border-teal-300 text-teal-950 text-[11.5px] font-black text-center leading-snug" : "hidden"}">${toastIcon ? `<span class="mr-1">${escapeHtmlSafe(toastIcon)}</span>` : ""}${escapeHtmlSafe(toastMsg)}</div>
          </div>

          <div class="space-y-1.5 pt-0.5">
            <div class="flex items-baseline justify-between gap-2 flex-wrap">
              <div class="dex-detail-en font-black text-stone-800 leading-tight">${escapeHtmlSafe(item.zh)}</div>
              <div class="dex-detail-zh font-bold text-stone-500">${escapeHtmlSafe(item.en)}</div>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              <button id="btn-ani-say-zh" type="button" class="sanrio-btn py-1.5 px-2.5 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-black shadow-xs whitespace-nowrap">🔊 聽小故事（中文）</button>
              <button id="btn-ani-say-en" type="button" class="sanrio-btn py-1.5 px-2.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-black shadow-xs whitespace-nowrap">🔊 英文名稱</button>
            </div>
          </div>

          <div class="p-2.5 rounded-2xl bg-sky-50/80 border border-sky-200 text-[11.5px] font-bold text-sky-950 flex items-start justify-between gap-1.5">
            <div class="flex items-start gap-1.5 min-w-0">
              <span class="shrink-0">📍</span>
              <span><strong class="font-black">台灣常見地點：</strong>${escapeHtmlSafe(item.spotHint)}（${escapeHtmlSafe(item.dayNightLabel)}）</span>
            </div>
            <button id="btn-ani-say-spot" type="button" title="唸地點" class="sanrio-btn shrink-0 px-2 py-0.5 rounded-full bg-white border border-sky-300 text-sky-800 text-[10px] font-black">🔊</button>
          </div>

          <div class="p-3 rounded-2xl bg-white border-2 border-amber-100 dex-detail-prose font-bold text-stone-700">
            ${escapeHtmlSafe(item.story)}
          </div>

          ${item.nightWhisper ? `
            <div class="p-2.5 rounded-2xl ${nightGlow ? "bg-indigo-950 text-amber-100 border-2 border-amber-400" : "bg-indigo-50 text-indigo-950 border border-indigo-200"} text-xs font-bold leading-relaxed flex items-start justify-between gap-2">
              <span class="min-w-0">${escapeHtmlSafe(item.nightWhisper)}</span>
              <button id="btn-ani-say-night" type="button" title="唸夜行悄悄話" class="sanrio-btn shrink-0 px-2 py-0.5 rounded-full bg-white/90 border border-indigo-300 text-indigo-900 text-[10px] font-black">🔊</button>
            </div>` : ""}

          <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-950 leading-relaxed">
            <div class="flex items-center justify-between gap-2 mb-0.5">
              <span class="font-black text-emerald-800">🤝 溫柔相處守則</span>
              <button id="btn-ani-say-rule" type="button" title="唸溫柔相處守則" class="sanrio-btn shrink-0 px-2 py-0.5 rounded-full bg-white border border-emerald-300 text-emerald-800 text-[10px] font-black">🔊 點我唸</button>
            </div>
            <div>${escapeHtmlSafe(item.gentleRule)}</div>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-0.5">
            <button id="btn-ani-seen" type="button" class="sanrio-btn py-2 px-2 rounded-xl border-2 text-xs font-black ${isSeen ? "bg-teal-500 text-white border-teal-600" : "bg-white text-teal-900 border-teal-300"}">${isSeen ? "🐾 已認識牠了 ✓" : "🐾 蓋章：認識牠了"}</button>
            <button id="btn-ani-wish" type="button" class="sanrio-btn py-2 px-2 rounded-xl border-2 text-xs font-black ${isWish ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-white text-amber-900 border-amber-300"}">${isWish ? "⭐ 想親眼看看 ✓" : "⭐ 想親眼看看"}</button>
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
  zov.className = "fixed inset-0 z-[99] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3";
  const borderCls = opts.accentBorder || "border-teal-300";
  const btnGrad = opts.btnGrad || "from-teal-500 to-emerald-500";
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
          <img src="${escapeHtmlSafe(opts.image || "")}" alt="${escapeHtmlSafe(opts.zh || "")}" class="w-full h-full object-contain" />
        </div>
        ${opts.badgeHtml ? `<div class="flex items-center justify-center flex-wrap gap-1.5">${opts.badgeHtml}</div>` : ""}
      </div>

      ${unlocked ? `
        <div class="p-3 rounded-2xl bg-white border border-stone-200/90 space-y-2 shadow-2xs">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-black text-teal-900">📖 生態與知識小故事</span>
            <button id="btn-pzoom-say" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-gradient-to-r ${btnGrad} text-white text-[11px] font-black shadow-2xs">🔊 唸故事給我聽</button>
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
          <button id="btn-pzoom-say-name" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-white border border-amber-300 text-amber-900 text-xs font-black shadow-2xs">🔊 唸名字</button>
        </div>
      `}

      <button id="btn-pzoom-back" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r ${btnGrad} text-white font-black text-sm shadow-sm">${escapeHtmlSafe(opts.backLabel || "返回遊戲")}</button>
    </div>`;

  document.body.appendChild(zov);

  const closeZoom = () => {
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
    zov.remove();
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

  const ov = document.createElement("div");
  ov.className = "fixed inset-0 z-[96] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2.5";
  document.body.appendChild(ov);

  const closeGame = () => {
    clearTimers();
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
    ov.remove();
    if (typeof onBack === "function") onBack();
  };

  const render = () => {
    if (idx >= deck.length) {
      if (!pass.badges.includes("habitat_helper")) { pass.badges.push("habitat_helper"); saveState(); }
      if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.65 } });
      const buddy = buddyPool[buddyIdx % buddyPool.length];
      ov.innerHTML = `
        <div class="w-[92vw] max-w-[400px] rounded-3xl border-4 border-teal-300 bg-[#FFFDF7] p-5 text-center space-y-3 shadow-2xl">
          <div class="flex justify-center">
            <img src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-24 w-auto object-contain sky-buddy-idle" />
          </div>
          <div class="text-xl font-black text-teal-950">🎉 本趟生態護送任務完成！</div>
          <p class="text-sm font-bold text-stone-700 leading-relaxed">太棒了！你和${escapeHtmlSafe(buddy.name)}一起搭著專車走遍高山、淺山、溪流與海洋，把 5 隻台灣小動物全都平安送回家囉！</p>
          <div class="flex flex-col gap-2 pt-1">
            <button id="btn-hab-again" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-black text-sm shadow-sm">🐾 再送 5 隻小動物回家</button>
            <button id="btn-hab-done" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-white border-2 border-teal-200 text-teal-900 font-black text-sm">📚 回到動物圖鑑</button>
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
            <button id="btn-hab-font" type="button" class="sanrio-btn px-2 h-7 rounded-full border text-[11px] font-black whitespace-nowrap ${habFontStep > 0 ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-amber-50 text-amber-900 border-amber-300"}">${habFontStep === 2 ? "A++" : (habFontStep === 1 ? "A+ 大" : "A+")}</button>
            <button id="btn-hab-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-stone-200 text-stone-500 text-xs font-black">✕</button>
          </div>
        </div>

        <!-- 上方大舞台：4:5 台灣山海四層生態底圖＋透明專車護送動畫 -->
        <div id="ani-habitat-stage" class="relative w-full h-[50dvh] min-h-[320px] max-h-[460px] rounded-2xl overflow-hidden border-2 border-teal-200 shadow-inner bg-emerald-50 select-none">
          <img src="./assets/images/pokedex4/animal_habitat_bg.webp?v=6.16.6" alt="台灣山海生態地圖" class="w-full h-full object-cover object-center" />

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
                <img src="${escapeHtmlSafe(veh.img)}" alt="${escapeHtmlSafe(veh.name)}" class="w-16 h-16 sm:w-[72px] sm:h-[72px] object-contain sky-fly-glow" />
                <img src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="w-7 h-7 rounded-full border-2 border-white bg-white shadow-md object-cover absolute -top-1.5 -right-1.5" />
                ${phase !== "landed" ? `
                  <div class="w-7 h-7 rounded-full bg-amber-100 border-2 border-amber-400 shadow-md overflow-hidden flex items-center justify-center absolute -bottom-1 -left-2">
                    <img src="${escapeHtmlSafe(card.image)}" alt="" class="w-full h-full object-contain" />
                  </div>` : ""}
              </div>
              ${phase === "landed" ? `
                <button id="btn-hab-zoom-landed" type="button" title="點我看大圖與小故事" class="pointer-events-auto cursor-pointer relative sky-parcel-pop w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-2xl border-2 border-amber-300 bg-[#FFFDF7] shadow-lg overflow-hidden p-0.5 flex items-center justify-center shrink-0 active:scale-95 transition-transform">
                  <img src="${escapeHtmlSafe(card.image)}" alt="${escapeHtmlSafe(card.zh)}" class="w-full h-full object-contain" />
                  <span class="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-white/95 border border-teal-200 text-[9px] flex items-center justify-center shadow-2xs">🔍</span>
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
              <img src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-12 sm:h-14 w-auto object-contain ${!showVehicle ? "sky-buddy-idle" : ""}" />
            </div>
            <div class="min-w-0 flex-1 space-y-1.5">
              <div class="${habFontStep === 2 ? "text-[17px] sm:text-lg" : (habFontStep === 1 ? "text-[15.5px] sm:text-[17px]" : "text-sm sm:text-[15px]")} font-black ${solved ? "text-emerald-950" : "text-stone-800"} leading-snug">${escapeHtmlSafe(bubbleText)}</div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <button id="btn-hab-say-fb" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-white border border-teal-300 text-teal-900 text-[11px] font-black">🔊 唸給我聽</button>
                ${solved ? `<span class="text-[11px] font-black text-emerald-700">✨ 已平安到家！</span>` : ""}
              </div>
            </div>
          </div>

          <div class="col-span-4 flex items-center justify-center border-l border-teal-100 pl-2">
            <button id="btn-hab-zoom-card" type="button" title="點我看大圖" class="relative cursor-pointer w-24 h-24 sm:w-[104px] sm:h-[104px] rounded-2xl bg-[#FFFDF7] border-2 ${solved ? "border-emerald-400 ring-2 ring-emerald-200/70" : "border-amber-200 hover:border-teal-400"} overflow-hidden flex items-center justify-center p-1 shadow-xs active:scale-95 transition-transform ${phase === "packing" ? "sky-pack-shrink" : ""}">
              <img src="${escapeHtmlSafe(card.image)}" alt="${escapeHtmlSafe(card.zh)}" class="w-full h-full object-contain" />
              <span class="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-white/95 border border-teal-200 text-[10px] flex items-center justify-center shadow-2xs">🔍</span>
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
                <img src="${escapeHtmlSafe(hv.img)}" alt="${escapeHtmlSafe(hv.name)}" class="w-11 h-11 object-contain" />
                <span class="text-[11px] font-black text-teal-950 leading-tight whitespace-nowrap">${escapeHtmlSafe(h.shortLabel)}</span>
                <span class="text-[9.5px] font-bold text-stone-500 leading-none whitespace-nowrap">${escapeHtmlSafe(hv.shortName || hv.name)}</span>
              </button>`;
          }).join("")}
        </div>

        ${solved ? `<button id="btn-hab-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-black text-sm shadow-sm">${idx + 1 < deck.length ? "送下一隻小動物回家 ➜" : "🎉 完成本趟生態護送任務！"}</button>` : ""}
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
        btnGrad: "from-teal-500 to-emerald-500"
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

  const ov = document.createElement("div");
  ov.className = "fixed inset-0 z-[96] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-1.5 sm:p-2.5";
  document.body.appendChild(ov);

  const closeGame = () => {
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
    ov.remove();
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
            <img src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-24 w-auto object-contain sky-buddy-idle" />
          </div>
          <div class="text-xl font-black text-amber-950">🏆 保育小偵探 5 案全破！</div>
          <p class="text-sm font-bold text-stone-700 leading-relaxed">太厲害了！你和${escapeHtmlSafe(buddy.name)}拿著放大鏡沿著花園小徑抽絲剝繭，成功找出 5 位神秘台灣小動物囉！</p>
          <div class="flex flex-col gap-2 pt-1">
            <button id="btn-det-again" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm shadow-sm">🔍 再挑戰 5 件新委託</button>
            <button id="btn-det-done" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-white border-2 border-amber-200 text-amber-950 font-black text-sm">📚 回到動物圖鑑</button>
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
          <span class="px-3 py-1 rounded-full bg-[#FFF2D6] border border-[#E3B77E] text-[#6E3B09] text-xs sm:text-sm font-black shadow-2xs">🔍 保育小偵探・${idx + 1}/${deck.length}</span>
          <div class="flex items-center gap-1.5">
            ${renderMiniGameBuddyPickerHtml(buddyPool, buddyIdx, false)}
            <button id="btn-det-font" type="button" class="sanrio-btn px-2 h-7 rounded-full bg-[#FFF7DC] border border-[#E3B77E] text-[#6E3B09] text-[11px] font-black">${fontLbl}</button>
            <button id="btn-det-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-[#DFB98C] text-[#6B4220] text-xs font-black">✕</button>
          </div>
        </div>

        <!-- 加高花園搜證舞台（比照陽光溫室小花坊比例） -->
        <div class="relative w-full h-[176px] sm:h-[196px] rounded-2xl overflow-hidden border-2 border-[#E6C584] shadow-inner bg-emerald-50 select-none shrink-0">
          <img src="./assets/images/pokedex4/animal_detective_bg.webp?v=6.16.8" alt="花園搜證小徑" class="w-full h-full object-cover object-center" />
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
              <img src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-[78px] sm:h-[86px] w-auto object-contain drop-shadow-md sky-buddy-idle" />
              <img src="./assets/images/pokedex4/detective_magnifier.webp?v=6.16.8" alt="放大鏡" class="w-10 h-10 object-contain absolute -right-3 bottom-3 drop-shadow-sm" />
            </div>
          </div>

          ${solved ? `
            <button id="btn-det-zoom-stage" type="button" title="點我看大圖與完整故事" class="cursor-pointer sky-parcel-pop absolute right-3 bottom-3 w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl border-2 border-amber-300 bg-[#FFFDF7] shadow-lg p-0.5 flex items-center justify-center active:scale-95 transition-transform">
              <img src="${escapeHtmlSafe(target.image)}" alt="${escapeHtmlSafe(target.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
              <span class="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-white/95 border border-amber-300 text-[9px] flex items-center justify-center">🔍</span>
            </button>
          ` : `
            <div class="absolute right-3 bottom-3 w-11 h-11 rounded-full border-2 border-amber-200/90 flex items-center justify-center text-lg shadow-sm pointer-events-none" style="background: rgba(255, 253, 247, 0.88);">❓</div>
          `}
        </div>

        ${solved ? `
          <div class="p-3 rounded-2xl bg-[#EFF9F3] border-2 border-[#84C9A8] space-y-2 shrink-0">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-black text-[#1E5D46]">🎉 破案成功！就是「${escapeHtmlSafe(target.zh)}」${maxClue === 1 ? "（🌟 神探直覺！）" : ""}</span>
              <button id="btn-det-say-solved" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#84C9A8] text-[#1E5D46] text-xs font-black">🔊 聽牠說</button>
            </div>
            <p class="text-sm font-bold text-[#1D4E3B] leading-relaxed">${escapeHtmlSafe(target.caseSolved)}</p>
            <div class="flex gap-2">
              <button id="btn-det-zoom-story" type="button" class="sanrio-btn flex-1 py-2 rounded-xl bg-white border-2 border-[#9FD7BA] text-[#1E5D46] text-xs font-black">🔍 看大圖與完整故事</button>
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
              <button id="btn-det-say" type="button" class="sanrio-btn shrink-0 px-2.5 py-0.5 rounded-full bg-white border border-[#DFB98C] text-[#5C3A1E] text-[11px] font-black">🔊 唸線索</button>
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
                  <img src="${escapeHtmlSafe(c.image)}" alt="${escapeHtmlSafe(c.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
                </div>
                <div class="w-full py-1 px-1 text-[12.5px] sm:text-[13px] font-black text-[#4E3119] leading-tight text-center truncate bg-[#FFFDF9] border-t border-[#F2E4CE]">${escapeHtmlSafe(c.zh)}</div>
                ${isElim ? `<span class="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-stone-500/85 text-white text-[9.5px] font-black">不是牠</span>` : ""}
                ${isWin ? `<span class="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[9.5px] font-black">✓ 破案</span>` : ""}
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
        btnGrad: "from-amber-500 to-orange-500"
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
        <img src="${escapeHtmlSafe(b.img || "")}" alt="${escapeHtmlSafe(b.name)}" class="${isCin ? "w-full h-full object-contain p-0.5 scale-[0.86]" : "w-full h-full object-cover"}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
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
      <img src="${escapeHtmlSafe(tObj.img || "")}" alt="${escapeHtmlSafe(tObj.vehicle)}" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" />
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

  let ov = document.getElementById("sky-pokedex-overlay");
  if (!ov) {
    ov = document.createElement("div");
    ov.id = "sky-pokedex-overlay";
    ov.className = "fixed inset-0 z-[95] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4";
    document.body.appendChild(ov);
  }

  let imgTapCount = 0;
  let toastMsg = "";
  let toastIcon = "";
  let quizPanelOpen = false;
  let quizRevealed = false;
  let parentOutcomeMsg = "";

  const closeModalFn = (fromPop = false) => {
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    window._closeSkyPokedexModal = null;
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
            ${active ? `<img src="${buddy.img}" alt="${escapeHtmlSafe(buddy.name)}" class="w-4 h-4 rounded-full border border-white bg-white absolute -bottom-1 -right-1 shadow-xs object-cover" />` : ""}
          </div>
          <span class="text-[11px] font-black leading-tight truncate max-w-full ${active ? (isNight ? "text-amber-300" : "text-indigo-800") : "text-stone-400"}">${escapeHtmlSafe(t.name)}</span>
        </div>`;
    }).join("");

    const quizOverlayHtml = quizPanelOpen ? `
      <div class="absolute inset-0 z-20 flex flex-col ${nightGlow ? "bg-slate-900 text-slate-100" : "bg-gradient-to-b from-pink-50 via-[#FFFDF7] to-amber-50 text-stone-800"} overflow-hidden">
        <div class="px-4 py-3 ${nightGlow ? "bg-indigo-950 border-indigo-700" : "bg-white/95 border-pink-200"} border-b-2 flex items-center justify-between gap-2 shrink-0">
          <span class="text-sm font-black ${nightGlow ? "text-amber-300" : "text-pink-800"}">🎤 小老師出題卡（遮住解答模式）</span>
          <button id="btn-sky-toggle-quiz" type="button" class="sanrio-btn px-3 h-8 rounded-full bg-white border border-pink-300 text-pink-700 text-xs font-black shrink-0">← 回圖鑑</button>
        </div>

        <div class="p-5 overflow-y-auto overscroll-contain flex-1 flex flex-col items-center justify-center gap-4" style="touch-action:pan-y;">
          <div class="w-36 h-36 rounded-2xl border-2 ${nightGlow ? "border-amber-300/70 bg-slate-800" : "border-pink-200 bg-[#FFFDF7]"} shadow-sm overflow-hidden flex items-center justify-center shrink-0">
            <img src="${escapeHtmlSafe(item.image)}" alt="題目插畫" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
            <div style="display:none;" class="w-full h-full items-center justify-center text-6xl">${item.fallbackEmoji || "✨"}</div>
          </div>

          <div class="w-full p-4 rounded-2xl bg-white border-2 border-pink-200 shadow-xs space-y-2.5 text-stone-800">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black text-pink-600">📋 遞給爸媽看（背後故事已遮住！）</span>
              <button id="btn-sky-say-paq" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black shrink-0">🔊 唸題目</button>
            </div>
            <div class="text-base sm:text-lg font-black text-stone-800 leading-relaxed">${escapeHtmlSafe(item.parentAskQ)}</div>
          </div>

          ${!quizRevealed ? `
            <button id="btn-sky-reveal-ans" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-amber-500 text-white text-sm sm:text-base font-black shadow-md">✨ 揭曉小老師解答！</button>
          ` : `
            <div class="w-full p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 space-y-2 text-stone-800">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-black text-amber-900">💡 小老師解答揭曉</span>
                <button id="btn-sky-say-paa" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-amber-300 text-amber-900 text-xs font-black shrink-0">🔊 點我唸</button>
              </div>
              <div class="text-sm sm:text-[15px] font-bold text-stone-800 leading-relaxed">${escapeHtmlSafe(item.parentAskA)}</div>
            </div>

            <div class="w-full grid grid-cols-2 gap-2">
              <button id="btn-sky-parent-stumped" type="button" class="sanrio-btn py-2.5 px-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs sm:text-sm font-black shadow-xs">😆 爸媽被我難倒了！</button>
              <button id="btn-sky-parent-right" type="button" class="sanrio-btn py-2.5 px-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-black shadow-xs">👏 爸媽答對了！</button>
            </div>

            ${parentOutcomeMsg ? `<div class="w-full p-2.5 rounded-xl bg-white border border-pink-200 text-xs sm:text-sm font-black text-pink-700 text-center">${escapeHtmlSafe(parentOutcomeMsg)}</div>` : ""}

            <div class="w-full p-3.5 rounded-2xl bg-white/95 border border-sky-200 space-y-2 text-stone-800">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-black text-sky-800">🐾 10 秒親子小約定</span>
                <button id="btn-sky-say-task" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-black shrink-0">🔊 點我唸</button>
              </div>
              <div class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(resolveHeroStoryText(item.togetherTask))}</div>
              <button id="btn-sky-colearn-stamp" type="button" class="sanrio-btn w-full py-2 rounded-xl border-2 text-sm font-black ${isCo ? "bg-pink-500 text-white border-pink-600" : "bg-white text-pink-700 border-pink-300 hover:bg-pink-50"}">${isCo ? "💗 已蓋下親子共學章 ✓" : "💗 蓋下親子共學章"}</button>
            </div>
          `}
        </div>
      </div>` : "";

    const curStep = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStep === 2 ? 'data-local-font="xl"' : (curStep === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStep === 2 ? "A++" : (curStep === 1 ? "A+ 大" : "A+");
    const fontBtnCls = curStep > 0 ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-amber-50 text-amber-900 border-amber-300";
    ov.innerHTML = `
      <div id="sky-card" ${fontAttr} class="dex-detail-card relative w-[94vw] max-w-[430px] max-h-[94dvh] rounded-3xl border-4 ${nightGlow ? "border-amber-400 bg-slate-900 text-slate-100" : "border-indigo-300 bg-[#FFFDF7] text-stone-800"} shadow-2xl flex flex-col overflow-hidden">
        ${quizOverlayHtml}

        <div class="px-4 py-2.5 ${nightGlow ? "bg-indigo-950/90 border-indigo-700" : "bg-gradient-to-r from-indigo-50 via-sky-50 to-purple-50 border-indigo-100"} border-b-2 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-xs font-black shrink-0">${escapeHtmlSafe(item.gradeTag || "天文氣象")}</span>
            <span class="text-xs sm:text-sm font-black truncate ${nightGlow ? "text-amber-200" : "text-indigo-950"}">${escapeHtmlSafe(tObj.vehicle)}・${escapeHtmlSafe(tObj.name)}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="btn-sky-local-font" type="button" class="btn-detail-local-font sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black whitespace-nowrap shadow-2xs ${fontBtnCls}" title="暫時放大圖卡文字（關閉後恢復預設）">${fontLbl}</button>
            <button id="btn-sky-close" type="button" class="px-3 h-8 rounded-full bg-white border border-indigo-200 text-stone-600 text-xs font-black shrink-0">關閉 ✕</button>
          </div>
        </div>

        <div class="px-4 py-3 overflow-y-auto overscroll-contain space-y-3 flex-1" style="touch-action:pan-y;">
          <div class="flex flex-col items-center">
            <button id="btn-sky-tap" type="button" title="輕點插畫看小互動（連點 3 下有彩蛋！）" class="relative w-[70vw] max-w-[252px] aspect-square rounded-2xl border-2 ${nightGlow ? "border-amber-300/80 shadow-lg bg-[#FFFDF7]" : "border-indigo-100 shadow-xs bg-[#FFFDF7]"} overflow-hidden flex items-center justify-center active:scale-95 transition-transform">
              <img id="sky-card-img" src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" decoding="async" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
              <div style="display:none;" class="w-full h-full flex-col items-center justify-center gap-1 p-2">
                <span class="text-6xl">${item.fallbackEmoji || "✨"}</span>
                <span class="text-xs font-black text-indigo-800 bg-white/80 px-2.5 py-0.5 rounded-full">${escapeHtmlSafe(item.zh)}</span>
              </div>
            </button>
            <div class="text-xs font-bold ${nightGlow ? "text-indigo-200/85" : "text-stone-400"} mt-1.5">👆 輕點插畫看天空小反應！</div>
            <div id="sky-toast-slot" class="${toastMsg ? "mt-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-50 via-sky-50 to-purple-50 border border-indigo-300 text-indigo-950 text-xs sm:text-sm font-black text-center leading-snug" : "hidden"}">${toastIcon ? `<span class="mr-1">${escapeHtmlSafe(toastIcon)}</span>` : ""}${escapeHtmlSafe(toastMsg)}</div>
          </div>

          <div class="space-y-2">
            <div class="flex items-baseline justify-between gap-2 flex-wrap">
              <div class="dex-detail-en font-black ${nightGlow ? "text-amber-200" : "text-stone-800"} leading-tight">${escapeHtmlSafe(item.zh)}</div>
              <div class="dex-detail-zh font-bold ${nightGlow ? "text-indigo-200" : "text-stone-500"}">${escapeHtmlSafe(item.en)}</div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <button id="btn-sky-say-zh" type="button" class="sanrio-btn py-2 px-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-black shadow-xs whitespace-nowrap">🔊 唸故事（中文）</button>
              <button id="btn-sky-say-en" type="button" class="sanrio-btn py-2 px-3 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs sm:text-sm font-black shadow-xs whitespace-nowrap">🔊 聽英文名稱</button>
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
              <span class="font-black text-sky-800">🔎 比一比小秘密</span>
              <button id="btn-sky-say-cmp" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-sky-300 text-sky-800 text-xs font-black shrink-0">🔊 點我唸</button>
            </div>
            <div>${escapeHtmlSafe(item.compareTip)}</div>
          </div>

          <div class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm font-bold text-emerald-950 leading-relaxed space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="font-black text-emerald-800">🛡️ 抬頭與安全叮嚀</span>
              <button id="btn-sky-say-rule" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-emerald-300 text-emerald-800 text-xs font-black shrink-0">🔊 點我唸</button>
            </div>
            <div>${escapeHtmlSafe(item.skyRule)}</div>
          </div>

          ${item.nightWhisper ? `
            <div class="p-3 rounded-2xl ${nightGlow ? "bg-indigo-950 text-amber-100 border-2 border-amber-400" : "bg-indigo-50 text-indigo-950 border border-indigo-200"} text-sm font-bold leading-relaxed flex items-start justify-between gap-2">
              <span class="min-w-0">🌙 ${escapeHtmlSafe(item.nightWhisper)}</span>
              <button id="btn-sky-say-night" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-white/95 border border-indigo-300 text-indigo-900 text-xs font-black">🔊</button>
            </div>` : ""}

          ${!quizPanelOpen ? `
            <button id="btn-sky-toggle-quiz" type="button" class="sanrio-btn w-full p-3 rounded-2xl border-2 border-pink-300 bg-gradient-to-r from-pink-50 via-amber-50 to-sky-50 flex items-center justify-between gap-2 text-left shadow-xs">
              <div class="min-w-0">
                <div class="text-sm font-black text-pink-800">🎤 拿去問問爸媽！當小小老師 ${isCo ? "💗" : ""}</div>
                <div class="text-xs font-bold text-pink-600/90 mt-0.5">點開會自動遮住故事，爸媽不會偷看到答案！</div>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-white border border-pink-300 text-pink-700 text-xs font-black shrink-0">出題 ▸</span>
            </button>
          ` : ""}

          <div class="grid grid-cols-2 gap-2 pt-0.5">
            <button id="btn-sky-seen" type="button" class="sanrio-btn py-2.5 px-2 rounded-xl border-2 text-sm font-black ${isSeen ? "bg-indigo-600 text-white border-indigo-700" : "bg-white text-indigo-900 border-indigo-300"}">${isSeen ? "✨ 已認識了 ✓" : "✨ 蓋章：認識了"}</button>
            <button id="btn-sky-wish" type="button" class="sanrio-btn py-2.5 px-2 rounded-xl border-2 text-sm font-black ${isWish ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-white text-amber-900 border-amber-300"}">${isWish ? "⭐ 想親眼看看 ✓" : "⭐ 想親眼看看"}</button>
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

  const ov = document.createElement("div");
  ov.className = "fixed inset-0 z-[96] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3";
  document.body.appendChild(ov);

  const closeGame = () => {
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
    if (ov.parentNode) ov.parentNode.removeChild(ov);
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
          <div class="text-5xl">🎙️🌦️</div>
          <div class="text-lg font-black text-sky-900">獲得「小小氣象主播」貼紙！</div>
          <p class="text-xs sm:text-sm font-bold text-stone-700 leading-relaxed">太棒了！你成功幫小夥伴打包完 5 趟天氣裝備，還完成了超專業的氣象播報！</p>
          <button id="btn-wtr-done" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-teal-500 text-white font-black text-sm">🌌 回到星空圖鑑</button>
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
            <span class="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-xs font-black animate-pulse">🔴 ON AIR・三麗鷗氣象台</span>
            <button id="btn-wtr-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-stone-200 text-stone-500 text-xs font-black">離開 ✕</button>
          </div>
          <div class="relative w-full aspect-[16/8.6] rounded-2xl overflow-hidden border-2 border-sky-200 shadow-sm bg-[#F5F9FD] select-none">
            <img src="./assets/images/pokedex5/sky_weather_anchor_bg.webp?v=6.24.2" alt="星空氣象主播台" class="absolute inset-0 w-full h-full object-cover object-center" />
            <div class="absolute top-1.5 left-1.5 z-20 px-2 py-0.5 rounded-full bg-rose-500/95 text-white text-[10px] font-black shadow animate-pulse">🔴 LIVE 播報中</div>
            <div class="absolute z-20 pointer-events-none" style="left:36%; bottom:5%; width:23%; aspect-ratio:1/1;">
              <div class="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[72%] h-[15%] rounded-full" style="background:radial-gradient(ellipse at center, rgba(110,76,42,0.28) 0%, rgba(110,76,42,0) 74%);"></div>
              <img src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="relative w-full h-full object-contain drop-shadow anim-hero-idle" />
            </div>
          </div>
          <div class="p-3.5 rounded-2xl bg-gradient-to-br from-sky-50 via-white to-amber-50 border-3 border-sky-300 shadow-inner space-y-2.5">
            <div class="flex items-center gap-2.5">
              <img src="${buddy.img}" alt="${escapeHtmlSafe(buddy.name)}" class="w-12 h-12 rounded-full border-2 ${buddy.ring} bg-white object-cover shrink-0" />
              <div>
                <div class="text-xs font-black text-sky-900">🎙️ 今日小主播：${escapeHtmlSafe(c.title)}</div>
                <div class="text-[11px] font-bold text-stone-500">試著大聲唸給身邊的爸爸媽媽聽吧！</div>
              </div>
            </div>
            <div class="p-3 rounded-xl bg-white border border-sky-200 text-xs sm:text-sm font-black text-stone-800 leading-relaxed">
              「${escapeHtmlSafe(c.broadcastScript)}」
            </div>
            <div class="flex items-center justify-between gap-2">
              <button id="btn-wtr-say-script" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-black">🔊 聽${escapeHtmlSafe(buddy.name)}示範播報</button>
              <button id="btn-wtr-parent-clap" type="button" class="sanrio-btn px-3 py-1.5 rounded-full ${readToParentDone ? "bg-pink-500 text-white" : "bg-pink-100 text-pink-800 border border-pink-300"} text-xs font-black">${readToParentDone ? "💗 播報完成 ✓" : "💗 我唸給爸媽聽了"}</button>
            </div>
          </div>
          <button id="btn-wtr-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-teal-500 text-white font-black text-sm shadow-sm">${idx + 1 < roundCases.length ? "下一則氣象播報 ➜" : "🎉 領取小主播貼紙！"}</button>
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
          <span class="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-sky-500 to-teal-500 text-white text-xs font-black">🎒 小小氣象台・第 ${idx + 1}/${roundCases.length} 題</span>
          <button id="btn-wtr-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-sky-200 text-stone-500 text-xs font-black">先休息 ✕</button>
        </div>
        <div class="relative w-full aspect-[16/8.6] rounded-2xl overflow-hidden border-2 border-sky-200 shadow-sm bg-[#F5F9FD] select-none">
          <img src="./assets/images/pokedex5/sky_weather_anchor_bg.webp?v=6.24.2" alt="星空氣象主播台" class="absolute inset-0 w-full h-full object-cover object-center" />
          <div class="absolute top-1.5 left-1.5 z-20 px-2 py-0.5 rounded-full bg-white/90 border border-sky-300 text-sky-900 text-[10px] font-black shadow-2xs">🌤️ 氣象觀測室</div>
          <div class="absolute z-20 pointer-events-none" style="right:13%; bottom:6%; width:24%; aspect-ratio:1/1;">
            <div class="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[72%] h-[15%] rounded-full" style="background:radial-gradient(ellipse at center, rgba(110,76,42,0.28) 0%, rgba(110,76,42,0) 74%);"></div>
            <img src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="relative w-full h-full object-contain drop-shadow anim-hero-idle" />
          </div>
        </div>
        <div class="p-3 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-2">
          <div class="flex items-start gap-2.5">
            <img src="${buddy.img}" alt="${escapeHtmlSafe(buddy.name)}" class="w-12 h-12 rounded-full bg-white border-2 ${buddy.ring} object-cover shrink-0 mt-0.5" />
            <div class="min-w-0 flex-1 space-y-1">
              <div class="text-xs font-black text-sky-900">${escapeHtmlSafe(buddy.name)}要出門囉（${escapeHtmlSafe(c.title)}）：</div>
              <div class="text-xs sm:text-sm font-bold text-stone-800 leading-relaxed">「${escapeHtmlSafe(c.prompt)}」</div>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2 pt-1 border-t border-sky-200/70">
            <span class="text-[11px] font-black text-teal-800">🎒 背包已裝：${picked.length} / 2 樣</span>
            <button id="btn-wtr-say-q" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-[11px] font-black">🔊 唸題目</button>
          </div>
        </div>
        ${hintMsg ? `<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-xs font-black text-amber-900 leading-relaxed flex items-center justify-between gap-2"><span>💡 ${escapeHtmlSafe(hintMsg)}</span><button id="btn-wtr-say-hint" type="button" class="sanrio-btn shrink-0 px-2 py-0.5 rounded-full bg-white border border-amber-300 text-[10px]">🔊</button></div>` : ""}
        <div class="grid grid-cols-2 gap-2">
          ${curGearChoices.map(g => {
            const sel = picked.includes(g.id);
            return `
              <button type="button" data-gear-id="${g.id}" class="wtr-gear-btn sanrio-btn px-3 py-2.5 rounded-2xl border-2 flex items-center justify-center gap-2 ${sel ? "bg-sky-500 text-white border-sky-600 shadow-sm scale-[1.02]" : "bg-white text-stone-800 border-sky-200 hover:bg-sky-50"}">
                <span class="text-2xl leading-none shrink-0">${g.icon}</span>
                <span class="text-sm sm:text-base font-black leading-snug text-left">${escapeHtmlSafe(g.label)}</span>
              </button>`;
          }).join("")}
        </div>
        <button id="btn-wtr-launch" type="button" ${picked.length < 2 ? "disabled" : ""} class="sanrio-btn w-full py-2.5 rounded-2xl font-black text-sm shadow-sm ${picked.length === 2 ? "bg-gradient-to-r from-pink-500 to-amber-500 text-white" : "bg-stone-200 text-stone-400 cursor-not-allowed"}">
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

  const ov = document.createElement("div");
  ov.className = "fixed inset-0 z-[96] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-1.5 sm:p-2.5";
  document.body.appendChild(ov);

  const closeGame = () => {
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
    ov.remove();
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
            <img src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-24 w-auto object-contain sky-buddy-idle" />
          </div>
          <div class="text-xl font-black text-indigo-950">🔭 獲得「星空望遠鏡小神探」貼紙！</div>
          <p class="text-sm font-bold text-stone-700 leading-relaxed">太棒了！你和${escapeHtmlSafe(buddy.name)}在星空觀測台一步步調準焦距，成功對焦 5 個天空與宇宙奇景囉！</p>
          <div class="flex flex-col gap-2 pt-1">
            <button id="btn-tel-again" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-500 text-white font-black text-sm shadow-sm">🔭 再觀測 5 個新奇景</button>
            <button id="btn-tel-done" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-white border-2 border-indigo-200 text-indigo-950 font-black text-sm">🌌 回到星空圖鑑</button>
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
          <img src="./assets/images/pokedex5/sky_telescope_bg.webp?v=6.16.8" alt="星空觀測台" class="w-full h-full object-cover object-center" />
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
              <img src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-[76px] sm:h-[84px] w-auto object-contain drop-shadow-md sky-buddy-idle" />
              <img src="./assets/images/pokedex5/sky_mini_telescope.webp?v=6.16.8" alt="小望遠鏡" class="w-11 h-11 object-contain absolute -right-4 bottom-1 drop-shadow-sm" />
            </div>
          </div>

          ${solved ? `
            <button id="btn-tel-zoom-stage" type="button" title="點我看大圖與完整故事" class="cursor-pointer sky-parcel-pop absolute right-3 bottom-3 w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl border-2 border-amber-300 bg-[#FFFDF7] shadow-lg p-0.5 flex items-center justify-center active:scale-95 transition-transform">
              <img src="${escapeHtmlSafe(target.image)}" alt="${escapeHtmlSafe(target.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
              <span class="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-white/95 border border-indigo-300 text-[9px] flex items-center justify-center">🔍</span>
            </button>
          ` : `
            <div class="absolute right-3 top-9 w-11 h-11 rounded-full border-2 border-amber-300/80 flex items-center justify-center text-lg shadow-md pointer-events-none" style="background: rgba(30, 27, 75, 0.72);">✨</div>
          `}
        </div>

        ${solved ? `
          <div class="p-3 rounded-2xl bg-[#EFF9F3] border-2 border-[#84C9A8] space-y-2 shrink-0">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-black text-[#1E5D46]">✨ 對焦成功！就是「${escapeHtmlSafe(target.zh)}」${maxClue === 1 ? "（🌟 星光神眼！）" : ""}</span>
              <button id="btn-tel-say-solved" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#84C9A8] text-[#1E5D46] text-xs font-black">🔊 聽介紹</button>
            </div>
            <p class="text-sm font-bold text-[#1D4E3B] leading-relaxed">${escapeHtmlSafe(target.caseSolved || target.story)}</p>
            <div class="flex gap-2">
              <button id="btn-tel-zoom-story" type="button" class="sanrio-btn flex-1 py-2 rounded-xl bg-white border-2 border-[#9FD7BA] text-[#1E5D46] text-xs font-black">🔍 看大圖與完整故事</button>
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
              <button id="btn-tel-say" type="button" class="sanrio-btn shrink-0 px-2.5 py-0.5 rounded-full bg-white border border-[#C7BFE8] text-[#3E2F73] text-[11px] font-black">🔊 唸線索</button>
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
                  <img src="${escapeHtmlSafe(c.image)}" alt="${escapeHtmlSafe(c.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
                </div>
                <div class="w-full py-1 px-1 text-[12.5px] sm:text-[13px] font-black text-[#3B2E66] leading-tight text-center truncate bg-[#FFFDF9] border-t border-[#ECE7F8]">${escapeHtmlSafe(c.zh)}</div>
                ${isElim ? `<span class="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-stone-500/85 text-white text-[9.5px] font-black">不是這個</span>` : ""}
                ${isWin ? `<span class="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[9.5px] font-black">✓ 對焦</span>` : ""}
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
        btnGrad: "from-indigo-500 to-purple-500"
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

  const ov = document.createElement("div");
  ov.className = "fixed inset-0 z-[96] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2.5";
  document.body.appendChild(ov);

  const closeGame = () => {
    clearTimers();
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    ov.remove();
    if (typeof onDone === "function") onDone();
  };

  const render = () => {
    if (idx >= deck.length) {
      const pass = ensureSkyPassport();
      if (!pass.badges.includes("sky_altitude")) { pass.badges.push("sky_altitude"); saveState(); }
      if (typeof confetti === "function") confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
      const buddy = buddyPool[buddyIdx % buddyPool.length];
      ov.innerHTML = `
        <div class="w-[92vw] max-w-[400px] rounded-3xl border-4 border-amber-300 bg-[#FFFDF7] p-5 text-center space-y-3 shadow-2xl">
          <div class="flex justify-center">
            <img src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-24 w-auto object-contain sky-buddy-idle" />
          </div>
          <div class="text-xl font-black text-indigo-950">獲得「星光宅急便小隊長」貼紙！</div>
          <p class="text-sm font-bold text-stone-700 leading-relaxed">太棒了！你和${escapeHtmlSafe(buddy.name)}從草地一路飛出地球大氣層，把 5 位天空與宇宙小夥伴全都平安送到家囉！</p>
          <button id="btn-alt-done" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 text-white font-black text-sm">🌌 回到星空圖鑑</button>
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
          <span class="px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs sm:text-sm font-black shadow-xs">🚀 星光宅急便・${idx + 1}/${deck.length}</span>
          <div class="flex items-center gap-1.5">
            ${renderMiniGameBuddyPickerHtml(buddyPool, buddyIdx, isBusy)}
            <button id="btn-alt-font" type="button" class="sanrio-btn px-2 h-7 rounded-full border text-[11px] font-black whitespace-nowrap ${altFontStep > 0 ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-amber-50 text-amber-900 border-amber-300"}">${altFontStep === 2 ? "A++" : (altFontStep === 1 ? "A+ 大" : "A+")}</button>
            <button id="btn-alt-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-stone-200 text-stone-500 text-xs font-black">✕</button>
          </div>
        </div>

        <!-- 上方大舞台：4:5 星空加高版 5 層繪本天空→宇宙底圖＋透明載具航道 -->
        <div id="sky-delivery-stage" class="relative w-full h-[52dvh] min-h-[330px] max-h-[470px] rounded-2xl overflow-hidden border-2 border-indigo-200 shadow-inner bg-slate-900 select-none">
          <img src="./assets/images/pokedex5/sky_delivery_bg.webp?v=6.16.4" alt="天空到宇宙航道" class="w-full h-full object-cover object-center" />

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
                <img src="${escapeHtmlSafe(getSkyTierFlyImg(pickedTierId))}" alt="飛行載具" class="w-16 h-16 sm:w-[72px] sm:h-[72px] object-contain sky-fly-glow" onerror="this.src='${escapeHtmlSafe(getSkyTierObj(pickedTierId).img || "")}';" />
                <img src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="w-7 h-7 rounded-full border-2 border-white bg-white shadow-md object-cover absolute -top-1.5 -right-1.5" />
                ${phase !== "landed" ? `
                  <div class="w-7 h-7 rounded-full bg-amber-100 border-2 border-amber-400 shadow-md overflow-hidden flex items-center justify-center absolute -bottom-1 -left-2">
                    <img src="${escapeHtmlSafe(card.image)}" alt="" class="w-full h-full object-contain" />
                  </div>` : ""}
              </div>
              ${phase === "landed" ? `
                <button id="btn-alt-zoom-landed" type="button" title="點我看大圖與小故事" class="pointer-events-auto cursor-pointer relative sky-parcel-pop w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-2xl border-2 border-amber-300 bg-[#FFFDF7] shadow-lg overflow-hidden p-0.5 flex items-center justify-center shrink-0 active:scale-95 transition-transform">
                  <img src="${escapeHtmlSafe(card.image)}" alt="${escapeHtmlSafe(card.zh)}" class="w-full h-full object-contain" />
                  <span class="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-white/95 border border-indigo-200 text-[9px] flex items-center justify-center shadow-2xs">🔍</span>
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
              <img src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="${buddy.id === "cinnamon" ? "h-10 sm:h-12" : "h-12 sm:h-14"} w-auto object-contain ${!showFlyingVehicle ? "sky-buddy-idle" : ""}" />
            </div>
            <div class="min-w-0 flex-1 space-y-1.5">
              <div class="${altFontStep === 2 ? "text-[17px] sm:text-lg" : (altFontStep === 1 ? "text-[15.5px] sm:text-[17px]" : "text-sm sm:text-[15px]")} font-black ${solved ? "text-emerald-950" : "text-stone-800"} leading-snug">${escapeHtmlSafe(bubbleText)}</div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <button id="btn-alt-say-fb" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-white border border-amber-300 text-amber-900 text-[11px] font-black">🔊 唸給我聽</button>
                ${solved ? `<span class="text-[11px] font-black text-emerald-700">✨ 已平安送達！</span>` : ""}
              </div>
            </div>
          </div>

          <!-- 右側：純淨全版大圖 -->
          <div class="col-span-4 flex items-center justify-center border-l border-indigo-100 pl-2">
            <button id="btn-alt-zoom-card" type="button" title="點我看大圖" class="relative cursor-pointer w-24 h-24 sm:w-[104px] sm:h-[104px] rounded-2xl bg-[#FFFDF7] border-2 ${solved ? "border-emerald-400 ring-2 ring-emerald-200/70" : "border-sky-200 hover:border-indigo-400"} overflow-hidden flex items-center justify-center p-1 shadow-xs active:scale-95 transition-transform ${phase === "packing" ? "sky-pack-shrink" : ""}">
              <img src="${escapeHtmlSafe(card.image)}" alt="${escapeHtmlSafe(card.zh)}" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
              <div style="display:none;" class="w-full h-full items-center justify-center text-4xl">${card.fallbackEmoji || "✨"}</div>
              <span class="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-white/95 border border-indigo-200 text-[10px] flex items-center justify-center shadow-2xs">🔍</span>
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
                <img src="${escapeHtmlSafe(getSkyTierFlyImg(t.id))}" alt="${escapeHtmlSafe(vehLbl)}" class="w-10 h-10 object-contain" onerror="this.src='${escapeHtmlSafe(t.img || "")}';" />
                <span class="text-[10.5px] font-black text-indigo-950 leading-tight whitespace-nowrap">${escapeHtmlSafe(zoneLbl)}</span>
                <span class="text-[9px] font-bold text-stone-500 leading-none whitespace-nowrap">${escapeHtmlSafe(vehLbl)}</span>
              </button>`;
          }).join("")}
        </div>

        ${solved ? `<button id="btn-alt-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-500 text-white font-black text-sm shadow-sm">${idx + 1 < deck.length ? "送下一位小夥伴回家 ➜" : "🎉 領取宅急便隊長貼紙！"}</button>` : ""}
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
        btnGrad: "from-indigo-500 to-purple-500"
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
  const existing = document.getElementById("dex-art-lightbox-ov");
  if (existing) existing.remove();

  const lb = document.createElement("div");
  lb.id = "dex-art-lightbox-ov";
  lb.className = "fixed inset-0 z-[130] bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-2.5 sm:p-4 cursor-pointer select-none";
  lb.style.animation = "fadeIn 0.16s ease-out";

  lb.innerHTML = `
    <div class="w-[94vw] max-w-[460px] flex flex-col items-center gap-2.5 pointer-events-none" style="animation: popIn 0.2s cubic-bezier(.22,1,.36,1);">
      <div class="relative w-full rounded-3xl border-[3px] border-[#F3DFC1] bg-[#FFFDF7] shadow-2xl overflow-hidden flex items-center justify-center p-1.5">
        <img src="${escapeHtmlSafe(image)}" alt="${escapeHtmlSafe(zh)}" class="w-full max-h-[66dvh] object-contain rounded-2xl bg-[#FFFDF7]" />
        ${badge ? `<span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full border border-[#E6CBA4] text-[#5C3A1E] text-[11px] font-black shadow-xs" style="background:rgba(255,253,249,0.95);">${escapeHtmlSafe(badge)}</span>` : ""}
      </div>
      <div class="w-full rounded-2xl border-2 border-[#EED3B1] px-3.5 py-2.5 shadow-xl text-left space-y-1" style="background:rgba(255,253,249,0.97);">
        <div class="flex items-center justify-between gap-2">
          <div class="text-sm font-black text-[#5C3A1E] leading-tight">
            ${eggIcon ? `<span class="mr-1">${escapeHtmlSafe(eggIcon)}</span>` : ""}${escapeHtmlSafe(eggTitle || zh)}
          </div>
          ${en ? `<span class="text-[11px] font-bold text-[#9C6E3E] truncate max-w-[45%]">${escapeHtmlSafe(en)}</span>` : ""}
        </div>
        ${eggText ? `<div class="text-[13px] sm:text-sm font-bold text-stone-800 leading-relaxed">${escapeHtmlSafe(eggText)}</div>` : ""}
        <div class="text-[11px] font-black text-[#A07A54] text-center pt-0.5">👆 輕點畫面任一處返回</div>
      </div>
    </div>
  `;

  const closeLb = () => {
    window.removeEventListener("keydown", onEsc);
    if (lb.parentNode) lb.remove();
  };
  const onEsc = (e) => { if (e.key === "Escape") closeLb(); };
  lb.onclick = () => { if (typeof SFX !== "undefined" && SFX.click) SFX.click(); closeLb(); };
  window.addEventListener("keydown", onEsc);
  document.body.appendChild(lb);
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
    const fontBtnCls = curStep > 0 ? "bg-amber-400 text-amber-950 border-amber-500" : "bg-amber-50 text-amber-900 border-amber-300";
    showModal(`🗺️ ${item.zh}`, `
      <div ${fontAttr} class="dex-detail-card space-y-2.5">
        <!-- 雙尺度地點與性質雙標 -->
        <div class="flex items-center justify-between gap-1.5 flex-wrap">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="px-2.5 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-rose-900 text-[11px] font-black">📍 ${escapeHtmlSafe(item.locationFull)}</span>
            <span class="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-black">${escapeHtmlSafe(item.natureBadge)}</span>
          </div>
          <span class="text-[11px] font-black text-stone-400">${curIdx + 1} / ${filtered.length}</span>
        </div>

        <!-- 手繪插畫主舞台（輕點放大滿版賞圖＋彩蛋） -->
        <div class="relative rounded-2xl border-2 border-amber-200 bg-[#FFFDF7] overflow-hidden shadow-xs">
          <button id="btn-lm-tap-art" type="button" class="block w-full text-left group relative focus:outline-none active:scale-[0.99] transition-transform">
            <img src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" class="w-full max-h-[285px] object-contain mx-auto bg-[#FFFDF7]" />
            <span class="absolute bottom-2 right-2 px-2.5 py-1 rounded-full border border-[#DFB98C] text-[11px] font-black text-[#6B4220] shadow-xs" style="background:rgba(255,253,249,0.95);">🔍 點圖放大＋彩蛋</span>
          </button>
        </div>

        <!-- 中英雙語標題＋點擊朗讀 -->
        <div class="p-2.5 rounded-2xl bg-gradient-to-r from-rose-50 via-amber-50 to-sky-50 border-2 border-rose-200 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="dex-detail-en font-black text-stone-800 leading-tight">${escapeHtmlSafe(item.zh)}</div>
            <div class="dex-detail-zh font-black text-rose-700 mt-0.5">${escapeHtmlSafe(item.en)}</div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="btn-lm-say-en" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-full bg-sky-500 text-white text-xs font-black shadow-xs">🔊 英文</button>
            <button id="btn-lm-say-zh" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-full bg-amber-500 text-white text-xs font-black shadow-xs">🔊 唸故事</button>
          </div>
        </div>

        <!-- 護照蓋章列 -->
        <div class="grid grid-cols-2 gap-2">
          <button id="btn-lm-stamp-seen" type="button" class="sanrio-btn py-2 px-2 rounded-xl text-xs font-black border-2 ${isSeen ? "bg-rose-500 text-white border-rose-600 shadow-xs" : "bg-white text-rose-900 border-rose-200"}">${isSeen ? "📌 已認識／去過 ✓" : "📌 蓋上認識章"}</button>
          <button id="btn-lm-stamp-wish" type="button" class="sanrio-btn py-2 px-2 rounded-xl text-xs font-black border-2 ${isWish ? "bg-amber-400 text-amber-950 border-amber-500 shadow-xs" : "bg-white text-amber-900 border-amber-200"}">${isWish ? "⭐ 已加入想去清單 ✓" : "⭐ 我想去看看"}</button>
        </div>

        <!-- 故事與自然/人文拆解 -->
        <div class="p-3 rounded-2xl bg-white border-2 border-stone-200 space-y-2 text-xs leading-relaxed text-stone-700 font-bold">
          <p class="dex-detail-prose">${escapeHtmlSafe(resolveHeroStoryText(item.story))}</p>
          <div class="p-2 rounded-xl bg-emerald-50/90 border border-emerald-200 text-[11px] text-emerald-950">
            <span class="font-black">🧭 自然與人文小筆記：</span>${escapeHtmlSafe(item.natureExplain)}
          </div>
          <div class="p-2 rounded-xl bg-amber-50/90 border border-amber-200 text-[11px] text-amber-950">
            <span class="font-black">💡 你知道嗎？</span>${escapeHtmlSafe(item.funFact)}
          </div>
        </div>

        <!-- 實用旅行英文短句 -->
        <div class="p-2.5 rounded-2xl bg-sky-50 border-2 border-sky-200 flex items-center justify-between gap-2">
          <div class="min-w-0 flex-1 space-y-0.5">
            <div class="dex-detail-phrase font-black text-sky-900 break-words">${escapeHtmlSafe(item.phraseEn)}</div>
            <div class="text-xs font-bold text-stone-600 mt-0.5">${escapeHtmlSafe(item.phraseZh)}</div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button id="btn-lm-say-phrase" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-black shadow-xs" title="正常唸例句">🔊</button>
            <button id="btn-lm-say-phrase-slow" type="button" class="sanrio-btn px-2 py-1.5 rounded-full bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black shadow-xs" title="慢速唸例句">🐢</button>
          </div>
        </div>

        <!-- 跨冊串聯：順道吃什麼？（第 1 冊台灣美食圖鑑） -->
        ${nearbyFood ? `
          <button id="btn-lm-jump-food" type="button" class="sanrio-btn w-full p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 border-2 border-amber-300 flex items-center justify-between gap-2 text-left">
            <div class="flex items-center gap-2.5 min-w-0">
              <img src="${escapeHtmlSafe(nearbyFood.image)}" alt="${escapeHtmlSafe(nearbyFood.zh)}" class="w-12 h-12 rounded-xl object-contain bg-white border border-amber-200 shrink-0" />
              <div class="min-w-0">
                <div class="text-[10.5px] font-black text-amber-700">🍽️ 順道吃什麼？（第 1 冊台灣美食）${foodEaten ? "・⭐ 已吃過！" : ""}</div>
                <div class="text-xs font-black text-stone-800 truncate">${escapeHtmlSafe(nearbyFood.zh)} <span class="text-stone-500 font-bold">(${escapeHtmlSafe(nearbyFood.en)})</span></div>
              </div>
            </div>
            <span class="shrink-0 px-2.5 py-1 rounded-full bg-amber-500 text-white text-[11px] font-black">去看看 →</span>
          </button>
        ` : ""}

        <!-- 上一張 / 下一張 -->
        <div class="flex items-center justify-between gap-2 pt-1">
          <button id="btn-lm-prev" type="button" class="sanrio-btn flex-1 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-black">⬅️ 上一張</button>
          <button id="btn-lm-next" type="button" class="sanrio-btn flex-1 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-black">下一張 ➡️</button>
        </div>
      </div>
    `, false, {
      closeLabel: "← 返回圖鑑",
      onClose: () => { if (typeof onUpdated === "function") onUpdated(); else closeModal(true); }
    });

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

  // 微調台北 1 號與淡水 11 號間距，確保 11 號落在淡水陸地且不與 1 號重疊
  const board = slotsDef.map(s => {
    const pickId = s.pool[Math.floor(Math.random() * s.pool.length)];
    let mx = s.x, my = s.y;
    if (s.slot === 1) { mx = 69; my = 20.5; }
    else if (s.slot === 11) { mx = 60; my = 14.5; }
    return Object.assign({}, s, { x: mx, y: my, activeId: pickId });
  });

  const ISLAND_COORDS = {
    tw_lm_22: { x: 16, y: 59, label: "澎湖七美", transport: "tw_lm_29" },
    tw_lm_23: { x: 19, y: 14, label: "金門", transport: "tw_lm_30" },
    tw_lm_24: { x: 69, y: 88, label: "蘭嶼", transport: "tw_lm_30" }
  };

  // 依台灣真實鐵道／航運地理指派第 6 冊水彩交通工具＋換乘標記＋閱讀友善分級慢速
  const getLegTransport = (fromIdx, toIdx, forceId = null) => {
    let tid = forceId;
    let transfer = false;
    const toSlot = board[toIdx] || null;
    const toCardId = toSlot ? toSlot.activeId : "";
    if (!tid) {
      if (toIdx === 11) { tid = "tw_lm_29"; } // 11淡水 → 12離島任意門：藍色公路渡輪
      else if (fromIdx === 11) { tid = "tw_lm_30"; } // 12離島 → 1大台北：離島小飛機
      else if (fromIdx === 9 && toIdx === 10) { tid = "tw_lm_27"; transfer = true; } // 10桃苗 → 11淡水：台北捷運（換乘中）
      else if (fromIdx === 7 && toIdx === 8) {
        if (toCardId === "tw_lm_12") { tid = "tw_lm_28"; } // 往阿里山才搭森林小火車
        else { tid = "tw_lm_25"; transfer = true; } // 往日月潭／清境：高鐵轉乘接駁
      }
      else if (fromIdx === 3 && toIdx === 4) { tid = "tw_lm_26"; transfer = true; } // 4台東 → 5墾丁：南迴觀光列車＋接駁
      else if (fromIdx === 4 && toIdx === 5) { tid = "tw_lm_26"; transfer = true; } // 5墾丁 → 6高雄：屏東線觀光列車（高鐵未通屏東）
      else if (fromIdx >= 0 && fromIdx <= 2 && toIdx >= 1 && toIdx <= 3) { tid = "tw_lm_26"; } // 東海岸環島之星
      else { tid = "tw_lm_25"; } // 西部走廊高鐵（高雄↔台南↔中台灣↔桃苗）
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
    const displayName = transfer ? `${tObj.zh}（換乘中）` : tObj.zh;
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
        optA: { label: "📸 拍一張環島紀念照", reply: `咔嚓！${buddy.name}比出大大的 YA，把${card.zh}收進旅行相簿，額外獲得 +1 枚幸運印章！`, bonusStamp: 1 },
        optB: { label: "💡 聽一個隱藏冷知識", reply: `💡 ${card.funFact || card.natureExplain}`, bonusStamp: 1 }
      };
    }

    return { card, slot, transport, visitCount, mood, nearbyFood, foodEaten, chatLine, choiceEvent, pickedChoice: null };
  };

  let curPos = 0; // 0..11
  let laps = 0;
  let stampsEarned = 0;
  let lastRoll = 0;
  let rollingFace = 0;
  let phase = "idle"; // idle | rolling | moving | island | arrival
  let customCoord = null;
  let activeTransport = null;
  let moveBanner = "";
  let arrivalData = null;
  let lapToast = "";
  const visitedSlots = new Set([0]);
  const visitCounts = { 0: 1 };
  const usedTransports = new Set();
  const timers = [];

  const clearTimers = () => { while (timers.length) clearTimeout(timers.pop()); };

  const ov = document.createElement("div");
  ov.className = "fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-1 sm:p-2";
  document.body.appendChild(ov);

  const closeGame = () => {
    clearTimers();
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
    ov.remove();
    if (typeof onDone === "function") onDone();
  };

  // 生成虛線環島 SVG 路徑（連接 1..11..1）
  const routePoints = board.slice(0, 11).map(s => `${s.x},${s.y}`).concat(`${board[0].x},${board[0].y}`).join(" ");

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
    const isBusy = phase === "rolling" || phase === "moving";
    const previewTr = activeTransport || getLegTransport(curPos, (curPos + 1) % board.length);

    ov.innerHTML = `
      <div class="w-[98vw] max-w-[490px] max-h-[97dvh] flex flex-col rounded-3xl border-[3px] border-[#DFB98C] bg-[#FFFDF9] p-2 sm:p-2.5 gap-2 shadow-2xl overflow-y-auto">
        <!-- 頂部精簡標題列 -->
        <div class="flex items-center justify-between gap-1.5 shrink-0">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="px-2.5 py-1 rounded-full bg-[#FFF3DF] border border-[#E3B77E] text-[#5C3A1E] text-xs sm:text-[13px] font-black shadow-2xs truncate">🎲 台灣環島小富翁・第 ${laps + 1} 圈</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${renderMiniGameBuddyPickerHtml(buddyPool, buddyIdx, isBusy)}
            <button id="btn-mono-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-[#DFB98C] text-[#6B4220] text-xs font-black">✕</button>
          </div>
        </div>

        ${lapToast ? `
          <div class="px-3 py-1 rounded-2xl bg-[#FFF7DC] border border-[#E6C57A] text-[#6E450A] text-xs font-black text-center shrink-0">
            ${escapeHtmlSafe(lapToast)}
          </div>` : ""}

        <!-- 地圖正上方專屬「交通與站點播報列」（永不遮住台灣地圖與布丁狗！） -->
        <div id="mono-tr-win" class="rounded-2xl border-2 border-[#EED3B1] bg-[#FFF9EE] px-2.5 py-1.5 flex items-center gap-2.5 shrink-0 shadow-2xs">
          <div class="w-14 h-14 rounded-xl bg-[#FFFDF7] border border-[#EED3B1] overflow-hidden shrink-0 flex items-center justify-center p-0.5">
            <img id="mono-tr-img" src="${escapeHtmlSafe(phase === "moving" && activeTransport ? activeTransport.image : previewTr.image)}" alt="${escapeHtmlSafe(phase === "moving" && activeTransport ? activeTransport.zh : previewTr.zh)}" class="w-full h-full object-contain" />
          </div>
          <div class="min-w-0 flex-1 space-y-0.5">
            <div id="mono-tr-title" class="text-[11px] sm:text-xs font-black text-[#9C5A34] truncate">
              ${phase === "moving" && activeTransport
                ? `${activeTransport.icon} ${escapeHtmlSafe(activeTransport.displayName)}`
                : `📍 目前在第 ${slot.slot} 站・${escapeHtmlSafe(card.locationShort || card.locationFull)}`}
            </div>
            <div id="mono-tr-desc" class="text-[13px] sm:text-sm font-black text-[#4E3119] leading-snug truncate">
              ${phase === "moving" && moveBanner
                ? escapeHtmlSafe(moveBanner)
                : `${escapeHtmlSafe(card.zh)}（準備搭${escapeHtmlSafe(previewTr.zh)}）`}
            </div>
          </div>
        </div>

        <!-- 嚴格鎖定 4:5 不變形的完整台灣水彩大地圖（完全無遮擋！） -->
        <div class="flex items-center justify-center">
          <div class="relative w-full aspect-[4/5] mx-auto rounded-2xl overflow-hidden border-2 border-[#E2C298] shadow-inner bg-sky-50 select-none" style="max-height:68dvh; max-width:calc(68dvh * 0.8);">
            <img src="./assets/images/pokedex6/landmarks_monopoly_bg.webp?v=6.18.0" alt="台灣環島手繪地圖" class="block w-full h-full object-fill" />

            <!-- 手繪虛線環島路線 -->
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 w-full h-full pointer-events-none z-[5]">
              <polyline points="${routePoints}" fill="none" stroke="rgba(180,98,64,0.48)" stroke-width="0.95" stroke-dasharray="2.1 1.7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>

            <!-- 12 站圓點 -->
            ${board.map((s, i) => {
              const isHere = i === curPos && !customCoord;
              const isVis = visitedSlots.has(i);
              const dotCls = s.special === "bento"
                ? "bg-[#FFE6A3] border-white text-[#6E3B09]"
                : (s.special === "island"
                  ? "bg-[#7CC4E8] border-white text-white"
                  : (isVis ? "bg-[#E97A92] border-white text-white" : "border-[#E297A8] text-[#8E324B]"));
              const unvisStyle = (!s.special && !isVis) ? "background:rgba(255,253,249,0.96);" : "";
              return `<button type="button" data-mono-peek="${i}" data-mono-dot="${i}" title="${escapeHtmlSafe(s.name)}" style="left:${s.x}%;top:${s.y}%;transform:translate(-50%,-50%);${unvisStyle}" class="mono-dot-btn absolute w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 ${dotCls} text-[10px] font-black shadow-md flex items-center justify-center transition-transform ${isHere ? "scale-115 ring-2 ring-[#F7C768] z-20" : "z-10 hover:scale-110"}">
                ${s.special === "bento" ? "🍱" : (s.special === "island" ? "🚪" : s.slot)}
              </button>`;
            }).join("")}

            <!-- 小夥伴平滑慢速滑行棋子（原地更新座標與車種專屬速度） -->
            <div id="mono-pawn" style="left:${posX}%;top:${posY}%;transform:translate(-50%,-108%);transition:left 2600ms cubic-bezier(.35,.05,.35,1), top 2600ms cubic-bezier(.35,.05,.35,1);" class="absolute z-30 pointer-events-none flex flex-col items-center">
              <div class="relative w-11 h-11 rounded-full border-2 ${buddy.ring || "border-amber-400"} bg-white shadow-lg ring-2 ring-white">
                <img src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="w-full h-full object-cover rounded-full" />
                <span id="mono-pawn-badge" class="absolute -bottom-1 -right-1.5 w-5 h-5 rounded-full bg-[#FFFDF9] border border-[#DFB98C] text-[11px] flex items-center justify-center shadow-xs" style="display:${activeTransport && phase === "moving" ? "flex" : "none"};">${activeTransport ? activeTransport.icon : ""}</span>
              </div>
              <div class="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent border-t-[#D9822B] -mt-0.5"></div>
            </div>

            <!-- 右下外海：半透明目前位置站牌（移動中隱藏） -->
            <button id="btn-mono-reopen-card" type="button" class="absolute bottom-2 right-2 z-20 max-w-[56%] px-2.5 py-1.5 rounded-2xl border border-[#DFB98C] shadow-md text-left active:scale-95 transition-transform" style="display:${phase !== "moving" ? "block" : "none"}; background:rgba(255,253,247,0.94); backdrop-filter:blur(4px);">
              <div class="text-[10px] font-black text-[#9C5A34] leading-tight truncate">第 ${slot.slot} 站・${escapeHtmlSafe(card.locationShort || card.locationFull)}</div>
              <div class="flex items-center justify-between gap-1 mt-0.5">
                <span class="text-xs font-black text-[#4E3119] truncate">${escapeHtmlSafe(card.zh)}</span>
                <span class="shrink-0 text-[10px] font-black text-[#8E2A4A] bg-[#FCEBF2] px-1.5 py-0.5 rounded-full">🔍</span>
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
                  <img src="${escapeHtmlSafe(ic.image)}" alt="${escapeHtmlSafe(ic.zh)}" class="w-12 h-12 rounded-lg object-contain" />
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
            <button id="btn-mono-roll" type="button" ${isBusy ? "disabled" : ""} class="sanrio-btn flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] text-sm sm:text-[15px] font-black shadow-xs ${isBusy ? "opacity-65" : ""}">
              ${phase === "rolling" ? `🎲 擲骰中…（${rollingFace || 1}）` : (phase === "moving" ? `${activeTransport ? activeTransport.icon : "🚂"} 慢慢出發中…` : (lastRoll ? `🎲 再擲一次（上次 ${lastRoll} 步）` : "🎲 擲骰子環島出發！"))}
            </button>
          </div>
        `}
      </div>

      <!-- 第二階段：到站繪本大圖卡（自動展開，空間完全釋放！） -->
      ${phase === "arrival" && arrivalData ? `
        <div id="mono-arrival-ov" class="fixed inset-0 z-[65] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4" style="animation: fadeIn 0.18s ease-out;">
          <div class="w-[95vw] max-w-[440px] max-h-[92dvh] flex flex-col rounded-3xl border-4 border-[#DFB98C] bg-[#FFFDF9] shadow-2xl overflow-hidden" style="animation: popIn 0.22s cubic-bezier(.22,1,.36,1);">
            <div class="px-3.5 py-2 bg-gradient-to-r from-[#FBF0DE] via-[#FFF6E5] to-[#FCEBF2] border-b border-[#EED3B1] flex items-center justify-between gap-2 shrink-0">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="px-2 py-0.5 rounded-full bg-white border border-[#DFB98C] text-[#6B4220] text-[11px] font-black shrink-0">第 ${arrivalData.slot.slot} 站</span>
                <span class="text-sm font-black text-[#4E3119] truncate">${escapeHtmlSafe(arrivalData.card.zh)}</span>
              </div>
              <span class="text-[11px] font-black text-[#8A623C] shrink-0">${escapeHtmlSafe(arrivalData.mood.tag)}</span>
            </div>

            <div class="p-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
              <!-- 滿版風景大圖 -->
              <div class="relative w-full rounded-2xl border-2 border-[#EED3B1] bg-[#FFFDF7] overflow-hidden shadow-2xs">
                <img src="${escapeHtmlSafe(arrivalData.card.image)}" alt="${escapeHtmlSafe(arrivalData.card.zh)}" class="w-full max-h-[295px] object-contain mx-auto bg-[#FFFDF7]" style="mix-blend-mode:multiply;" />
                <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full border border-[#DFB98C] text-[#6B4220] text-[10.5px] font-black" style="background:rgba(255,253,249,0.95);">${escapeHtmlSafe(arrivalData.card.locationFull)}</span>
                <span class="absolute top-2 right-2 px-2 py-0.5 rounded-full border border-[#84C9A8] text-[#1E5D46] text-[10.5px] font-black" style="background:rgba(228,247,237,0.96);">${arrivalData.visitCount <= 1 ? "🆕 首次造訪" : `✓ 第 ${arrivalData.visitCount} 次來訪`}</span>
              </div>

              <!-- 小夥伴聊天室（有變化性！） -->
              <div class="p-2.5 rounded-2xl bg-[#FFF9EE] border-2 border-[#EED3B1] flex items-start gap-2.5">
                <img src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="w-10 h-10 rounded-full object-cover border-2 ${buddy.ring || "border-amber-400"} bg-white shrink-0 mt-0.5" />
                <div class="min-w-0 flex-1 space-y-1">
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-xs font-black text-[#6B4220]">${escapeHtmlSafe(buddy.name)} 的旅途悄悄話</span>
                    <span class="text-[10.5px] font-bold text-[#9C6E3E]">${arrivalData.transport.icon} ${escapeHtmlSafe(arrivalData.transport.zh)}</span>
                  </div>
                  <p class="text-[13px] font-bold text-stone-800 leading-relaxed">${escapeHtmlSafe(arrivalData.chatLine)}</p>
                </div>
              </div>

              <!-- 若有對應第一冊美食，順手附小卡 -->
              ${arrivalData.nearbyFood ? `
                <div class="px-2.5 py-2 rounded-2xl bg-[#FFFDF7] border border-[#EED3B1] flex items-center gap-2.5">
                  <img src="${escapeHtmlSafe(arrivalData.nearbyFood.image)}" alt="${escapeHtmlSafe(arrivalData.nearbyFood.zh)}" class="w-11 h-11 rounded-xl object-contain bg-[#FFFDF7] shrink-0" style="mix-blend-mode:multiply;" />
                  <div class="min-w-0 flex-1">
                    <div class="text-[10.5px] font-black text-[#9C5A34]">🍽️ 順道美食情報${arrivalData.foodEaten ? "・⭐ 第 1 冊已吃過！" : ""}</div>
                    <div class="text-xs font-black text-[#4E3119] truncate">${escapeHtmlSafe(arrivalData.nearbyFood.zh)}（${escapeHtmlSafe(arrivalData.nearbyFood.en)}）</div>
                  </div>
                </div>` : ""}

              <!-- 偶發二選一輕互動（打破無腦連點） -->
              ${arrivalData.choiceEvent ? `
                <div class="p-2.5 rounded-2xl border-2 border-[#EAB5C9] space-y-2" style="background:rgba(252,235,242,0.72);">
                  <div class="text-xs font-black text-[#7D2B4C]">✨ ${escapeHtmlSafe(arrivalData.choiceEvent.prompt)}</div>
                  ${arrivalData.pickedChoice ? `
                    <div class="p-2 rounded-xl bg-white border border-[#EAB5C9] text-xs font-bold text-stone-800 leading-relaxed">${escapeHtmlSafe(arrivalData.pickedChoice)}</div>
                  ` : `
                    <div class="grid grid-cols-2 gap-1.5">
                      <button id="btn-mono-opt-a" type="button" class="sanrio-btn py-2 px-2 rounded-xl bg-white hover:bg-[#FFF5F8] border-2 border-[#E5A7BE] text-[#7D2B4C] text-xs font-black leading-tight">${escapeHtmlSafe(arrivalData.choiceEvent.optA.label)}</button>
                      <button id="btn-mono-opt-b" type="button" class="sanrio-btn py-2 px-2 rounded-xl bg-white hover:bg-[#FFF8EC] border-2 border-[#E3BC86] text-[#6E450A] text-xs font-black leading-tight">${escapeHtmlSafe(arrivalData.choiceEvent.optB.label)}</button>
                    </div>
                  `}
                </div>` : ""}

              <!-- 自然與人文小筆記＋英文朗讀 -->
              <div class="p-2.5 rounded-2xl bg-[#EFF9F3] border border-[#BDE2CE] space-y-1.5">
                <div class="text-xs font-bold text-[#1D563E] leading-relaxed">
                  <span class="font-black">🧭 自然與人文小筆記：</span>${escapeHtmlSafe(arrivalData.card.natureExplain)}
                </div>
                <div class="flex items-center justify-between gap-2 pt-1 border-t border-[#CBEAD9]">
                  <span class="text-[11.5px] font-black text-[#1F5373] leading-snug flex-1">${escapeHtmlSafe(arrivalData.card.phraseEn)}</span>
                  <button id="btn-mono-arr-say" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#BBD9EC] text-[#1F5373] text-[11px] font-black">🔊 唸英文</button>
                </div>
              </div>
            </div>

            <div class="p-2.5 border-t border-[#F0DEC4] bg-[#FFFDF9] shrink-0">
              <button id="btn-mono-arr-go" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] text-sm font-black shadow-xs">
                ✨ 蓋章繼續環島！
              </button>
            </div>
          </div>
        </div>` : ""}
    `;

    ov.querySelector("#btn-mono-close").onclick = () => { SFX.click(); closeGame(); };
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
    const arrSay = ov.querySelector("#btn-mono-arr-say");
    if (arrSay && arrivalData) arrSay.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(arrivalData.card.phraseEn || arrivalData.card.en, "en-US", 0.9);
    };
    const optA = ov.querySelector("#btn-mono-opt-a");
    if (optA && arrivalData && arrivalData.choiceEvent) optA.onclick = () => {
      SFX.win();
      stampsEarned += arrivalData.choiceEvent.optA.bonusStamp || 1;
      arrivalData.pickedChoice = arrivalData.choiceEvent.optA.reply;
      render();
    };
    const optB = ov.querySelector("#btn-mono-opt-b");
    if (optB && arrivalData && arrivalData.choiceEvent) optB.onclick = () => {
      SFX.win();
      stampsEarned += arrivalData.choiceEvent.optB.bonusStamp || 1;
      arrivalData.pickedChoice = arrivalData.choiceEvent.optB.reply;
      render();
    };
    const arrGo = ov.querySelector("#btn-mono-arr-go");
    if (arrGo) arrGo.onclick = () => {
      SFX.click();
      phase = "idle";
      arrivalData = null;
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
            d.classList.add("scale-115", "ring-2", "ring-[#F7C768]", "z-20");
            d.classList.remove("z-10");
            const ds = board[di];
            if (ds && !ds.special) {
              d.style.background = "";
              d.classList.remove("border-[#E297A8]", "text-[#8E324B]");
              d.classList.add("bg-[#E97A92]", "border-white", "text-white");
            }
          } else {
            d.classList.remove("scale-115", "ring-2", "ring-[#F7C768]", "z-20");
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
          phase = "idle";
          render();
          timers.push(setTimeout(() => {
            openArrivalForCurrent(tr, ic);
          }, 1400));
        }, 1100 + tr.glideMs + 300));
      };
    });

    // Dice Roll -> Reading Preview (1.5s) -> Per-Transport Slow Glide (2.8-4.0s/hop) -> Rest (1.4s) -> Arrival Card
    const rollBtn = ov.querySelector("#btn-mono-roll");
    if (rollBtn) rollBtn.onclick = () => {
      if (phase !== "idle") return;
      SFX.click();
      lapToast = "";
      phase = "rolling";
      customCoord = null;
      let ticks = 0;
      const rollTick = () => {
        rollingFace = 1 + (ticks % 3);
        const rBtnLive = ov.querySelector("#btn-mono-roll");
        if (rBtnLive) {
          rBtnLive.disabled = true;
          rBtnLive.classList.add("opacity-65");
          rBtnLive.textContent = `🎲 擲骰中…（${rollingFace}）`;
        }
        ticks += 1;
        if (ticks < 5) {
          timers.push(setTimeout(rollTick, 95));
        } else {
          const step = 1 + Math.floor(Math.random() * 3);
          lastRoll = step;
          rollingFace = step;
          phase = "moving";
          let remaining = step;
          let crossedLap = false;

          // 出發前 1.5 秒預告：讓孩子先讀完步數與交通工具再出發
          const firstNext = (curPos + 1) % board.length;
          const firstTr = getLegTransport(curPos, firstNext);
          activeTransport = firstTr;
          const startSlot = board[curPos] || board[0];
          moveBanner = `擲出 ${step} 步！準備搭車出發`;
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

            if (remaining > 0) {
              timers.push(setTimeout(doHop, tr.hopMs));
            } else {
              // 抵達終點：等滑行完全到位 -> 顯示站點 -> 停頓 1.4 秒看清落點 -> 展開大圖卡
              timers.push(setTimeout(() => {
                visitCounts[curPos] = (visitCounts[curPos] || 0) + 1;
                const landed = board[curPos];
                const landedCard = byId[landed.activeId] || all[0];
                if (crossedLap) {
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
                  phase = "idle";
                  render();
                  timers.push(setTimeout(() => {
                    openArrivalForCurrent(tr, landedCard);
                  }, 1400));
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

  const ov = document.createElement("div");
  ov.className = "fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-1.5 sm:p-3";
  document.body.appendChild(ov);

  const closeGame = () => {
    ov.remove();
    if (typeof onDone === "function") onDone();
  };

  const render = () => {
    const buddy = buddyPool[buddyIdx % buddyPool.length];
    const target = deck[idx];
    if (!target) {
      ov.innerHTML = `
        <div class="w-[94vw] max-w-[420px] rounded-3xl border-4 border-teal-300 bg-[#FFFDF7] p-5 text-center space-y-3 shadow-2xl">
          <div class="text-5xl">🗺️🎉</div>
          <div class="text-lg font-black text-teal-900">環島小導遊任務大成功！</div>
          <div class="text-xs font-bold text-stone-600">${escapeHtmlSafe(buddy.name)} 幫你頒發「台灣環島導遊金牌」囉！</div>
          <button id="btn-guide-finish" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-teal-500 text-white text-sm font-black">回到台灣地標圖鑑</button>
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
            <img src="./assets/images/pokedex6/landmarks_guide_bg.webp?v=6.18.0" alt="台灣海岸環島風景" class="w-full h-full object-cover object-center" />
            <div class="absolute bottom-2 left-2 flex items-center gap-1.5 border border-[#DFB98C] rounded-full px-2.5 py-1 shadow-sm" style="background:rgba(255,253,249,0.94);">
              <img src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="w-7 h-7 rounded-full object-cover border ${buddy.ring || "border-amber-400"}" />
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
              <button id="btn-guide-say" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-white border border-[#DFB98C] text-[#5C3A1E] text-[11px] font-black shadow-2xs">🔊 唸線索</button>
            </div>
            <div class="p-2.5 rounded-xl bg-white border-l-4 border-[#DFB98C] dex-detail-note text-sm font-black text-[#4E3119] leading-relaxed">${escapeHtmlSafe(clueText)}</div>
            ${maxClue < 3 && !solved ? `<button id="btn-guide-more" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-[#FFF0D6] hover:bg-[#FDE4BE] border border-[#E3B77E] text-[#6E3B09] text-xs font-black">🐾 往前走！看第 ${maxClue + 1} 條線索</button>` : ""}
          </div>

          ${feedback ? `
            <div class="p-2.5 rounded-2xl ${solved ? "bg-[#EFF9F3] border-[#9CD4B6] text-[#1D563E]" : "bg-[#FFF6E5] border-[#E6C584] text-[#6E450A]"} border-2 text-xs font-black space-y-2">
              <div>${escapeHtmlSafe(feedback)}</div>
              ${solved ? `
                <div class="flex items-center gap-1.5 flex-wrap">
                  <button id="btn-guide-zoom" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-[#9CD4B6] text-[#1D563E] text-[11px] font-black">🔍 放大看故事</button>
                  ${nearbyFood ? `<button id="btn-guide-food" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#FFF3DF] border border-[#E3B77E] text-[#6E3B09] text-[11px] font-black">🍽️ 順道吃：${escapeHtmlSafe(nearbyFood.zh)}</button>` : ""}
                  <button id="btn-guide-next" type="button" class="sanrio-btn ml-auto px-3 py-1 rounded-full bg-[#E8F6F8] border-2 border-[#9CCED8] text-[#1A5563] text-xs font-black">下一題 ➡️</button>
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
                <img src="${escapeHtmlSafe(c.image)}" alt="${escapeHtmlSafe(c.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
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
        unlocked: true, accentBorder: "border-sky-300", btnGrad: "from-sky-500 to-teal-500"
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
  const PIN_SVG = `<svg viewBox="0 0 24 24" class="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 inline-block" aria-hidden="true"><path d="M12 2.5C8.1 2.5 5 5.5 5 9.4c0 4.9 5.9 10.6 6.4 11.1.3.3.9.3 1.2 0 .5-.5 6.4-6.2 6.4-11.1 0-3.9-3.1-6.9-7-6.9z" fill="#C86458" stroke="#8F3F36" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="9.3" r="2.6" fill="#FFF7EE"/></svg>`;
  let stampIdx = 0;
  let foodStickerOn = false;
  let mailedMsg = "";

  const ov = document.createElement("div");
  ov.className = "fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-1.5 sm:p-3";
  document.body.appendChild(ov);

  const closeGame = () => {
    ov.remove();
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
            <img src="./assets/images/icon_mail_new.webp" alt="" class="w-5 h-5 object-contain" />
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
          <img src="./assets/images/pokedex6/landmarks_postcard_bg.webp" alt="台灣環島明信片" class="absolute inset-0 w-full h-full object-cover object-center" />

          <!-- Left Photo Frame (100% clean, zero overlay text) -->
          <div class="absolute z-10 rounded-lg overflow-hidden bg-[#FFFDF7] flex items-center justify-center" style="left:11%; top:15.5%; width:45%; height:67.5%;">
            <img src="${escapeHtmlSafe(card.image)}" alt="${escapeHtmlSafe(card.zh)}" class="w-full h-full object-cover" />
          </div>

          <!-- Optional Vol. 1 Dual-Master Food Sticker (v6.28.1: sits cleanly on top of photo frame corner) -->
          ${isDualMaster && foodStickerOn && nearbyFood ? `
            <div class="absolute z-30 rounded-xl bg-white p-0.5 shadow-lg border-2 border-white flex items-center justify-center pointer-events-none" style="left:53.5%; top:9.5%; width:16%; aspect-ratio:1/1; z-index:35; transform:rotate(-8deg); animation: popIn 0.22s cubic-bezier(.22,1,.36,1);">
              <img src="${escapeHtmlSafe(nearbyFood.image)}" alt="${escapeHtmlSafe(nearbyFood.zh)}" class="w-full h-full object-contain rounded-lg" />
            </div>` : ""}

          <!-- Top-Right Watercolor Stamp Box (v6.29.1: soft linen border + feathered watercolor blend) -->
          <div class="absolute z-20 flex items-center justify-center rounded-md p-0.5 overflow-hidden" style="right:7.2%; top:10.2%; width:13.2%; height:20.8%; background:rgba(255,253,247,0.45); border:1px solid rgba(196,158,136,0.42); box-shadow:0 1px 3px rgba(120,85,60,0.10);">
            <img src="${escapeHtmlSafe(st.img)}" alt="${escapeHtmlSafe(st.label)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;filter:brightness(1.03) contrast(1.02);-webkit-mask-image:radial-gradient(ellipse 84% 84% at 50% 50%, #000 72%, transparent 100%);mask-image:radial-gradient(ellipse 84% 84% at 50% 50%, #000 72%, transparent 100%);" />
          </div>

          ${mailedMsg ? `
            <div class="absolute z-30 px-2 py-0.5 rounded-full border-2 border-rose-500/85 text-rose-800 text-[9.5px] font-black shadow-xs" style="right:21%; top:11.5%; background:rgba(255,253,249,0.96); transform:rotate(-11deg);">
              ✦ 已寄出
            </div>` : ""}

          <!-- Middle-Right Clean 3-Line Writing Area (Title + Hand-drawn Pin Location + Buddy Signature) -->
          <div class="absolute z-20 flex flex-col justify-center gap-1 text-left" style="left:67.4%; right:4.2%; top:34.5%; height:30.5%;">
            <div class="text-[11.5px] sm:text-[12.5px] font-black text-[#4E3119] leading-tight truncate">${escapeHtmlSafe(card.zh)}</div>
            <div class="flex items-center gap-0.5 text-[9.5px] sm:text-[10.5px] font-bold text-[#9C443A] leading-tight min-w-0">
              ${PIN_SVG}
              <span class="truncate">${escapeHtmlSafe(card.locationFull)}</span>
            </div>
            <div class="flex items-center gap-1 pt-0.5 min-w-0">
              <img src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="w-4 h-4 rounded-full object-cover border border-[#DFB98C] shrink-0" />
              <span class="text-[9.5px] sm:text-[10px] font-black text-[#6E4A28] truncate">From ${escapeHtmlSafe(buddy.name)}</span>
            </div>
          </div>
        </div>

        <!-- Audio + English Sentence Bar -->
        <div class="p-2.5 rounded-2xl bg-white border border-[#EED3B1] flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="text-xs font-black text-[#4E3119] leading-snug">${escapeHtmlSafe(card.phraseEn)}</div>
            <div class="text-[11.5px] font-bold text-stone-600 mt-0.5">${escapeHtmlSafe(card.phraseZh)}</div>
          </div>
          <button id="btn-pc-say" type="button" class="sanrio-btn shrink-0 px-3 py-1.5 rounded-full bg-[#EFF7FC] hover:bg-[#E1F1FA] border border-[#BBD9EC] text-[#1F5373] text-xs font-black shadow-2xs">🔊 朗讀</button>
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
            <button id="btn-pc-prev-lm" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 border-2 border-[#E6CBA4] text-xs font-black text-[#5C3A1E]">⬅️ 換景點</button>
            <div class="text-xs sm:text-[13px] font-black text-[#5C3A1E] truncate">${escapeHtmlSafe(card.zh)} (${lmIdx + 1}/${all.length})</div>
            <button id="btn-pc-next-lm" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 border-2 border-[#E6CBA4] text-xs font-black text-[#5C3A1E]">換景點 ➡️</button>
          </div>
          <div class="grid grid-cols-3 gap-1.5">
            ${STAMPS.map((s, i) => `<button type="button" data-pc-stamp="${i}" class="pc-stamp-btn sanrio-btn py-1.5 px-1.5 rounded-xl border-2 text-[11.5px] font-black flex items-center justify-center gap-1 ${i === stampIdx ? "bg-[#FFEDD5] border-[#DF9B52] text-[#6E3B09] shadow-2xs" : "bg-white border-[#EAD8C0] text-stone-700 hover:bg-amber-50/50"}"><img src="${escapeHtmlSafe(s.img)}" alt="" class="w-5 h-5 object-contain shrink-0 rounded-xs" style="mix-blend-mode:multiply;" /><span class="truncate">${s.label}</span></button>`).join("")}
          </div>
          <button id="btn-pc-celebrate" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] text-sm font-black shadow-xs flex items-center justify-center gap-1.5">
            <img src="./assets/images/icon_mail_new.webp" alt="" class="w-5 h-5 object-contain" />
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
