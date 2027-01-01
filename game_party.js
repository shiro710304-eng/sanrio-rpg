// 布丁狗＆帕恰狗的知識大冒險｜模組：game_party.js (v6.50.51)
// 此檔案由 split_phase2.py 自動自 index.html 拆出，請依序於 index.html 載入。

// ====== v4.2.0: PERSISTENT PARTY ROOM + ROOM CHAT + GIANT TUG + DUAL-UPRIGHT HUD + 6 ONLINE MODES ======
const FIREBASE_RTDB_URL = "https://sanrio-rpg-default-rtdb.asia-southeast1.firebasedatabase.app";
const COOP_DAILY_REWARD_CAP = 5;

// =========================================================================
// v6.50.47: 方案 B 出題範圍篩選（年級 × 科目 × 上下學期／自選 1–6 關）
//           ＋ 房主統一抽題寫入房間（防暴雷佔位符）＋ 跨年級錯題本保護
//           ＋ 連線固定專屬 VIP 房（依 familyKey 雜湊隔離，預留 vipAllowed 權限）
// =========================================================================
const PARTY_GRADE_LIST = [
  { code: "G1", short: "小一", full: "一年級", num: 1 },
  { code: "G2", short: "小二", full: "二年級", num: 2 },
  { code: "G3", short: "小三", full: "三年級", num: 3 },
  { code: "G4", short: "小四", full: "四年級", num: 4 },
  { code: "G5", short: "小五", full: "五年級", num: 5 },
  { code: "G6", short: "小六", full: "六年級", num: 6 }
];
const PARTY_SUBJ_LIST = ["全五科", "國語", "數學", "自然", "社會", "英文"];
const PARTY_SCOPE_LIST = [
  { id: "all",    label: "全學年" },
  { id: "sem1",   label: "上學期" },
  { id: "sem2",   label: "下學期" },
  { id: "custom", label: "自選 ▾" }
];
const PARTY_VIP_SCOPE_KEY = "sanrio_rpg_vip_scope_v1";
const PARTY_VIP_STALE_MS = 3 * 60 * 1000;

// =========================================================================
// v6.50.51: 連線 2～4 人派對房完整版（players/{uid} 防互蓋）
// - 3×3 奪地戰：維持 3×3 九宮格（4色馬卡龍・連線直勝＋滿盤比格數＋答對數決勝）
// - 星光拔河賽：開放 2v2（4人・8格）與 1v2（3人・可切單人隊力氣×2/×1・10/8格）
//   改採各玩家 pullTotal 差值倒推 ropePos，多人同時猛拉絕不互蓋
// - 協力打魔王：依 totalDmg + shieldDone 單調倒推血量
// - 既有 2 人房節點與 host/guest 欄位完全向下相容
// =========================================================================
const PARTY_MAX_PLAYERS = 4;
const PARTY_PLAYER_COLORS = [
  { key: "yellow", slot: 1, tag: "P1", label: "奶油黃", bg: "bg-amber-100",   border: "border-amber-400",   text: "text-amber-950",   bar: "bg-amber-400",   ring: "ring-amber-300" },
  { key: "blue",   slot: 2, tag: "P2", label: "粉藍",   bg: "bg-sky-100",     border: "border-sky-400",     text: "text-sky-950",     bar: "bg-sky-400",     ring: "ring-sky-300" },
  { key: "pink",   slot: 3, tag: "P3", label: "柔粉",   bg: "bg-pink-100",    border: "border-pink-400",    text: "text-pink-950",    bar: "bg-pink-400",    ring: "ring-pink-300" },
  { key: "mint",   slot: 4, tag: "P4", label: "薄荷綠", bg: "bg-emerald-100", border: "border-emerald-400", text: "text-emerald-950", bar: "bg-emerald-400", ring: "ring-emerald-300" }
];
const PARTY_ALIVE_STALE_MS = 22000;

function getPlayerColorBySlot(slot) {
  const idx = Math.max(0, Math.min(3, (Number(slot) || 1) - 1));
  return PARTY_PLAYER_COLORS[idx];
}

function getDefaultTugTeam(slot, totalCount) {
  const s = Number(slot) || 1;
  const n = Number(totalCount) || 2;
  if (n <= 2) return s === 1 ? "left" : "right";
  if (n === 3) return s === 1 ? "left" : "right"; // 1v2: 房主單人左隊 vs 2 人右隊（可在準備室對調）
  return (s === 1 || s === 3) ? "left" : "right"; // 2v2: P1+P3 左隊 vs P2+P4 右隊
}

function getRoomPlayersArray(d) {
  if (!d) return [];
  const byUid = new Map();
  if (d.players && typeof d.players === "object") {
    Object.entries(d.players).forEach(([uid, p]) => {
      if (!p || typeof p !== "object") return;
      byUid.set(uid, { uid, ...p, slot: Number(p.slot) || 0 });
    });
  }
  // Backward-compat: merge legacy host / guest if not already inside players
  if (d.host && typeof d.host === "object") {
    const hUid = d.hostUid || "host";
    if (!byUid.has(hUid)) {
      byUid.set(hUid, {
        uid: hUid, role: "host", slot: 1, joinedAt: d.createdAt || 0,
        heartbeat: d.hostHeartbeat || 0, correct: d.host.score || 0, dmgDealt: 0, pullTotal: 0,
        shieldHit: !!d.shieldHostHit, stealsLeft: d.stealsHost ?? 2, done: false,
        ...d.host
      });
    } else if (!byUid.get(hUid).heartbeat && d.hostHeartbeat) {
      byUid.get(hUid).heartbeat = d.hostHeartbeat;
    }
  }
  if (d.guest && typeof d.guest === "object") {
    const gUid = d.guestUid || "guest";
    if (!byUid.has(gUid)) {
      byUid.set(gUid, {
        uid: gUid, role: "guest", slot: 2, joinedAt: (d.createdAt || 0) + 1,
        heartbeat: d.guestHeartbeat || 0, correct: d.guest.score || 0, dmgDealt: 0, pullTotal: 0,
        shieldHit: !!d.shieldGuestHit, stealsLeft: d.stealsGuest ?? 2, done: false,
        ...d.guest
      });
    } else if (!byUid.get(gUid).heartbeat && d.guestHeartbeat) {
      byUid.get(gUid).heartbeat = d.guestHeartbeat;
    }
  }
  const arr = Array.from(byUid.values());
  arr.sort((a, b) => (a.slot || 99) - (b.slot || 99) || (a.joinedAt || 0) - (b.joinedAt || 0));
  const usedSlots = new Set();
  arr.forEach(p => {
    if (p.slot >= 1 && p.slot <= 4 && !usedSlots.has(p.slot)) {
      usedSlots.add(p.slot);
    } else {
      const free = [1, 2, 3, 4].find(s => !usedSlots.has(s)) || 1;
      p.slot = free;
      usedSlots.add(free);
    }
  });
  arr.sort((a, b) => a.slot - b.slot);
  return arr;
}

function getRoomTugInfo(d) {
  const players = getRoomPlayersArray(d);
  const totalCount = players.length;
  const assignMap = {};
  let leftPlayers = [];
  let rightPlayers = [];
  players.forEach(p => {
    const rawT = (p.team === "left" || p.team === "right") ? p.team : getDefaultTugTeam(p.slot, totalCount);
    assignMap[p.uid] = rawT;
    if (rawT === "left") leftPlayers.push(p);
    else rightPlayers.push(p);
  });
  // Safety guard: never allow an empty team when >= 2 players exist
  if (totalCount >= 2 && (!leftPlayers.length || !rightPlayers.length)) {
    leftPlayers = [];
    rightPlayers = [];
    players.forEach(p => {
      const dt = getDefaultTugTeam(p.slot, totalCount);
      assignMap[p.uid] = dt;
      if (dt === "left") leftPlayers.push(p);
      else rightPlayers.push(p);
    });
  }
  const is1v2 = (leftPlayers.length === 1 && rightPlayers.length === 2) || (leftPlayers.length === 2 && rightPlayers.length === 1);
  const is2v2 = totalCount === 4 && leftPlayers.length === 2 && rightPlayers.length === 2;
  const soloTeam = is1v2 ? (leftPlayers.length === 1 ? "left" : "right") : "";
  const soloBoost = !(d && d.tugSoloBoost === false);
  const computedMax = totalCount <= 2 ? 6 : (is1v2 && soloBoost ? 10 : 8);
  const maxSteps = (d && Number(d.tugMaxSteps) >= 6 && d.status === "playing") ? Number(d.tugMaxSteps) : computedMax;
  const hasPullTotal = players.some(p => Number(p.pullTotal) > 0);
  const leftPullSum = leftPlayers.reduce((s, p) => s + Math.max(0, Number(p.pullTotal) || 0), 0);
  const rightPullSum = rightPlayers.reduce((s, p) => s + Math.max(0, Number(p.pullTotal) || 0), 0);
  const rawPos = hasPullTotal ? (rightPullSum - leftPullSum) : (Number((d && d.ropePos) || 0));
  const ropePos = Math.max(-maxSteps, Math.min(maxSteps, rawPos));
  const teamLabelLeft = is1v2 ? (soloTeam === "left" ? "單人隊" : "雙人隊") : (totalCount >= 3 ? "左隊" : ((leftPlayers[0] && leftPlayers[0].name) || "左方"));
  const teamLabelRight = is1v2 ? (soloTeam === "right" ? "單人隊" : "雙人隊") : (totalCount >= 3 ? "右隊" : ((rightPlayers[0] && rightPlayers[0].name) || "右方"));
  return {
    players, leftPlayers, rightPlayers,
    isMulti: totalCount >= 3, is1v2, is2v2, soloTeam, soloBoost,
    maxSteps, leftPullSum, rightPullSum, ropePos,
    teamLabelLeft, teamLabelRight,
    getTeamOf: (uid) => assignMap[uid] || "left"
  };
}

function allocateFreePartySlot(playersArr) {
  const used = new Set((playersArr || []).map(p => Number(p.slot) || 0));
  return [2, 3, 4].find(s => !used.has(s)) || 0;
}

function makePartyPlayerObj(nick, heroId, role, slot, overrides = {}) {
  return {
    name: nick || (role === "host" ? "房主" : "好友"),
    title: (typeof getComposedTitleText === "function" ? getComposedTitleText() : ""),
    hero: heroId || (role === "host" ? "purin" : "pochacco"),
    petId: (Array.isArray(state.activeMiniPets) && state.activeMiniPets[0]) || "",
    role,
    slot,
    team: getDefaultTugTeam(slot, Math.max(2, slot)),
    joinedAt: Date.now(),
    heartbeat: Date.now(),
    ready: false,
    score: 0,
    correct: 0,
    dmgDealt: 0,
    pullTotal: 0,
    shieldHit: false,
    stealsLeft: 2,
    done: false,
    ...overrides
  };
}

function applyFlatPatchLocal(baseObj, patch) {
  const out = baseObj && typeof baseObj === "object" ? { ...baseObj } : {};
  if (!patch || typeof patch !== "object") return out;
  if (baseObj && baseObj.players && typeof baseObj.players === "object") {
    out.players = {};
    Object.entries(baseObj.players).forEach(([k, v]) => {
      out.players[k] = (v && typeof v === "object") ? { ...v } : v;
    });
  }
  Object.entries(patch).forEach(([path, val]) => {
    if (!path.includes("/")) {
      out[path] = val;
      return;
    }
    const segs = path.split("/");
    let cur = out;
    for (let i = 0; i < segs.length - 1; i++) {
      const seg = segs[i];
      if (!cur[seg] || typeof cur[seg] !== "object") cur[seg] = {};
      else cur[seg] = { ...cur[seg] };
      cur = cur[seg];
    }
    const last = segs[segs.length - 1];
    if (val === null) delete cur[last];
    else cur[last] = val;
  });
  return out;
}

function getMyRoomUid() {
  return (onlineRoom && onlineRoom.myUid) || getOnlineClientId();
}

function getMyRoomPlayer(d, myUid) {
  const arr = getRoomPlayersArray(d);
  return arr.find(p => p.uid === myUid) || arr.find(p => onlineRoom && p.role === onlineRoom.role) || arr[0] || null;
}

function isPartyPlayerAlive(p, nowTs = Date.now(), staleMs = PARTY_ALIVE_STALE_MS) {
  if (!p) return false;
  const hb = Number(p.heartbeat || 0);
  if (!hb) return true;
  return (nowTs - hb) < staleMs;
}

function getCurrentTurnPlayer(d) {
  const arr = getRoomPlayersArray(d);
  if (!arr.length) return null;
  const t = d && d.turn;
  return arr.find(p => p.uid === t)
    || arr.find(p => p.role === t && (arr.length <= 2 || t === "host"))
    || arr[0];
}

function isMyOnlineTurn(d, myUid, myRole) {
  const cur = getCurrentTurnPlayer(d);
  if (!cur) return false;
  return cur.uid === myUid || (getRoomPlayersArray(d).length <= 2 && cur.role === myRole);
}

function getNextTurnPlayer(d, curKey) {
  const arr = getRoomPlayersArray(d);
  if (!arr.length) return null;
  const now = Date.now();
  let curIdx = arr.findIndex(p => p.uid === curKey);
  if (curIdx < 0) curIdx = arr.findIndex(p => p.role === curKey);
  if (curIdx < 0) curIdx = 0;
  for (let step = 1; step <= arr.length; step++) {
    const cand = arr[(curIdx + step) % arr.length];
    if (isPartyPlayerAlive(cand, now, PARTY_ALIVE_STALE_MS)) return cand;
  }
  return arr[(curIdx + 1) % arr.length];
}

function getPlayerTileCounts(board) {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
  (Array.isArray(board) ? board : []).forEach(v => {
    const s = Number(v) || 0;
    if (s >= 1 && s <= 4) counts[s] += 1;
  });
  return counts;
}

// v6.50.51: 3×3 奪地戰勝負判定（連線直勝＋滿盤比格數＋答對題數平手決勝）
function evaluateTerritoryResult(board, playersArr = null) {
  const b = Array.isArray(board) ? board : [0,0,0,0,0,0,0,0,0];
  const counts = getPlayerTileCounts(b);
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const [a, c1, c2] of lines) {
    if (b[a] > 0 && b[a] === b[c1] && b[c1] === b[c2]) {
      return { type: "line", winnerSlot: b[a], winnerSlots: [b[a]], counts, line: [a, c1, c2] };
    }
  }
  if (b.every(x => (Number(x) || 0) > 0)) {
    const pList = (Array.isArray(playersArr) && playersArr.length)
      ? playersArr
      : [1, 2, 3, 4].filter(s => counts[s] > 0).map(s => ({ slot: s, correct: 0, score: counts[s] }));
    const ranked = pList.map(p => ({
      slot: Number(p.slot) || 0,
      tiles: counts[Number(p.slot) || 0] || 0,
      correct: Number(p.correct != null ? p.correct : p.score) || 0
    })).sort((a, b2) => b2.tiles - a.tiles || b2.correct - a.correct);
    if (!ranked.length) return { type: "tie", winnerSlot: 0, winnerSlots: [], counts };
    const top = ranked[0];
    const tiedByTiles = ranked.filter(x => x.tiles === top.tiles);
    if (tiedByTiles.length === 1) {
      return { type: "count", winnerSlot: top.slot, winnerSlots: [top.slot], counts, usedTieBreak: false };
    }
    const tiedAll = tiedByTiles.filter(x => x.correct === top.correct);
    if (tiedAll.length === 1) {
      return { type: "count", winnerSlot: top.slot, winnerSlots: [top.slot], counts, usedTieBreak: true };
    }
    return { type: "tie", winnerSlot: 0, winnerSlots: tiedAll.map(x => x.slot), counts };
  }
  return null;
}

function getRoomBossScaledMaxHp(playerCount) {
  const n = Math.max(2, Math.min(4, Number(playerCount) || 2));
  if (n === 3) return 2800;
  if (n === 4) return 3600;
  return 2000;
}

function getRoomBossTotalDmg(d) {
  if (!d) return 0;
  const players = getRoomPlayersArray(d);
  let sumDmg = 0;
  let hasPerPlayer = false;
  players.forEach(p => {
    const dm = Number(p && p.dmgDealt);
    if (Number.isFinite(dm) && dm > 0) { sumDmg += dm; hasPerPlayer = true; }
  });
  if (hasPerPlayer) return sumDmg + (d.shieldDone ? 350 : 0);
  const maxHp = Number(d.bossMaxHp || 2000);
  return Math.max(0, maxHp - Number(d.bossHp ?? maxHp));
}

function getRoomBossRemainingHp(d) {
  const maxHp = Number((d && d.bossMaxHp) || 2000);
  if (!d) return maxHp;
  const rem = Math.max(0, maxHp - getRoomBossTotalDmg(d));
  const halfHp = Math.round(maxHp / 2);
  if (d.shieldActive && !d.shieldDone && rem < halfHp) return halfHp;
  return rem;
}

function getRoomBossTotalHits(d) {
  const players = getRoomPlayersArray(d);
  const sum = players.reduce((s, p) => s + Math.max(0, Number((p && p.score) || 0)), 0);
  if (sum > 0) return sum;
  return Math.max(0, Number((d && d.teamCombo) || 0));
}

function buildPartyMultiScoreStripHtml(d, myUid) {
  const list = getRoomPlayersArray(d);
  if (list.length <= 2) return "";
  const sorted = [...list].sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0));
  const topScore = Number((sorted[0] && sorted[0].score) || 0);
  return `
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
      ${list.map((p) => {
        const col = getPlayerColorBySlot(p.slot);
        const isMe = p.uid === myUid;
        const isTop = topScore > 0 && (Number(p.score) || 0) === topScore;
        const alive = isMe || isPartyPlayerAlive(p);
        return `
          <div class="p-1.5 rounded-xl border-2 ${col.bg} ${col.border} flex items-center gap-1.5 min-w-0 ${isMe ? "ring-2 ring-indigo-400" : ""} ${!alive ? "opacity-55" : ""}">
            <img src="${resolvePartyAvatar(p.hero).img}" decoding="sync" class="w-7 h-7 rounded-full bg-white object-contain shrink-0" alt="" />
            <div class="min-w-0 flex-1 leading-tight">
              <div class="text-[11px] font-black ${col.text} truncate">${isTop ? "👑 " : ""}${escapeHtmlSafe(p.name || "玩家")}${isMe ? "(你)" : ""}</div>
              <div class="text-[10px] font-black text-stone-700 tabular-nums">${Number(p.score) || 0} 分${p.done ? " ✅" : ""}</div>
            </div>
          </div>`;
      }).join("")}
    </div>`;
}

function buildPartyMultiRaceBarsHtml(d, myUid, maxVal, unitLabel = "") {
  const list = getRoomPlayersArray(d);
  const m = Math.max(1, Number(maxVal) || 15);
  return `
    <div class="p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-pink-200 space-y-1.5 text-[11px] font-black">
      ${list.map(p => {
        const col = getPlayerColorBySlot(p.slot);
        const val = Number(p.score) || 0;
        const pct = Math.max(5, Math.min(92, Math.round((Math.min(m, val) / m) * 86) + 5));
        const isMe = p.uid === myUid;
        return `
          <div class="space-y-0.5">
            <div class="flex items-center justify-between gap-1 text-[10.5px]">
              <span class="${col.text} truncate">${col.tag}・${escapeHtmlSafe(p.name || "玩家")}${isMe ? "(你)" : ""}${p.done ? " ✅" : ""}</span>
              <span class="tabular-nums text-stone-700 shrink-0">${val}${unitLabel}</span>
            </div>
            <div class="relative h-5 rounded-full bg-stone-100 border border-stone-200 overflow-hidden flex items-center px-1.5">
              <div class="h-2 rounded-full ${col.bar} transition-all duration-300" style="width:${pct}%"></div>
              <img src="${resolvePartyAvatar(p.hero).img}" decoding="sync" class="w-4 h-4 rounded-full bg-white object-contain border border-white shadow absolute top-0 transition-all duration-300" style="left:calc(${pct}% - 9px);" alt="" />
              <span class="absolute right-1.5 text-[9px]">🏁</span>
            </div>
          </div>`;
      }).join("")}
    </div>`;
}

function buildPartyTurnChipsHtml(d, myUid, mode) {
  const list = getRoomPlayersArray(d);
  const curTurnP = getCurrentTurnPlayer(d);
  const nextP = (mode === "bomb" && curTurnP) ? getNextTurnPlayer(d, curTurnP.uid) : null;
  const counts = mode === "territory" ? getPlayerTileCounts(d.board) : null;
  const gridCls = list.length >= 3 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2";
  return `
    <div class="grid ${gridCls} gap-1.5">
      ${list.map(p => {
        const col = getPlayerColorBySlot(p.slot);
        const isMe = p.uid === myUid;
        const isTurn = curTurnP && p.uid === curTurnP.uid;
        const isNext = mode === "bomb" && nextP && p.uid === nextP.uid && nextP.uid !== curTurnP.uid;
        const alive = isMe || isPartyPlayerAlive(p);
        const subInfo = mode === "territory"
          ? `${counts[p.slot] || 0}格・🎟️×${p.stealsLeft != null ? p.stealsLeft : (p.slot === 1 ? (d.stealsHost ?? 2) : (d.stealsGuest ?? 2))}`
          : (mode === "bomb" ? (isTurn ? "💣 持彈中" : (isNext ? "➜ 下一棒" : `傳${Number(p.score) || 0}次`)) : `${Number(p.score) || 0}分`);
        return `
          <div class="px-2 py-1 rounded-xl border-2 ${col.bg} ${col.border} flex items-center gap-1.5 min-w-0 transition-all ${isTurn ? "ring-2 ring-rose-400 scale-[1.02] shadow-xs" : ""} ${!alive ? "opacity-50" : ""}">
            <img src="${resolvePartyAvatar(p.hero).img}" decoding="sync" class="w-6 h-6 rounded-full bg-white object-contain shrink-0" alt="" />
            <div class="min-w-0 flex-1 leading-tight text-left">
              <div class="text-[10.5px] font-black ${col.text} truncate">${col.tag} ${escapeHtmlSafe(p.name || "玩家")}${isMe ? "(你)" : ""}</div>
              <div class="text-[9.5px] font-bold text-stone-700 truncate">${!alive ? "🟡 離線跳過" : subInfo}</div>
            </div>
          </div>`;
      }).join("")}
    </div>`;
}

function resetAllPlayersForRoundPatch(playersArr, firstTurnUid = "", mode = "territory") {
  const list = Array.isArray(playersArr) ? playersArr : [];
  const patch = {};
  const isTwo = list.length <= 2;
  list.forEach(p => {
    const steals = isTwo ? ((firstTurnUid && p.uid === firstTurnUid) ? 2 : 3) : 2;
    patch[`players/${p.uid}/score`] = 0;
    patch[`players/${p.uid}/correct`] = 0;
    patch[`players/${p.uid}/dmgDealt`] = 0;
    patch[`players/${p.uid}/pullTotal`] = 0;
    patch[`players/${p.uid}/shieldHit`] = false;
    patch[`players/${p.uid}/done`] = false;
    patch[`players/${p.uid}/ready`] = false;
    patch[`players/${p.uid}/stealsLeft`] = steals;
  });
  return patch;
}

async function leaveOnlineRoomCleanly(roomCode, myRole, myUid, d, inMatch = false) {
  if (!roomCode) return;
  try {
    const now = Date.now();
    const me = getMyRoomPlayer(d, myUid) || (d && d[myRole]) || { name: myRole === "host" ? "房主" : "好友" };
    if (myRole === "host") {
      await fbReq("PATCH", `rooms/${roomCode}`, {
        status: "closed",
        closedBy: "host",
        closedByName: me.name || "房主",
        lastMsg: `房主 ${me.name || ""} 已離開房間`
      }).catch(() => {});
      return;
    }
    const all = getRoomPlayersArray(d);
    const remain = all.filter(p => p.uid !== myUid);
    const patch = { [`players/${myUid}`]: null };
    if (d && d.guestUid === myUid) {
      const altGuest = remain.find(p => p.role !== "host") || null;
      patch.guest = altGuest ? { name: altGuest.name, title: altGuest.title || "", hero: altGuest.hero || "pochacco", petId: altGuest.petId || "", score: altGuest.score || 0, ready: !!altGuest.ready } : null;
      patch.guestUid = altGuest ? altGuest.uid : "";
      patch.guestHeartbeat = altGuest ? (altGuest.heartbeat || now) : 0;
    }
    if (remain.length < 2) {
      patch.status = "waiting";
      if (inMatch) {
        patch.guestLeftInMatch = true;
        patch.guestLeftName = me.name || "好友";
        patch.guestLeftTs = now;
      }
      patch.lastMsg = `🚪 ${me.name || "好友"} 已離開房間`;
    } else {
      if (inMatch && d && (d.mode === "territory" || d.mode === "bomb") && isMyOnlineTurn(d, myUid, myRole)) {
        const fakeNextD = { ...d, players: { ...(d.players || {}) } };
        if (fakeNextD.players[myUid]) delete fakeNextD.players[myUid];
        const nextP = getNextTurnPlayer(fakeNextD, myUid);
        if (nextP) {
          patch.turn = nextP.uid;
          patch.turnToken = (d.turnToken || 1) + 1;
          patch.activeTile = -1;
        }
      }
      patch.lastMsg = `👋 ${me.name || "好友"} 已離開派對房（剩 ${remain.length} 人繼續）`;
    }
    await fbReq("PATCH", `rooms/${roomCode}`, patch).catch(() => {});
  } catch (_) {}
}
window.leaveOnlineRoomCleanly = leaveOnlineRoomCleanly;

let _partyLauncherScopeOpen = false; // 預設收合為 1 行摘要條

function getPartyGradeMetaSafe(code) {
  const norm = String(code || (typeof CLOUD_GRADE === "string" ? CLOUD_GRADE : "G4")).trim().toUpperCase();
  return PARTY_GRADE_LIST.find(g => g.code === norm) || PARTY_GRADE_LIST[3];
}

function getPartyMajorGradeCode() {
  if (typeof state === "object" && state && state.majorGrade) return getPartyGradeMetaSafe(state.majorGrade).code;
  return getPartyGradeMetaSafe(typeof CLOUD_GRADE === "string" ? CLOUD_GRADE : "G4").code;
}

function normalizePartyCustomStages(arr) {
  const clean = Array.from(new Set(
    (Array.isArray(arr) ? arr : [])
      .map(x => Number(x))
      .filter(n => Number.isInteger(n) && n >= 1 && n <= 6)
  )).sort((a, b) => a - b);
  return clean.length ? clean : [1, 2, 3];
}

function normalizePartyScope(raw) {
  const r = (raw && typeof raw === "object") ? raw : {};
  const defG = getPartyGradeMetaSafe(typeof CLOUD_GRADE === "string" ? CLOUD_GRADE : "G4").code;
  const grade = PARTY_GRADE_LIST.some(g => g.code === r.grade) ? r.grade : defG;
  const subject = PARTY_SUBJ_LIST.includes(r.subject) ? r.subject : "全五科";
  const scopeMode = ["all", "sem1", "sem2", "custom"].includes(r.scopeMode) ? r.scopeMode : "all";
  const customStages = normalizePartyCustomStages(r.customStages);
  return { grade, subject, scopeMode, customStages };
}

function extractStageNumFromId(stageId, fallbackNum = 0) {
  const m = String(stageId || "").match(/(\d+)$/);
  if (m) return Number(m[1]);
  return Number(fallbackNum) || 0;
}

function getAllowedStageNumsForScope(scopeMode, customStages) {
  if (scopeMode === "sem1") return new Set([1, 2, 3, 7]);
  if (scopeMode === "sem2") return new Set([4, 5, 6, 8]);
  if (scopeMode === "custom") return new Set(normalizePartyCustomStages(customStages));
  return new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]);
}

function formatStageNumsLabel(nums) {
  const arr = normalizePartyCustomStages(nums);
  if (arr.length === 1) return `第${arr[0]}關`;
  let isConsecutive = true;
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] !== arr[i - 1] + 1) { isConsecutive = false; break; }
  }
  if (isConsecutive) return `第${arr[0]}–${arr[arr.length - 1]}關`;
  return `第${arr.join("、")}關`;
}

function formatPartyScopeText(scopeMode, customStages, verbose = false) {
  if (scopeMode === "sem1") return verbose ? "上學期 1–3關" : "上學期";
  if (scopeMode === "sem2") return verbose ? "下學期 4–6關" : "下學期";
  if (scopeMode === "custom") return formatStageNumsLabel(customStages);
  return "全學年";
}

function formatPartySubjectShort(subj) {
  return (!subj || subj === "全五科" || subj === "全科") ? "全科" : subj;
}

function formatPartyScopeSummary(scope) {
  const s = normalizePartyScope(scope);
  return `${getPartyGradeMetaSafe(s.grade).full}・${formatPartySubjectShort(s.subject)}・${formatPartyScopeText(s.scopeMode, s.customStages, false)}`;
}

function resolvePartyTextForViewer(rawText) {
  const s = String(rawText == null ? "" : rawText);
  if (typeof resolveHeroStoryText === "function") return resolveHeroStoryText(s);
  const cinOk = !!(typeof state === "object" && state && (state.cinnamonUnlocked || state.cinnamorollUnlocked));
  return s
    .replace(/\{\{CIN_EN\}\}/g, cinOk ? "Cinnamoroll" : "Momo")
    .replace(/\{\{CIN_ZH\}\}/g, cinOk ? "大耳狗" : "雲朵好友");
}

function maskCinForSharedPack(rawText) {
  return String(rawText == null ? "" : rawText)
    .replace(/大耳狗/g, "{{CIN_ZH}}")
    .replace(/cinnamoroll/gi, "{{CIN_EN}}");
}

async function ensurePartyScopeBanksLoaded(gradeCode, subj) {
  const g = getPartyGradeMetaSafe(gradeCode).code;
  const isAll = !subj || subj === "全五科" || subj === "全科";
  if (isAll && typeof ensureAllSubjectBanksLoaded === "function") {
    await ensureAllSubjectBanksLoaded(g).catch(() => {});
  } else if (!isAll && typeof ensureSubjectBankLoaded === "function") {
    await ensureSubjectBankLoaded(g, subj).catch(() => {});
  }
}

function buildPartyScopeBoxHtml(prefix, scope, isOpen, opts = {}) {
  const s = normalizePartyScope(scope);
  const showSameQ = !!opts.showSameQ;
  const sameQ = opts.sameQ !== false;
  const customVisible = s.scopeMode === "custom";
  const wc = (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe : (x => x);
  const summaryTxt = formatPartyScopeSummary(s);

  return wc(`
    <div id="${prefix}-scope-box" class="rounded-2xl border-2 border-[#EEDAB8] bg-[#FFFDF9] p-2 space-y-2 shadow-2xs">
      <button type="button" id="${prefix}-scope-toggle" class="w-full flex items-center justify-between gap-2 text-left">
        <span class="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-black text-[#5C3A1E] min-w-0">
          <img src="./assets/images/icons/icon_mode_book.webp" alt="" decoding="sync" class="w-4 h-4 object-contain shrink-0" />
          <span id="${prefix}-scope-summary" class="truncate">出題：${escapeHtmlSafe(summaryTxt)}</span>
        </span>
        <span id="${prefix}-scope-caret" class="shrink-0 px-2.5 py-0.5 rounded-full bg-[#FFF0C8] border border-[#E5B05A] text-[#7A4A0A] text-[11px] font-black whitespace-nowrap">${isOpen ? "收起 ▴" : "調整 ▾"}</span>
      </button>

      <div id="${prefix}-scope-panel" class="${isOpen ? "" : "hidden"} pt-2 border-t border-[#F0E2CC] space-y-2 text-left">
        <!-- Row 1: Grade (Cream Yellow) -->
        <div class="space-y-1">
          <div class="text-[11px] font-black text-[#7A4A0A]">年級</div>
          <div class="grid grid-cols-6 gap-1">
            ${PARTY_GRADE_LIST.map(g => {
              const on = s.grade === g.code;
              return `<button type="button" data-sc-grade="${g.code}" class="${prefix}-sc-grade-btn py-1.5 px-0.5 rounded-xl border-2 font-black text-xs text-center whitespace-nowrap transition-colors ${on ? "bg-[#FFF0C8] border-[#E5B05A] text-[#7A4A0A] shadow-2xs" : "bg-[#FFFDF9] border-[#E8DAC6] text-stone-600"}">${g.short}</button>`;
            }).join("")}
          </div>
        </div>

        <!-- Row 2: Subject (Pastel Sky Blue) -->
        <div class="space-y-1">
          <div class="text-[11px] font-black text-[#1A5478]">科目</div>
          <div class="grid grid-cols-6 gap-1">
            ${PARTY_SUBJ_LIST.map(sub => {
              const on = s.subject === sub;
              const lbl = sub === "全五科" ? "全科" : sub;
              return `<button type="button" data-sc-subj="${sub}" class="${prefix}-sc-subj-btn py-1.5 px-0.5 rounded-xl border-2 font-black text-xs text-center whitespace-nowrap transition-colors ${on ? "bg-[#D7EFFA] border-[#7DBBE0] text-[#1A5478] shadow-2xs" : "bg-[#FFFDF9] border-[#E8DAC6] text-stone-600"}">${lbl}</button>`;
            }).join("")}
          </div>
        </div>

        <!-- Row 3: Semester & Scope (Soft Pink) -->
        <div class="space-y-1">
          <div class="text-[11px] font-black text-[#6E1F3F]">學期與範圍</div>
          <div class="grid grid-cols-4 gap-1">
            ${PARTY_SCOPE_LIST.map(sc => {
              const on = s.scopeMode === sc.id;
              return `<button type="button" data-sc-mode="${sc.id}" class="${prefix}-sc-mode-btn py-1.5 px-1 rounded-xl border-2 font-black text-xs text-center whitespace-nowrap transition-colors ${on ? "bg-[#FAD9E6] border-[#DF8EAA] text-[#6E1F3F] shadow-2xs" : "bg-[#FFFDF9] border-[#E8DAC6] text-stone-600"}">${sc.label}</button>`;
            }).join("")}
          </div>
        </div>

        <!-- Row 4: Custom 1-6 Stages (only when 自選 is selected) -->
        <div id="${prefix}-sc-custom-row" class="${customVisible ? "" : "hidden"} grid grid-cols-6 gap-1 pt-0.5">
          ${[1, 2, 3, 4, 5, 6].map(num => {
            const on = s.customStages.includes(num);
            return `<button type="button" data-sc-stage="${num}" class="${prefix}-sc-stage-btn py-1.5 px-0.5 rounded-lg border-2 font-black text-[11px] text-center whitespace-nowrap transition-colors ${on ? "bg-[#FAD9E6] border-[#DF8EAA] text-[#6E1F3F]" : "bg-[#FFFDF9] border-[#E8DAC6] text-stone-500"}">第${num}關</button>`;
          }).join("")}
        </div>

        <div class="flex items-center justify-between gap-2 flex-wrap pt-0.5">
          <span class="text-[10.5px] font-bold text-stone-500">💡 上學期含 1–3關與第7關；下學期含 4–6關與第8關</span>
          ${showSameQ ? `<button type="button" id="${prefix}-sc-sameq" class="sanrio-btn shrink-0 px-2 py-0.5 rounded-full border text-[10.5px] font-black whitespace-nowrap ${sameQ ? "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78]" : "bg-[#FFF0C8] border-[#E5B05A] text-[#7A4A0A]"}">${sameQ ? "🎯 房主統一抽題" : "📚 各自年級出題"}</button>` : ""}
        </div>
      </div>
    </div>`);
}

function bindPartyScopeBox(container, prefix, getScopeFn, onChangeFn, opts = {}) {
  if (!container) return;
  const panel = container.querySelector(`#${prefix}-scope-panel`);
  const toggleBtn = container.querySelector(`#${prefix}-scope-toggle`);
  const caret = container.querySelector(`#${prefix}-scope-caret`);
  const summaryEl = container.querySelector(`#${prefix}-scope-summary`);
  const customRow = container.querySelector(`#${prefix}-sc-custom-row`);

  const syncVisual = () => {
    const s = normalizePartyScope(getScopeFn());
    if (summaryEl) summaryEl.textContent = `出題：${formatPartyScopeSummary(s)}`;
    container.querySelectorAll(`.${prefix}-sc-grade-btn`).forEach(b => {
      const on = b.dataset.scGrade === s.grade;
      b.className = `${prefix}-sc-grade-btn py-1.5 px-0.5 rounded-xl border-2 font-black text-xs text-center whitespace-nowrap transition-colors ${on ? "bg-[#FFF0C8] border-[#E5B05A] text-[#7A4A0A] shadow-2xs" : "bg-[#FFFDF9] border-[#E8DAC6] text-stone-600"}`;
    });
    container.querySelectorAll(`.${prefix}-sc-subj-btn`).forEach(b => {
      const on = b.dataset.scSubj === s.subject;
      b.className = `${prefix}-sc-subj-btn py-1.5 px-0.5 rounded-xl border-2 font-black text-xs text-center whitespace-nowrap transition-colors ${on ? "bg-[#D7EFFA] border-[#7DBBE0] text-[#1A5478] shadow-2xs" : "bg-[#FFFDF9] border-[#E8DAC6] text-stone-600"}`;
    });
    container.querySelectorAll(`.${prefix}-sc-mode-btn`).forEach(b => {
      const on = b.dataset.scMode === s.scopeMode;
      b.className = `${prefix}-sc-mode-btn py-1.5 px-1 rounded-xl border-2 font-black text-xs text-center whitespace-nowrap transition-colors ${on ? "bg-[#FAD9E6] border-[#DF8EAA] text-[#6E1F3F] shadow-2xs" : "bg-[#FFFDF9] border-[#E8DAC6] text-stone-600"}`;
    });
    if (customRow) customRow.classList.toggle("hidden", s.scopeMode !== "custom");
    container.querySelectorAll(`.${prefix}-sc-stage-btn`).forEach(b => {
      const on = s.customStages.includes(Number(b.dataset.scStage));
      b.className = `${prefix}-sc-stage-btn py-1.5 px-0.5 rounded-lg border-2 font-black text-[11px] text-center whitespace-nowrap transition-colors ${on ? "bg-[#FAD9E6] border-[#DF8EAA] text-[#6E1F3F]" : "bg-[#FFFDF9] border-[#E8DAC6] text-stone-500"}`;
    });
  };

  if (toggleBtn && panel) {
    toggleBtn.addEventListener("click", () => {
      SFX.click();
      const willOpen = panel.classList.contains("hidden");
      panel.classList.toggle("hidden", !willOpen);
      if (caret) caret.textContent = willOpen ? "收起 ▴" : "調整 ▾";
      if (opts.persistOpenState !== false) _partyLauncherScopeOpen = willOpen;
      if (typeof opts.onToggleOpen === "function") opts.onToggleOpen(willOpen);
    });
  }

  container.querySelectorAll(`.${prefix}-sc-grade-btn`).forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const cur = normalizePartyScope(getScopeFn());
    const next = { ...cur, grade: b.dataset.scGrade };
    onChangeFn(next);
    syncVisual();
    ensurePartyScopeBanksLoaded(next.grade, next.subject).catch(() => {});
  }));

  container.querySelectorAll(`.${prefix}-sc-subj-btn`).forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const cur = normalizePartyScope(getScopeFn());
    const next = { ...cur, subject: b.dataset.scSubj };
    onChangeFn(next);
    syncVisual();
    ensurePartyScopeBanksLoaded(next.grade, next.subject).catch(() => {});
  }));

  container.querySelectorAll(`.${prefix}-sc-mode-btn`).forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const cur = normalizePartyScope(getScopeFn());
    const next = { ...cur, scopeMode: b.dataset.scMode };
    onChangeFn(next);
    syncVisual();
  }));

  container.querySelectorAll(`.${prefix}-sc-stage-btn`).forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const num = Number(b.dataset.scStage);
    const cur = normalizePartyScope(getScopeFn());
    let list = cur.customStages.slice();
    const idx = list.indexOf(num);
    if (idx >= 0) {
      if (list.length <= 1) return; // Guard: keep at least 1 stage selected
      list.splice(idx, 1);
    } else {
      list.push(num);
    }
    const next = { ...cur, scopeMode: "custom", customStages: normalizePartyCustomStages(list) };
    onChangeFn(next);
    syncVisual();
  }));

  const sameQBtn = container.querySelector(`#${prefix}-sc-sameq`);
  if (sameQBtn && typeof opts.onToggleSameQ === "function") {
    sameQBtn.addEventListener("click", () => {
      SFX.click();
      const nowSame = opts.onToggleSameQ();
      sameQBtn.className = `sanrio-btn shrink-0 px-2 py-0.5 rounded-full border text-[10.5px] font-black whitespace-nowrap ${nowSame ? "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78]" : "bg-[#FFF0C8] border-[#E5B05A] text-[#7A4A0A]"}`;
      sameQBtn.innerHTML = _olWcTxt(nowSame ? "🎯 房主統一抽題" : "📚 各自年級出題", "w-3.5 h-3.5 inline-block object-contain align-[-2px]");
    });
  }
}

// --- Fixed Exclusive VIP Room Helpers (familyKey hash + vipAllowed hook) ---
function computePartyVipHash(str) {
  const s = "sanrio_vip_v1::" + String(str || "").trim();
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b1;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= (c + i * 17);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return ((h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0")).slice(0, 12);
}

function isOnlineVipAllowed() {
  return !!(typeof cloudSession === "object" && cloudSession && String(cloudSession.familyKey || "").trim() && cloudSession.vipAllowed !== false);
}

function getOnlineVipRoomCode() {
  if (!isOnlineVipAllowed()) return "";
  return "vip_" + computePartyVipHash(cloudSession.familyKey);
}

function isVipRoomCode(code) {
  return String(code || "").startsWith("vip_");
}

function formatOnlineRoomLabel(code) {
  return isVipRoomCode(code) ? "👑 專屬 VIP 房" : `房號 ${code}`;
}

function loadPartyVipSavedPrefs() {
  const def = normalizePartyScope(getCoopPrefs());
  try {
    const raw = localStorage.getItem(PARTY_VIP_SCOPE_KEY);
    if (raw) {
      const obj = JSON.parse(raw);
      return {
        ...normalizePartyScope(obj),
        mode: ONLINE_MODE_LIST.some(m => m.id === obj.mode) ? obj.mode : (state._lastOnlineMode || "territory"),
        sameQ: obj.sameQ !== false
      };
    }
  } catch (_) {}
  return { ...def, mode: state._lastOnlineMode || "territory", sameQ: true };
}

function savePartyVipSavedPrefs(obj) {
  try {
    const clean = {
      ...normalizePartyScope(obj),
      mode: ONLINE_MODE_LIST.some(m => m.id === obj.mode) ? obj.mode : "territory",
      sameQ: obj.sameQ !== false
    };
    localStorage.setItem(PARTY_VIP_SCOPE_KEY, JSON.stringify(clean));
  } catch (_) {}
}

// --- Host-Side Compact Question Pack Builder & Hydrator ---
function compactPartyQuestion(q) {
  const out = {
    q: maskCinForSharedPack(q.q || ""),
    o: (Array.isArray(q.opts) ? q.opts : []).map(x => maskCinForSharedPack(String(x || ""))),
    a: Number(q.ans) || 0,
    s: String(q.subject || "綜合")
  };
  if (q.tag) out.t = String(q.tag).slice(0, 18);
  if (q.explain) out.e = maskCinForSharedPack(String(q.explain)).slice(0, 120);
  if (q.ttsWord) out.tw = maskCinForSharedPack(String(q.ttsWord));
  return out;
}

function hydrateCompactPartyQuestion(cq, rng) {
  if (!cq) return null;
  const opts = Array.isArray(cq.o) ? cq.o : (Array.isArray(cq.opts) ? cq.opts : []);
  if (!cq.q || opts.length < 2) return null;
  const obj = {
    q: String(cq.q),
    opts: opts.map(String),
    ans: Number(cq.a != null ? cq.a : cq.ans) || 0,
    subject: String(cq.s || cq.subject || "綜合"),
    tag: String(cq.t || cq.tag || ""),
    explain: String(cq.e || cq.explain || ""),
    ttsWord: String(cq.tw || cq.ttsWord || "")
  };
  return prepareQuestionSeeded(obj, rng);
}

function buildPartyMatchPairsForScope(gradeCode, subj, scopeMode, customStages, rng = Math.random) {
  const gCode = getPartyGradeMetaSafe(gradeCode).code;
  const isAll = !subj || subj === "全五科" || subj === "全科" || subj === "數學";
  const allowedNums = getAllowedStageNumsForScope(scopeMode, customStages);
  const badMatchStemRe = /哪一句話|文法.*正確|完全正確|下列何者|何者正確|何者錯誤|何者不是|選出正確/;
  const badEnPhonicsRe = /發音|音節|子音|母音|哪個字|不同|相同|填空|底線|劃線|拼法|拼寫|複數|過去式|進行式|文法|時態|介系詞|代名詞|助動詞|____/;
  const isPureEn = (t) => /^[A-Za-z][A-Za-z0-9\s'?!.,-]{0,26}$/.test(String(t || "").replace(/^💬\s*/, "").trim());
  const modMap = window.SANRIO_SUBJECT_BANKS && window.SANRIO_SUBJECT_BANKS[gCode];
  const isFullYear = (!scopeMode || scopeMode === "all");

  // Prefer matchPairs directly when full year (or matchPairs tagged with stage)
  if (modMap && isFullYear) {
    const curPairs = [];
    const wantSubs = isAll ? ["國語", "社會", "自然"] : [subj];
    wantSubs.forEach(sb => {
      if (modMap[sb] && Array.isArray(modMap[sb].matchPairs)) {
        curPairs.push(...modMap[sb].matchPairs.filter(p => p && !badMatchStemRe.test(String(p.left || "")) && (subj !== "英文" || !badEnPhonicsRe.test(String(p.left || "")))));
      }
    });
    if (curPairs.length >= 5) {
      const pickedPairs = seededShuffle(curPairs, rng).slice(0, 5);
      const mapped = pickedPairs.map((p, idx) => ({ id: idx, left: maskCinForSharedPack(p.left), right: maskCinForSharedPack(p.right), subject: p.tag || subj }));
      return { pairs: mapped, rightOrder: seededShuffle([...mapped], rng) };
    }
  }

  // Otherwise derive clean pairs from scope-filtered questions!
  const scopedPool = buildCoopPool(isAll ? "全五科" : subj, { grade: gCode, scopeMode, customStages, rng, preservePlaceholders: true });
  const filteredPool = isAll ? scopedPool.filter(q => q.subject !== "數學") : scopedPool;
  const pairs = [];
  const usedA = new Set();
  const usedQ = new Set();
  const isEnSubj = subj === "英文";
  for (const q of filteredPool) {
    if (pairs.length >= 5) break;
    const rawQ = String(q.q || "").trim();
    if (badMatchStemRe.test(rawQ)) continue;
    if (isEnSubj && badEnPhonicsRe.test(rawQ)) continue;
    const rightTxt = String((q.opts && q.opts[q.ans]) || "").trim();
    let leftTxt = (typeof cleanMatchLeftPrompt === "function") ? cleanMatchLeftPrompt(rawQ).replace(/^「|」$/g, "").trim() : rawQ.replace(/^【[^】]+】\s*/g, "").slice(0, 18);
    if (!leftTxt || !rightTxt || leftTxt.length > 22 || rightTxt.length > 20) continue;
    if (isEnSubj && !isPureEn(leftTxt) && !isPureEn(rightTxt)) continue;
    if (usedQ.has(leftTxt) || usedA.has(rightTxt)) continue;
    usedQ.add(leftTxt); usedA.add(rightTxt);
    pairs.push({ id: pairs.length, left: leftTxt, right: rightTxt, subject: q.subject || subj });
  }
  if (pairs.length < 5 && modMap) {
    const curPairs = [];
    const wantSubs = isAll ? ["國語", "社會", "自然"] : [subj];
    wantSubs.forEach(sb => {
      if (modMap[sb] && Array.isArray(modMap[sb].matchPairs)) {
        curPairs.push(...modMap[sb].matchPairs.filter(p => p && !badMatchStemRe.test(String(p.left || ""))));
      }
    });
    for (const p of seededShuffle(curPairs, rng)) {
      if (pairs.length >= 5) break;
      const lt = maskCinForSharedPack(p.left);
      const rt = maskCinForSharedPack(p.right);
      if (usedQ.has(lt) || usedA.has(rt)) continue;
      usedQ.add(lt); usedA.add(rt);
      pairs.push({ id: pairs.length, left: lt, right: rt, subject: p.tag || subj });
    }
  }
  if (pairs.length < 5) {
    const gNum = getPartyGradeMetaSafe(gCode).num;
    for (let k = 0; k < 30 && pairs.length < 5; k++) {
      const mp = genSeededMathProblem(rng, gNum);
      const rStr = String(mp.ans);
      if (usedA.has(rStr)) continue;
      usedA.add(rStr);
      pairs.push({ id: pairs.length, left: mp.expr, right: rStr, subject: "數學" });
    }
  }
  return { pairs, rightOrder: seededShuffle([...pairs], rng) };
}

async function buildOnlineQuestionPack(d) {
  const mode = d.mode || "territory";
  const gCode = getPartyGradeMetaSafe(d.grade || CLOUD_GRADE).code;
  const subj = d.subject || "全五科";
  const scopeMode = d.scopeMode || "all";
  const customStages = normalizePartyCustomStages(d.customStages);
  const seed = Number(d.seed) || 123456;
  const rng = mulberry32(seed);

  await ensurePartyScopeBanksLoaded(gCode, mode === "spell_pk" ? "英文" : (mode === "match_race" && subj === "數學" ? "全五科" : subj));

  if (mode === "math_pk") {
    return { mode, grade: gCode, v: 1 };
  }
  if (mode === "match_race") {
    const boards = [0, 1, 2].map(bIdx => {
      const bd = buildPartyMatchPairsForScope(gCode, subj === "數學" ? "全五科" : subj, scopeMode, customStages, mulberry32(seed + 500 + bIdx * 17));
      return {
        p: (bd.pairs || []).map(x => [x.left, x.right, x.subject || ""]),
        ro: (bd.rightOrder || []).map(x => x.id)
      };
    });
    return { mode, grade: gCode, v: 1, boards };
  }
  if (mode === "spell_pk") {
    const spellMap = { G1: SPELL_BANK_G1, G2: SPELL_BANK_G2, G3: SPELL_BANK_G3, G4: SPELL_BANK_G4, G5: SPELL_BANK_G5, G6: SPELL_BANK_G6 };
    const bank = Array.isArray(spellMap[gCode]) ? spellMap[gCode] : SPELL_BANK_G4;
    const picked = seededShuffle(bank, mulberry32(seed + 888)).slice(0, 8);
    const words = picked.map((item, idx) => {
      const dist = seededShuffle(bank.filter(x => x.w !== item.w), mulberry32(seed + idx * 19)).slice(0, 3);
      return { w: item.w, zh: item.zh, icon: item.icon || "🔤", dist: dist.map(x => ({ w: x.w, zh: x.zh, icon: x.icon || "🔤" })) };
    });
    return { mode, grade: gCode, v: 1, words };
  }

  const maxMain = mode === "tf_pk" ? 45 : (mode === "territory" ? 22 : (mode === "tug" ? 36 : 32));
  const mainPool = buildCoopPool(subj, {
    grade: gCode, scopeMode, customStages, rng,
    noDoubleNeg: mode === "tf_pk",
    preservePlaceholders: true
  }).slice(0, maxMain).map(compactPartyQuestion);

  const pack = { mode, grade: gCode, v: 1, pool: mainPool };
  if (mode === "territory") {
    pack.heroPool = buildCoopPool(subj, {
      grade: gCode, scopeMode, customStages, tier: "hero",
      rng: mulberry32(seed + 99), preservePlaceholders: true
    }).slice(0, 12).map(compactPartyQuestion);
  }
  return pack;
}

const TF_DOUBLE_NEG_RE = /何者錯誤|何者正確|何者不|哪一個不|以上皆|何者為非|下列何者無|何者敘述錯誤|何者敘述正確|何者不正確|何者不是/;
const LOCAL_MODE_LIST = [
  { id: "tug",       img: "./assets/images/icons/icon_mode_tug.webp",       name: "星光拔河賽", desc: "連對雙倍拉扯，拉到底就贏！",   accent: "pink",
    rule: "答對就能把繩子拉向自己，連對 2 題力氣變 2 倍！答錯會被冰凍暫停一下，連錯越多次會凍越久喔（答對就解除）。可選 1 場決勝（6 格）或 3 戰 2 勝（5 格）。獎勵 +30⭐（贏家再 +10⭐）" },
  { id: "territory", img: "./assets/images/icons/icon_mode_territory.webp", name: "3×3奪地戰",   desc: "九宮格答題連線，可搶對手格子", accent: "emerald",
    rule: "輪流挑格子答題佔地盤，先連成一條線就贏！快連線時會閃光提醒，每人有 2 張搶地券，能挑戰進階題把對手的格子搶過來。獎勵 +40⭐" },
  { id: "bomb",      img: "./assets/images/icons/icon_mode_bomb.webp",      name: "接力傳炸彈",   desc: "答對傳炸彈，合力撐過引信！",   accent: "orange",
    rule: "兩人合作在引信燒完前答對把炸彈傳給對方！前 4 題有 18 秒熱身，遇到數學題自動多給 10 秒、長題多給 5 秒；全隊有 1 次緊急滅火救援（+8 秒），隊友每輪可加油 2 次（剩 5 秒內可發動危急救援 +1～3 秒）！獎勵 +30⭐／+45 經驗" },
  { id: "boss",      img: "./assets/images/icons/icon_mode_coop_boss.webp", name: "合作打魔王",     desc: "聯手集氣放大絕招，擊破水晶龍！", accent: "purple",
    rule: "兩個人一起打倒 1,800 血的彩虹水晶龍！答對 1 題扣 200 血，一起連對 4 題會放出合體大絕招扣 450 血；魔王剩一半血時會開護盾，兩人各答對 1 題就能一起打破！獎勵 +40⭐" },
  { id: "vs",        img: "./assets/images/icons/icon_mode_blitz.webp",     name: "是非搶答",  desc: "60秒限時搶答，最後 15 秒雙倍計分！", accent: "sky",
    rule: "60 秒內兩邊同時搶答比高分，連續答對會冒出火焰加分！最後 15 秒大逆轉，答對 1 題直接算 2 分。獎勵 +30⭐（贏家再 +10⭐）" }
];
const ONLINE_MODE_LIST = [
  { id: "territory",  icon: "🏁", img: "./assets/images/icons/icon_mode_territory.webp", name: "3×3奪地戰", desc: "2～4人4色搶地＋比格數" },
  { id: "tug",        icon: "🪢", img: "./assets/images/icons/icon_mode_tug.webp",       name: "星光拔河賽",     desc: "支援2v2／1v2組隊拔河" },
  { id: "tf_pk",      icon: "⚡", img: "./assets/images/icons/icon_mode_blitz.webp",     name: "是非搶答", desc: "60秒快答對錯，5連對雙倍" },
  { id: "math_pk",    icon: "🧮", img: "./assets/images/icons/icon_mode_math.webp",      name: "心算對決", desc: "60秒大鍵盤快算＋自動送出＋連對加分" },
  { id: "boss",       icon: "🤝", img: "./assets/images/icons/icon_mode_coop_boss.webp", name: "合作打魔王", desc: "2,000血水晶龍聯手放大絕招" },
  { id: "bomb",       icon: "💣", img: "./assets/images/icons/icon_mode_bomb.webp",      name: "接力傳炸彈",     desc: "答對傳炸彈＋隊友2次加油" },
  { id: "match_race", icon: "🃏", img: "./assets/images/icons/icon_mode_memory.webp",    name: "配對競速賽", desc: "3盤連連看比誰先清空！" },
  { id: "spell_pk",   icon: "🎧", img: "./assets/images/icons/icon_mode_listening.webp", name: "聽力大對決", desc: "聽聲音拼英文單字，有提示不卡關" }
];
const ONLINE_MODE_TIPS = {
  territory:  "💡 玩法（2～4人）：每回合 60 秒內點空地答題佔領！先連成一條線直接獲勝；若 9 格全滿就比誰佔最多格（平手比答對題數）！搶敵地需連對 2 題。",
  tug:        "💡 玩法（2～4人）：支援 1v1、1v2 親子對決（房主可選單人隊力氣×2公平或×1讓分）與 2v2 雙人組隊！連對 2 題再加倍拉扯，答錯會短暫冰凍。",
  tf_pk:      "💡 玩法：60 秒內快速判斷答案對不對！每連對 5 題進入 5 秒「星光雙倍」，期間答對 1 題直接得 2 分，時間到一起結算比高分！",
  math_pk:    "💡 玩法：60 秒心算大對決！用數字鍵盤算出答案（可開「答對自動送出」），每連對 5 題額外多送 +1 分！",
  boss:       "💡 玩法（2～4人）：大家合力打倒彩虹水晶龍（2人 2,000／3人 2,800／4人 3,600 血）！答對扣 200、全隊每 4 擊放大絕招扣 450；半血開護盾時聯手破盾再炸 350！",
  bomb:       "💡 玩法：炸彈傳到手上時快答對傳給對方！前 4 題有 18 秒熱身，數學題自動 +10 秒、長題 +5 秒；全隊有 1 次緊急滅火（+8 秒），隊友每輪可加油 2 次（剩 5 秒內可觸發危急救援 +1～3 秒）！",
  match_race: "💡 玩法：總共 3 盤（15 組）配對卡！先點左邊再點右邊消除，配錯會停 1.2 秒，看誰最快全部清空奪冠！",
  spell_pk:   "💡 玩法：共 8 題英文聽音與拼字！聽力題先點「正常念／慢速念」解鎖選項，5 秒內答對得 2 分、一般 1 分；不會可按「發音提示」或「跳過」不卡關！"
};

// v6.47.2 Unified safe question HTML renderer for all party & online modes
function renderPartyQuestionHtml(rawQ) {
  const resolved = resolvePartyTextForViewer(rawQ);
  const cleaned = typeof cleanMiniPrompt === "function" ? cleanMiniPrompt(resolved) : String(resolved || "");
  if (typeof renderSafeQuestionHtml === "function") return renderSafeQuestionHtml(cleaned);
  return escapeHtmlSafe(cleaned);
}

// v6.47.2 Kid-friendly Bomb Relay fuse & weighted cheer helpers
function getBombTurnFuseInfo(passes, q) {
  const p = Math.max(0, Number(passes) || 0);
  const base = p < 4 ? 18 : (p < 8 ? 15 : (p < 12 ? 12 : 10));
  const subj = (q && q.subject) || "";
  const qLen = (typeof cleanMiniPrompt === "function" ? cleanMiniPrompt((q && q.q) || "") : String((q && q.q) || "")).length;
  let bonus = 0;
  let bonusTag = "";
  if (subj === "數學") {
    bonus = 10;
    bonusTag = "🧮 數學思考 +10秒";
  } else if (qLen >= 18) {
    bonus = 5;
    bonusTag = "📖 長題閱讀 +5秒";
  }
  return { base, bonus, total: base + bonus, bonusTag };
}

function rollBombCheerSec(isClutch) {
  const r = Math.random();
  if (isClutch) {
    // 危急救援（剩 <= 5秒）：+1秒 20% / +2秒 45% / +3秒 35%
    if (r < 0.20) return 1;
    if (r < 0.65) return 2;
    return 3;
  }
  // 第1次平常加油：+1秒 55% / +2秒 30% / +3秒 15%
  if (r < 0.55) return 1;
  if (r < 0.85) return 2;
  return 3;
}

// v6.47.2 Unified Party Selectable Avatars (Unlocked Main Heroes + Owned Cottage Mini Pets)
function getPartySelectableAvatars() {
  const list = [
    { id: "purin", name: "布丁狗", img: "./assets/purin.webp", icon: "🍮", isPet: false },
    { id: "pochacco", name: "帕恰狗", img: "./assets/pochacco.webp", icon: "🐾", isPet: false }
  ];
  if (state && state.cinnamonUnlocked) {
    list.push({ id: "cinnamon", name: "大耳狗", img: "./assets/cinnamon.webp", icon: "☁️", isPet: false });
  }
  const _rawOwnedPets = state && state.ownedMiniPets;
  const ownedIds = Array.isArray(_rawOwnedPets)
    ? _rawOwnedPets
    : (_rawOwnedPets && typeof _rawOwnedPets === "object"
        ? Object.keys(_rawOwnedPets).filter(id => Number(_rawOwnedPets[id]) > 0)
        : []);
  if (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS) && ownedIds.length) {
    ownedIds.forEach(pid => {
      const pet = MINI_PETS.find(x => x.id === pid);
      if (!pet) return;
      const nm = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(pet) : pet.name;
      list.push({
        id: pet.id,
        name: nm,
        img: pet.portraitImg || pet.img || "./assets/purin.webp",
        icon: pet.icon || "🐾",
        emblemImg: pet.emblemImg || "",
        isPet: true
      });
    });
  }
  return list;
}

function resolvePartyAvatar(id) {
  const key = id || "purin";
  if (key === "purin") return { id: "purin", name: "布丁狗", img: "./assets/purin.webp", icon: "🍮", isPet: false };
  if (key === "pochacco") return { id: "pochacco", name: "帕恰狗", img: "./assets/pochacco.webp", icon: "🐾", isPet: false };
  if (key === "cinnamon") return { id: "cinnamon", name: "大耳狗", img: "./assets/cinnamon.webp", icon: "☁️", isPet: false };
  if (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) {
    const pet = MINI_PETS.find(x => x.id === key);
    if (pet) {
      const nm = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(pet) : pet.name;
      return { id: pet.id, name: nm, img: pet.portraitImg || pet.img || "./assets/purin.webp", icon: pet.icon || "🐾", emblemImg: pet.emblemImg || "", isPet: true };
    }
  }
  return { id: "purin", name: "布丁狗", img: "./assets/purin.webp", icon: "🍮", isPet: false };
}

function isDefaultPartyAvatarName(nm) {
  const t = String(nm || "").trim();
  if (!t) return true;
  if (["布丁狗", "帕恰狗", "大耳狗", "房主", "挑戰者"].includes(t)) return true;
  if (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) {
    for (const p of MINI_PETS) {
      if (t === p.name) return true;
      if (typeof getMiniPetDisplayName === "function" && t === getMiniPetDisplayName(p)) return true;
    }
  }
  return false;
}

function showPartyRulePopup(title, ruleText, iconImg) {
  const prev = document.getElementById("party-inline-overlay");
  if (prev) prev.remove();
  const wrap = document.createElement("div");
  wrap.id = "party-inline-overlay";
  wrap.className = "fixed inset-0 bg-stone-900/45 backdrop-blur-[2px] flex items-center justify-center p-4";
  wrap.style.zIndex = "9999";
  const wc = (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe : (x => x);
  wrap.innerHTML = wc(`
    <div class="w-full max-w-sm rounded-3xl bg-[#FFFDF9] border-2 border-pink-200 shadow-xl p-4 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          ${iconImg ? `<img src="${iconImg}" alt="" decoding="sync" class="w-8 h-8 object-contain shrink-0" />` : ""}
          <div class="text-base font-black text-pink-900 truncate">${escapeHtmlSafe(title)}｜玩法說明</div>
        </div>
        <button id="party-rule-close-x" type="button" class="w-8 h-8 rounded-full bg-stone-100 text-stone-600 font-black text-sm shrink-0">✕</button>
      </div>
      <div class="p-3 rounded-2xl bg-amber-50/80 border border-amber-200 text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(ruleText)}</div>
      <button id="party-rule-close-ok" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#FAD9E6] border-2 border-[#E49BB2] text-[#7A1F42] font-black text-sm">我知道了！</button>
    </div>
  `);
  const closeWrap = () => {
    wrap.remove();
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  };
  wrap.addEventListener("click", (e) => { if (e.target === wrap) closeWrap(); });
  document.body.appendChild(wrap);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  wrap.querySelector("#party-rule-close-x").onclick = () => { SFX.click(); closeWrap(); };
  wrap.querySelector("#party-rule-close-ok").onclick = () => { SFX.click(); closeWrap(); };
}

function showPartyAvatarPicker(currentId, titleText, onPick) {
  const prev = document.getElementById("party-inline-overlay");
  if (prev) prev.remove();
  const avatars = getPartySelectableAvatars();
  const heroes = avatars.filter(a => !a.isPet);
  const pets = avatars.filter(a => a.isPet);
  const wrap = document.createElement("div");
  wrap.id = "party-inline-overlay";
  wrap.className = "fixed inset-0 bg-stone-900/45 backdrop-blur-[2px] flex items-center justify-center p-4";
  wrap.style.zIndex = "9999";
  const renderGrid = (arr) => arr.map(a => `
    <button type="button" data-pick-av="${a.id}" class="party-av-pick-btn sanrio-btn p-2 rounded-2xl border-2 flex flex-col items-center gap-1 ${a.id === currentId ? 'bg-pink-50 border-pink-400 ring-2 ring-pink-200' : 'bg-white border-stone-200 hover:bg-amber-50'}">
      <img src="${a.img}" alt="" decoding="sync" class="w-11 h-11 object-contain sprite-cutout" />
      <span class="text-xs font-black text-stone-800 truncate max-w-full">${escapeHtmlSafe(a.name)}</span>
    </button>
  `).join("");
  wrap.innerHTML = `
    <div class="w-full max-w-sm rounded-3xl bg-[#FFFDF9] border-2 border-sky-200 shadow-xl p-4 space-y-3 max-h-[82vh] overflow-y-auto">
      <div class="flex items-center justify-between gap-2">
        <div class="text-base font-black text-sky-950">${escapeHtmlSafe(titleText || "選擇出戰角色")}</div>
        <button id="party-av-close" type="button" class="w-8 h-8 rounded-full bg-stone-100 text-stone-600 font-black text-sm">✕</button>
      </div>
      <div class="space-y-1.5">
        <div class="text-xs font-black text-stone-500">主角小夥伴</div>
        <div class="grid grid-cols-3 gap-2">${renderGrid(heroes)}</div>
      </div>
      ${pets.length ? `
        <div class="space-y-1.5 pt-1 border-t border-stone-200">
          <div class="text-xs font-black text-stone-500">已領養的小屋寵物（${pets.length} 隻）</div>
          <div class="grid grid-cols-3 gap-2">${renderGrid(pets)}</div>
        </div>` : ""}
    </div>
  `;
  const closeWrap = () => {
    wrap.remove();
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  };
  wrap.addEventListener("click", (e) => { if (e.target === wrap) closeWrap(); });
  document.body.appendChild(wrap);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  wrap.querySelector("#party-av-close").onclick = () => { SFX.click(); closeWrap(); };
  wrap.querySelectorAll(".party-av-pick-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const picked = resolvePartyAvatar(btn.dataset.pickAv);
      closeWrap();
      if (typeof onPick === "function") onPick(picked);
    });
  });
}

function showOnlinePasswordPrompt(code, nick) {
  const prev = document.getElementById("party-inline-overlay");
  if (prev) prev.remove();
  const wrap = document.createElement("div");
  wrap.id = "party-inline-overlay";
  wrap.className = "fixed inset-0 bg-stone-900/45 backdrop-blur-[2px] flex items-center justify-center p-4";
  wrap.style.zIndex = "9999";
  wrap.innerHTML = `
    <div class="w-full max-w-xs rounded-3xl bg-[#FFFDF9] border-2 border-purple-200 shadow-xl p-4 space-y-3 text-center">
      <div class="text-base font-black text-purple-950">🔒 房號 ${escapeHtmlSafe(code)} 需要密碼</div>
      <div class="text-xs font-bold text-stone-600">請輸入房主設定的 4 碼房間密碼：</div>
      <input id="party-pwd-prompt-in" type="tel" inputmode="numeric" maxlength="4" placeholder="輸入 4 碼密碼" class="w-full px-3 py-2.5 rounded-xl bg-white border-2 border-purple-300 text-center text-lg font-black tracking-[0.25em] text-purple-950 outline-none" />
      <div class="grid grid-cols-2 gap-2">
        <button id="party-pwd-cancel" type="button" class="sanrio-btn py-2 rounded-xl bg-stone-100 border border-stone-300 text-stone-700 font-black text-sm">取消</button>
        <button id="party-pwd-ok" type="button" class="sanrio-btn py-2 rounded-xl bg-purple-100 border-2 border-purple-400 text-purple-950 font-black text-sm">確認加入</button>
      </div>
    </div>
  `;
  const closeWrap = () => {
    wrap.remove();
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  };
  wrap.addEventListener("click", (e) => { if (e.target === wrap) closeWrap(); });
  document.body.appendChild(wrap);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  const inp = wrap.querySelector("#party-pwd-prompt-in");
  setTimeout(() => { try { inp.focus(); } catch (e) {} }, 50);
  const submit = () => {
    SFX.click();
    const val = (inp.value || "").trim();
    closeWrap();
    if (val) joinOnlineRoom(code, nick, val);
  };
  wrap.querySelector("#party-pwd-cancel").onclick = () => { SFX.click(); closeWrap(); };
  wrap.querySelector("#party-pwd-ok").onclick = submit;
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) submit(); });
}
const ONLINE_MODE_MAP = Object.fromEntries(ONLINE_MODE_LIST.map(m => [m.id, `${m.icon} ${m.name}`]));

let coop = null;
let onlineRoom = null;
let _lastOnlineRoomCode = "";
let _coopHandicapTimer = null;
let _coopFreezeTimers = { 1: null, 2: null };
let _coopCountdownTimers = [];

function escapeHtmlSafe(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function escapeHtml(str) { return escapeHtmlSafe(str); }

function getCoopFontLevel() {
  const raw = (state && typeof state.coopFontScale === "number") ? state.coopFontScale : 0;
  return raw >= 1 ? 1 : 0;
}

function getCoopFontClasses() {
  const lv = getCoopFontLevel();
  if (lv === 1) {
    return {
      label: "A-",
      active: true,
      q: "text-xl sm:text-2xl leading-snug",
      opt: "text-base sm:text-lg py-3",
      splitQ: "text-base leading-snug",
      splitOpt: "text-[13.5px] py-2.5"
    };
  }
  return {
    label: "A+",
    active: false,
    q: "text-base sm:text-lg leading-snug",
    opt: "text-sm sm:text-base py-2.5",
    splitQ: "text-[14.5px] leading-snug",
    splitOpt: "text-[13px] py-2"
  };
}

function cycleCoopFontScale() {
  SFX.click();
  state.coopFontScale = getCoopFontLevel() === 1 ? 0 : 1;
  saveState();
  syncCoopFontBtnLabel();
  if (onlineRoom && onlineRoom.started && !onlineRoom.finished) {
    renderOnlineArena();
    return;
  }
  if (coop) {
    const splitOv = document.getElementById("coop-split-overlay");
    if (splitOv && !splitOv.classList.contains("hidden")) {
      renderFaceToFaceSplit();
    } else if (coop.subMode === "territory") {
      renderTerritoryLocal();
    } else if (coop.subMode === "bomb") {
      renderBombLocal();
    } else {
      renderCoopState();
    }
  }
}

function syncCoopFontBtnLabel() {
  const fc = getCoopFontClasses();
  ["btn-coop-font", "btn-split-font"].forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.textContent = fc.label;
    btn.classList.toggle("bg-amber-200", !!fc.active);
    btn.classList.toggle("border-amber-500", !!fc.active);
    btn.classList.toggle("bg-amber-50", !fc.active && id === "btn-coop-font");
  });
}

function configureCoopStageBanner({ compact = true, showDragon = false, hideTimer = false, p1Img = "", p2Img = "" } = {}) {
  const banner = document.getElementById("coop-stage-banner");
  if (banner) banner.classList.toggle("coop-banner-compact", !!compact);
  const bossCol = document.getElementById("coop-boss-col");
  if (bossCol) {
    const dragonImg = bossCol.querySelector("img");
    if (dragonImg) dragonImg.classList.toggle("hidden", !showDragon);
  }
  const bossBarWrap = document.getElementById("coop-boss-bar-wrap");
  if (bossBarWrap) bossBarWrap.classList.toggle("hidden", !!compact);
  const tb = document.getElementById("coop-timer-box");
  if (tb) tb.classList.toggle("hidden", !!hideTimer);
  const img1 = document.getElementById("coop-p1-img");
  const img2 = document.getElementById("coop-p2-img");
  if (img1 && p1Img) img1.src = p1Img;
  if (img2 && p2Img) img2.src = p2Img;
}

function renderPartySpeakerBtnHtml(btnId) {
  return `<button id="${btnId}" type="button" class="sanrio-btn inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-900 text-[11px] font-black shrink-0" title="朗讀題目">${_olWcTxt("🔊 唸題", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</button>`;
}

function formatLiveRestNotice(d) {
  if (!d) return "";
  const until = Number(d.restUntil || 0);
  if (until > 0) {
    const rem = Math.ceil((until - Date.now()) / 1000);
    if (rem <= 0) return "";
    const who = d.restNick || "對方";
    return `🌿 ${who} 正在護眼休息中（剩 ${rem} 秒），結束就會回來喔！`;
  }
  if (d.restUntil === 0) return "";
  return String(d.restNotice || "").trim();
}

function syncOnlineRestNoticeBannerDom(d) {
  const el = document.getElementById("ol-rest-notice-banner");
  if (!el) return;
  const txt = formatLiveRestNotice(d);
  if (txt) {
    el.innerHTML = _olWcTxt(txt, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5");
    el.classList.remove("hidden");
  } else {
    el.textContent = "";
    el.classList.add("hidden");
  }
}

function startOnlineRestCountdownTick() {
  if (!onlineRoom) return;
  if (onlineRoom.restTickId) { clearInterval(onlineRoom.restTickId); onlineRoom.restTickId = null; }
  onlineRoom.restTickId = setInterval(() => {
    if (!onlineRoom || !onlineRoom.data) return;
    syncOnlineRestNoticeBannerDom(onlineRoom.data);
  }, 1000);
}

function showOnlineRoomClosedModal(msg = "房主已離開房間，這場先結束囉！") {
  cleanupCoopAndOnline();
  showModal("🚪 房間已關閉", _olWc(`
    <div class="text-center space-y-3 py-2">
      <div class="text-4xl">🚪</div>
      <div class="text-base font-black text-stone-800">${escapeHtmlSafe(msg)}</div>
      <div class="text-xs font-bold text-stone-500">可以回到連線大廳重新開房，或輸入新房號繼續一起玩喔！</div>
      <button id="btn-ol-closed-lobby" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#E6E3FA] hover:bg-[#D8D3F7] border-2 border-[#ABA3DF] text-[#3B3078] font-black text-sm">🌐 回到連線大廳</button>
    </div>
  `), false, { lockClose: true, gameMode: true });
  const btn = document.getElementById("btn-ol-closed-lobby");
  if (btn) btn.addEventListener("click", () => {
    SFX.click();
    closeModal(true);
    backToMap();
    openCoopLauncher("online");
  });
}

function showOnlineGuestLeftModal(code, guestName) {
  const prevData = (onlineRoom && onlineRoom.data) ? { ...onlineRoom.data } : null;
  cleanupCoopAndOnline();
  showModal("🚪 好友已離開對戰", _olWc(`
    <div class="text-center space-y-3 py-2">
      <div class="text-4xl">👋</div>
      <div class="text-base font-black text-stone-800">${escapeHtmlSafe(guestName || "好友")} 已中途離開房間</div>
      <div class="text-xs font-bold text-stone-500">要留在房號 ${escapeHtmlSafe(code)} 等好友回來，還是先回連線大廳呢？</div>
      <div class="grid grid-cols-2 gap-2 pt-1">
        <button id="btn-ol-wait-again" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-[#D9F3E6] hover:bg-[#C6EBDA] border-2 border-[#8CCFB0] text-[#1A593F] font-black text-xs sm:text-sm">🛋️ 回等待室等好友</button>
        <button id="btn-ol-close-lobby" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-[#E8F4FA] hover:bg-[#D5EAF5] border-2 border-[#A6CEE3] text-[#1A5276] font-black text-xs sm:text-sm">🌐 回到連線大廳</button>
      </div>
    </div>
  `), false, { lockClose: true, gameMode: true });
  const waitBtn = document.getElementById("btn-ol-wait-again");
  let _waitingAgain = false;
  if (waitBtn) waitBtn.addEventListener("click", async () => {
    if (_waitingAgain || waitBtn.disabled) return;
    _waitingAgain = true;
    waitBtn.disabled = true;
    const cBtn = document.getElementById("btn-ol-close-lobby");
    if (cBtn) cBtn.disabled = true;
    SFX.click();
    const nextRound = ((prevData && prevData.roundId) || 1) + 1;
    const hostUidNow = (prevData && prevData.hostUid) || getOnlineClientId();
    const hostBase = (prevData && prevData.host) || { name: state.coopOnlineNick || "房主", hero: state.coopOnlineHero || state.hero || "purin" };
    const cleanHostObj = makePartyPlayerObj(hostBase.name, hostBase.hero, "host", 1, { title: hostBase.title || "", team: "left" });
    const resetPatch = {
      status: "waiting",
      guest: null,
      guestUid: null,
      guestHeartbeat: 0,
      guestLeftInMatch: false,
      guestLeftName: "",
      host: { name: cleanHostObj.name, title: cleanHostObj.title, hero: cleanHostObj.hero, petId: cleanHostObj.petId, score: 0, ready: false },
      players: { [hostUidNow]: cleanHostObj },
      lastMsg: "⏳ 等待好友重新加入派對房...",
      ...buildFreshRoundFields(nextRound, [cleanHostObj], true)
    };
    await fbReq("PATCH", `rooms/${code}`, resetPatch).catch(() => {});
    const merged = { ...(prevData || { code, mode: "tug", subject: "全五科", sameQ: true }), ...resetPatch };
    closeModal(true);
    backToMap();
    enterOnlineReadyRoom(code, "host", merged);
  });
  const closeBtn = document.getElementById("btn-ol-close-lobby");
  if (closeBtn) closeBtn.addEventListener("click", () => {
    SFX.click();
    fbReq("PATCH", `rooms/${code}`, { status: "closed", closedBy: "host", lastMsg: "🚪 房主已關閉房間" }).catch(() => {});
    closeModal(true);
    backToMap();
    openCoopLauncher("online");
  });
}

function isDoubleNegativeQuestion(qText) {
  return TF_DOUBLE_NEG_RE.test(String(qText || ""));
}

function formatTfPromptHtml(rawQ, shownAns) {
  const cleaned = cleanMiniPrompt(resolvePartyTextForViewer(rawQ));
  shownAns = resolvePartyTextForViewer(shownAns);
  const ansChip = `<span class="inline-block px-1.5 py-0.5 mx-0.5 rounded-lg bg-pink-100 border border-pink-300 text-pink-700 font-black">${escapeHtmlSafe(shownAns)}</span>`;
  const blankRe = /（\s*）|\(\s*\)|_{2,}|＿＿+|【\s*】/;
  if (blankRe.test(cleaned)) {
    return {
      inline: true,
      qHtml: escapeHtmlSafe(cleaned).replace(/（\s*）|\(\s*\)|_{2,}|＿＿+|【\s*】/, ansChip),
      speakText: cleaned.replace(blankRe, String(shownAns))
    };
  }
  return {
    inline: false,
    qHtml: escapeHtmlSafe(cleaned),
    ansHtml: escapeHtmlSafe(shownAns),
    speakText: cleaned + "，答案是 " + shownAns
  };
}

function mulberry32(seed) {
  let a = (seed >>> 0) || 123456;
  return function() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle(arr, rng) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuestionSeeded(q, rng) {
  const idxOrder = seededShuffle(q.opts.map((_, i) => i), rng);
  return { ...q, shuffledOpts: idxOrder.map(i => q.opts[i]), correctIdx: idxOrder.indexOf(q.ans) };
}

function getCoopDailyQuotaLeft() {
  const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  if (!state.coopDaily || state.coopDaily.date !== today) state.coopDaily = { date: today, count: 0 };
  return Math.max(0, COOP_DAILY_REWARD_CAP - (state.coopDaily.count || 0));
}

function consumeCoopDailyReward(rawStars, playGradeCode = null) {
  const left = getCoopDailyQuotaLeft();
  state.coopDaily.count = (state.coopDaily.count || 0) + 1;
  const majNum = getPartyGradeMetaSafe(getPartyMajorGradeCode()).num;
  const playNum = getPartyGradeMetaSafe(playGradeCode || CLOUD_GRADE).num;
  const isLowerReview = playNum < majNum;
  const reviewAdj = isLowerReview ? Math.max(1, Math.round(rawStars * 0.3)) : rawStars;
  return {
    stars: left > 0 ? reviewAdj : Math.max(3, Math.round(reviewAdj * 0.2)),
    wasFullQuota: left > 0,
    leftAfter: Math.max(0, left - 1),
    isLowerReview
  };
}

function getCoopPrefs() {
  const defG = getPartyGradeMetaSafe(typeof CLOUD_GRADE === "string" ? CLOUD_GRADE : "G4").code;
  if (!state.coopPrefs || typeof state.coopPrefs !== "object") {
    state.coopPrefs = { grade: defG, subject: "全五科", scopeMode: "all", customStages: [1, 2, 3], p1Name: "布丁狗", p2Name: "帕恰狗", p1Hero: "purin", p2Hero: "pochacco", handicap: false, faceToFace: true, tugBo3: false, bombGoal: 12, localMode: "tug", mathAutoSubmit: true };
  }
  if (!PARTY_GRADE_LIST.some(g => g.code === state.coopPrefs.grade)) state.coopPrefs.grade = defG;
  if (!["all", "sem1", "sem2", "custom"].includes(state.coopPrefs.scopeMode)) state.coopPrefs.scopeMode = "all";
  state.coopPrefs.customStages = normalizePartyCustomStages(state.coopPrefs.customStages);
  if (typeof state.coopPrefs.tugBo3 !== "boolean") state.coopPrefs.tugBo3 = false;
  if (state.coopPrefs.bombGoal !== 12 && state.coopPrefs.bombGoal !== 18) state.coopPrefs.bombGoal = 12;
  if (!state.coopPrefs.localMode) state.coopPrefs.localMode = "tug";
  if (typeof state.coopPrefs.mathAutoSubmit !== "boolean") state.coopPrefs.mathAutoSubmit = true;
  if (!state.coopPrefs.p1Hero) state.coopPrefs.p1Hero = "purin";
  if (!state.coopPrefs.p2Hero) state.coopPrefs.p2Hero = "pochacco";
  return state.coopPrefs;
}

function clearCoopCountdowns() {
  _coopCountdownTimers.forEach(t => clearTimeout(t));
  _coopCountdownTimers = [];
}

function cleanupCoopAndOnline() {
  clearCoopCountdowns();
  if (coop && coop.timerId) { clearInterval(coop.timerId); coop.timerId = null; }
  coop = null;
  if (_coopHandicapTimer) { clearTimeout(_coopHandicapTimer); _coopHandicapTimer = null; }
  [1, 2].forEach(p => { if (_coopFreezeTimers[p]) { clearInterval(_coopFreezeTimers[p]); _coopFreezeTimers[p] = null; } });
  if (onlineRoom) {
    if (onlineRoom.es) { try { onlineRoom.es.close(); } catch (e) {} onlineRoom.es = null; }
    if (onlineRoom.pollId) { clearInterval(onlineRoom.pollId); onlineRoom.pollId = null; }
    if (onlineRoom.timerId) { clearInterval(onlineRoom.timerId); onlineRoom.timerId = null; }
    if (onlineRoom.cdTimerId) { clearInterval(onlineRoom.cdTimerId); onlineRoom.cdTimerId = null; }
    if (onlineRoom.freezeTimer) { clearInterval(onlineRoom.freezeTimer); onlineRoom.freezeTimer = null; }
    if (onlineRoom.heartbeatId) { clearInterval(onlineRoom.heartbeatId); onlineRoom.heartbeatId = null; }
    if (onlineRoom.restTickId) { clearInterval(onlineRoom.restTickId); onlineRoom.restTickId = null; }
    onlineRoom = null;
  }
  if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
  const inlineOv = document.getElementById("party-inline-overlay");
  if (inlineOv) inlineOv.remove();
  const splitOv = document.getElementById("coop-split-overlay");
  if (splitOv) { splitOv.classList.add("hidden"); splitOv.innerHTML = ""; }
  const dyn = document.getElementById("coop-dynamic-arena");
  if (dyn) { dyn.classList.add("hidden"); dyn.innerHTML = ""; }
  const std = document.getElementById("coop-standard-body");
  if (std) std.classList.remove("hidden");
  const clsCard = document.getElementById("coop-classic-card");
  if (clsCard) clsCard.classList.remove("hidden");
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
}

function recordCoopWrong(list, q) {
  if (!list || !q) return;
  if (!list.some(x => x.q === q.q)) {
    list.push({ subject: q.subject || "綜合", tag: q.tag || "雙人重溫題", q: q.q, opts: q.opts, ans: q.ans, hint: q.hint || "", explain: q.explain || "" });
  }
}

function buildWrongReviewHtml(wrongList, opts = {}) {
  if (!wrongList || !wrongList.length) {
    return `<div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-700">✨ 本場零失誤！太厲害了！</div>`;
  }
  const isCrossGrade = !!(opts && opts.crossGrade);
  const gLbl = (opts && opts.roomGradeLabel) || "";
  return `
    <details class="text-left rounded-2xl border-2 border-purple-200 bg-purple-50/70 p-2.5">
      <summary class="cursor-pointer text-xs font-black text-purple-800 flex items-center justify-between gap-2">
        <span class="leading-snug">📖 本場答錯題目與解析（${wrongList.length} 題，點此複習）</span>
        <span class="shrink-0 whitespace-nowrap text-[10px] px-2.5 py-0.5 rounded-full bg-purple-200 text-purple-900">展開</span>
      </summary>
      <div class="mt-2 space-y-2 max-h-44 overflow-y-auto pr-1">
        ${wrongList.map((w, i) => `
          <div class="p-2 rounded-xl bg-white border border-purple-100 text-xs space-y-1">
            <div class="font-black text-stone-800">${i + 1}. ${renderPartyQuestionHtml(w.q)}</div>
            <div class="text-emerald-700 font-black">✅ 正解：${escapeHtmlSafe(resolvePartyTextForViewer((w.opts && w.opts[w.ans]) || w.ans || ""))}</div>
            ${w.explain ? `<div class="text-stone-600 text-[11px]">💡 ${escapeHtmlSafe(resolvePartyTextForViewer(w.explain))}</div>` : ""}
          </div>
        `).join("")}
      </div>
      ${isCrossGrade
        ? `<div class="mt-2 p-2 rounded-xl bg-[#FFF8E6] border border-[#E8CE96] text-[#7A4A0A] text-[11px] font-bold text-center">💡 本場為跨年級同樂${gLbl ? `（${escapeHtmlSafe(gLbl)}）` : ""}，不會自動寫入你的記憶小鬧鐘喔！</div>`
        : `<button id="btn-coop-save-wrongs" class="sanrio-btn mt-2 w-full py-2 rounded-xl bg-[#EAE0FA] hover:bg-[#DDD0F7] text-[#4C2A78] text-xs font-black border border-[#B99BE2]">✨ 全部收進我的重溫題庫（+${wrongList.length} 題）</button>`}
    </details>`;
}

function bindSaveWrongsBtn(wrongList, isCrossGrade = false) {
  if (isCrossGrade) return;
  const btn = document.getElementById("btn-coop-save-wrongs");
  if (!btn || !wrongList || !wrongList.length) return;
  btn.addEventListener("click", () => {
    SFX.win();
    if (!Array.isArray(state.wrongBank)) state.wrongBank = [];
    let added = 0;
    wrongList.forEach(w => {
      const existed = state.wrongBank.some(x => x && x.q === w.q);
      if (typeof addOrUpdateWrongBankEntry === "function") {
        addOrUpdateWrongBankEntry({ subject: w.subject || "綜合", tag: w.tag || "雙人錯題", q: w.q, opts: w.opts, ans: w.ans, exp: w.explain || w.exp || "", hint: w.hint || "" }, w.subject || "綜合");
        if (!existed) added += 1;
      } else if (!existed) {
        state.wrongBank.push({ subject: w.subject || "綜合", tag: w.tag || "雙人錯題", q: w.q, opts: w.opts, ans: w.ans, hint: w.hint || "", explain: w.explain || "" });
        if (state.wrongBank.length > 60) state.wrongBank = state.wrongBank.slice(0, 60);
        added += 1;
      }
    });
    saveState();
    btn.disabled = true;
    btn.className = "mt-2 w-full py-2 rounded-xl bg-[#D6F3E6] text-[#16543E] text-xs font-black border border-[#79C7A6]";
    btn.textContent = added > 0 ? `✅ 已收納 ${added} 題到重溫題庫！` : "✅ 這些題目都已在重溫題庫中囉！";
  });
}

// v6.6.7 Cross-version fair filter for Local 2P & Online Multiplayer: excludes textbook-plot-specific Qs
function isVersionNeutralForCoop(q) {
  const t = String((q && q.q) || "").trim();
  if (!t) return false;
  if (/^〈[^〉]+〉/.test(t)) return false;
  if (/(本課|課文中|文中提到|課文裡|課文最後|作者在文|故事中的)/.test(t)) return false;
  return true;
}
function buildCoopPool(subj, opts = {}) {
  const _isAllSubj = !subj || subj === "全五科" || subj === "全科";
  const gradeCode = getPartyGradeMetaSafe(opts.grade || (typeof CLOUD_GRADE === "string" ? CLOUD_GRADE : "G4")).code;
  const scopeMode = opts.scopeMode || "all";
  const allowedNums = getAllowedStageNumsForScope(scopeMode, opts.customStages);
  const tierFilter = opts.tier || null;
  const rng = opts.rng || Math.random;
  const preserveCin = !!opts.preservePlaceholders;
  const wantSubjects = _isAllSubj ? ["國語", "數學", "自然", "社會", "英文"] : [subj];

  const sanitizeQ = (q, subjName, sNum, sTier) => {
    const qText = preserveCin ? maskCinForSharedPack(q.q) : q.q;
    const optsArr = (Array.isArray(q.opts) ? q.opts : []).map(o => preserveCin ? maskCinForSharedPack(o) : o);
    const expTxt = preserveCin ? maskCinForSharedPack(q.explain || q.exp || "") : (q.explain || q.exp || "");
    const twTxt = preserveCin ? maskCinForSharedPack(q.ttsWord || "") : (q.ttsWord || "");
    return {
      ...q,
      q: qText,
      opts: optsArr,
      explain: expTxt,
      ttsWord: twTxt,
      subject: subjName,
      stageNum: sNum,
      stageTier: sTier || (sNum >= 9 ? "hero" : (sNum >= 7 || sNum === 3 || sNum === 6 ? "elite" : "normal"))
    };
  };

  let allScopedRaw = [];
  let raw = [];

  // Primary: read directly from SANRIO_SUBJECT_BANKS[gradeCode] so main-line STAGES / CLOUD_GRADE are NEVER mutated!
  const bankMap = window.SANRIO_SUBJECT_BANKS && window.SANRIO_SUBJECT_BANKS[gradeCode];
  if (bankMap) {
    wantSubjects.forEach(sb => {
      const bo = bankMap[sb];
      if (!bo || !bo.stages || typeof bo.stages !== "object") return;
      Object.keys(bo.stages).forEach(stId => {
        const sNum = extractStageNumFromId(stId, 0);
        if (scopeMode !== "all" && sNum > 0 && !allowedNums.has(sNum)) return;
        const sTier = sNum === 9 ? "hero" : ((sNum === 3 || sNum === 6 || sNum === 7 || sNum === 8) ? "elite" : "normal");
        const arr = Array.isArray(bo.stages[stId]) ? bo.stages[stId] : [];
        arr.filter(q => q && !q.listenOnly && q.q && Array.isArray(q.opts) && q.opts.length >= 2).forEach(q => {
          const item = sanitizeQ(q, sb, sNum, sTier);
          allScopedRaw.push(item);
          if (!tierFilter || item.stageTier === tierFilter || (tierFilter === "hero" && (sNum === 9 || sNum === 6 || sNum === 3 || q.tier === "hard"))) {
            raw.push(item);
          }
        });
      });
    });
  }

  // Fallback: read from hydrated STAGES when grade matches CLOUD_GRADE and modular bank isn't present
  if (!allScopedRaw.length && gradeCode === (typeof CLOUD_GRADE === "string" ? CLOUD_GRADE : "")) {
    let srcStages = _isAllSubj ? STAGES : STAGES.filter(s => s.subject === subj);
    if (!srcStages.length) srcStages = STAGES;
    srcStages.forEach(s => {
      const sNum = extractStageNumFromId(s.id, s.stageNum);
      if (scopeMode !== "all" && sNum > 0 && !allowedNums.has(sNum)) return;
      (s.questions || []).filter(q => q && !q.listenOnly).forEach(q => {
        const item = sanitizeQ(q, s.subject, sNum, s.tier || "normal");
        allScopedRaw.push(item);
        if (!tierFilter || s.tier === tierFilter || (tierFilter === "hero" && (sNum === 9 || sNum === 6 || sNum === 3 || q.tier === "hard"))) {
          raw.push(item);
        }
      });
    });
  }

  if (raw.length < 8 && allScopedRaw.length) raw = allScopedRaw.slice();

  // Exclude version-specific textbook reading questions (safe fallback if < 8)
  const neutral = raw.filter(isVersionNeutralForCoop);
  if (neutral.length >= 8) raw = neutral;
  if (opts.shortOnly) {
    const shortOnes = raw.filter(q => cleanMiniPrompt(resolvePartyTextForViewer(q.q)).length <= 45 && !(q.subject === "數學" && q.tier === "hard"));
    if (shortOnes.length >= 12) raw = shortOnes;
  }
  if (opts.noDoubleNeg) {
    const listenStemRe = /🔊|點喇叭|聽英文|聽延伸單字|聽聽看|慢速聽/;
    const cleanOnes = raw.filter(q => !isDoubleNegativeQuestion(q.q) && !listenStemRe.test(String(q.q || "")));
    if (cleanOnes.length >= 10) raw = cleanOnes;
  }
  if (!raw.length && gradeCode === (typeof CLOUD_GRADE === "string" ? CLOUD_GRADE : "")) {
    raw = (Array.isArray(STAGES) ? STAGES : []).flatMap(s => (s.questions || []).filter(q => q && !q.listenOnly).map(q => sanitizeQ(q, s.subject, extractStageNumFromId(s.id, s.stageNum), s.tier || "normal")));
  }
  if (!raw.length) {
    const _gNum = getPartyGradeMetaSafe(gradeCode).num;
    for (let _i = 0; _i < 16; _i++) {
      const _p = genSeededMathProblem(rng, _gNum);
      const _ans = Number(_p.ans);
      const _opts = [String(_ans), String(_ans + 1), String(Math.max(0, _ans - 1)), String(_ans + 2)];
      raw.push({ q: `${_p.expr} = ?`, opts: _opts, ans: 0, subject: "數學", tag: "心算快答", stageTier: "normal", stageNum: 1 });
    }
  }
  return seededShuffle(raw, rng).map(q => prepareQuestionSeeded(q, rng));
}

// Giant Pompompurin Tug-of-War Arena HTML Helper (Scheme A: 88px pop-out in 180°, 104px in Side-by-Side & Online)
function renderGiantTugBarHtml(ropePos, p1Name, p2Name, burstMsg = "", isSplit = false, maxSteps = 6, lastPullDir = 0, teamAvatars = null) {
  const steps = Math.max(4, Number(maxSteps) || 6);
  const pos = Math.max(-steps, Math.min(steps, Number(ropePos) || 0));
  const pct = Math.max(12, Math.min(88, 50 + (pos / steps) * 38));
  const isMatchPoint = Math.abs(pos) >= (steps - 1) && Math.abs(pos) < steps;
  const mpLeft = isMatchPoint && pos < 0;
  const mpRight = isMatchPoint && pos > 0;
  const tilt = pos < 0 ? "-12deg" : (pos > 0 ? "12deg" : "0deg");
  const scaleCss = burstMsg ? "scale(1.1)" : (isMatchPoint ? "scale(1.04)" : "scale(1)");
  const trackH = isSplit ? "h-[92px]" : "h-[118px]";
  const spriteBox = isSplit ? 92 : 108;
  const spriteHalf = Math.round(spriteBox / 2);
  const spriteCls = isSplit ? "w-[86px] h-[86px]" : "w-[102px] h-[102px]";
  const burstPos = isSplit ? "-top-2" : "-top-1";
  const cheerText = burstMsg || (isMatchPoint ? "🔥 關鍵時刻！" : (pos === 0 ? "" : (Math.abs(pos) >= Math.ceil(steps / 2) ? "💦 撐住呀！" : "")));
  const cheerCls = burstMsg
    ? "bg-gradient-to-r from-[#FDE2E6] to-[#FCE0A8] text-[#8E2D3D]"
    : (isMatchPoint ? "bg-[#FDE2E6] text-[#8E2D3D] animate-pulse" : "bg-amber-100 text-amber-900 border border-amber-300");
  // Subtle step tick marks along rope
  const ticks = [];
  for (let t = -(steps - 1); t <= (steps - 1); t++) {
    if (t === 0) continue;
    const tPct = 50 + (t / steps) * 38;
    ticks.push(`<span class="absolute top-1/2 -translate-y-1/2 w-1 h-2.5 rounded-full bg-white/75" style="left:${tPct.toFixed(1)}%;"></span>`);
  }
  const dustHtml = lastPullDir !== 0 ? `
    <span class="tug-dust-pop absolute bottom-2 ${lastPullDir < 0 ? 'right-0' : 'left-0'} text-sm z-20" style="--dx:${lastPullDir < 0 ? '20px' : '-20px'};">💨</span>
    <span class="tug-dust-pop absolute top-3 ${lastPullDir < 0 ? 'left-0' : 'right-0'} text-xs z-20" style="--dx:${lastPullDir < 0 ? '-14px' : '14px'};">${burstMsg ? '🔥' : '✨'}</span>` : "";
  return `
    <div class="relative ${trackH} rounded-2xl overflow-visible flex items-center select-none my-0.5">
      <!-- Clipped Track Background -->
      <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-amber-100 via-white to-sky-100 border-2 ${isMatchPoint ? 'border-rose-400' : 'border-pink-300'} overflow-hidden flex items-center px-2 shadow-inner">
        <div class="absolute left-0 inset-y-0 ${teamAvatars ? 'w-12' : 'w-10'} ${mpLeft ? 'bg-rose-200/85 border-rose-500 tug-zone-pulse' : 'bg-amber-200/75 border-amber-400'} border-r-2 border-dashed flex flex-col items-center justify-between py-1">
          <span class="whitespace-nowrap px-1 py-0.5 rounded-md bg-white/90 text-[9px] font-black ${mpLeft ? 'text-rose-900' : 'text-amber-900'} shadow-2xs">${_olWcTxt(mpLeft ? '🔥 終點' : (teamAvatars ? '左隊' : '🍮 終點'), 'w-3 h-3 inline-block object-contain align-[-2px]')}</span>
          ${teamAvatars && Array.isArray(teamAvatars.left) ? `<div class="flex flex-col items-center gap-0.5 pb-0.5">${teamAvatars.left.slice(0, 3).map(a => `<img src="${a.img}" decoding="sync" title="${escapeHtmlSafe(a.name || '')}" class="w-6 h-6 rounded-full bg-white border border-amber-400 object-contain shadow-2xs" alt="" />`).join("")}</div>` : ""}
        </div>
        <div class="absolute right-0 inset-y-0 ${teamAvatars ? 'w-12' : 'w-10'} ${mpRight ? 'bg-rose-200/85 border-rose-500 tug-zone-pulse' : 'bg-sky-200/75 border-sky-400'} border-l-2 border-dashed flex flex-col items-center justify-between py-1">
          <span class="whitespace-nowrap px-1 py-0.5 rounded-md bg-white/90 text-[9px] font-black ${mpRight ? 'text-rose-900' : 'text-sky-900'} shadow-2xs">${_olWcTxt(mpRight ? '🔥 終點' : (teamAvatars ? '右隊' : '🐾 終點'), 'w-3 h-3 inline-block object-contain align-[-2px]')}</span>
          ${teamAvatars && Array.isArray(teamAvatars.right) ? `<div class="flex flex-col items-center gap-0.5 pb-0.5">${teamAvatars.right.slice(0, 3).map(a => `<img src="${a.img}" decoding="sync" title="${escapeHtmlSafe(a.name || '')}" class="w-6 h-6 rounded-full bg-white border border-sky-400 object-contain shadow-2xs" alt="" />`).join("")}</div>` : ""}
        </div>
        <div class="absolute left-1/2 inset-y-0 w-0.5 bg-rose-400/75 -translate-x-1/2"></div>
        <div class="relative w-full h-4 rounded-full tug-rope-twisted border border-amber-700/45 ${lastPullDir !== 0 ? 'tug-rope-strain' : ''}">
          ${ticks.join("")}
        </div>
      </div>
      <!-- Pop-out Giant Pompompurin Layer -->
      <div class="absolute inset-y-0 flex flex-col items-center justify-center tug-spring-move pointer-events-none z-10" style="left:calc(${pct}% - ${spriteHalf}px); width:${spriteBox}px;">
        ${cheerText ? `<div class="absolute ${burstPos} whitespace-nowrap px-2 py-0.5 rounded-full ${cheerCls} text-[10px] font-black shadow-md z-20">${escapeHtmlSafe(cheerText)}</div>` : ""}
        ${isMatchPoint ? `<span class="absolute top-3 ${pos < 0 ? 'right-1' : 'left-1'} text-sm animate-bounce z-20">💦</span>` : ""}
        ${dustHtml}
        <img src="./assets/purin.webp" class="${spriteCls} object-contain drop-shadow-lg transition-transform duration-300 ${isMatchPoint ? 'tug-sweat-panic' : ''}" style="--tug-tilt:${tilt}; transform:rotate(${tilt}) ${scaleCss};" alt="巨無霸拔河布丁" />
      </div>
    </div>`;
}

function getTerritoryThreatSet(board) {
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const threat = new Set();
  for (const [a, b, c] of lines) {
    const vals = [board[a], board[b], board[c]];
    [1, 2, 3, 4].forEach(p => {
      if (vals.filter(v => v === p).length === 2) {
        const idx = vals.findIndex(v => v !== p);
        const tileIdx = [a, b, c][idx];
        if (tileIdx >= 0) threat.add(tileIdx);
      }
    });
  }
  return threat;
}

function renderCoopBossStageHtml(hp, maxHp, combo, shieldActive, p1Hit, p2Hit, p1Label, p2Label, lastHitObj = null, compact = false, multiShieldHtml = "") {
  const safeMax = Math.max(1, Number(maxHp) || 1800);
  const safeHp = Math.max(0, Number(hp) || 0);
  const pct = Math.max(0, Math.min(100, Math.round((safeHp / safeMax) * 100)));
  const orbFilled = (Number(combo) || 0) % 4;
  const freshHit = lastHitObj && (Date.now() - (lastHitObj.ts || 0) < 1200);
  const isBig = freshHit && (lastHitObj.isUlt || lastHitObj.isBreak);
  const orbs = [0,1,2,3].map(i => `<span class="inline-block w-3 h-3 rounded-full border ${i < orbFilled ? 'bg-amber-400 border-amber-600 shadow-xs scale-110' : 'bg-white/70 border-purple-300'}"></span>`).join("");
  return `
    <div class="relative rounded-2xl border-2 ${shieldActive ? 'border-sky-400 bg-gradient-to-br from-sky-100 via-indigo-50 to-purple-100' : 'border-purple-300 bg-gradient-to-br from-purple-100 via-pink-50 to-amber-50'} ${compact ? 'p-2' : 'p-3'} overflow-hidden shadow-inner ${isBig ? 'boss-ult-shake' : ''}">
      <div class="flex items-center justify-between gap-2 text-xs font-black ${compact ? 'mb-1' : 'mb-1.5'}">
        <span class="text-purple-900">🐉 彩虹水晶龍</span>
        <span class="px-2.5 py-0.5 rounded-full ${shieldActive ? 'bg-[#D7EFFA] text-[#1A5478] animate-pulse' : 'bg-[#FDE2E6] text-[#8E2D3D]'} shadow-xs tabular-nums">${safeHp.toLocaleString()} / ${safeMax.toLocaleString()} 體力</span>
      </div>
      <div class="${compact ? 'h-3 mb-1' : 'h-3.5 mb-2'} rounded-full bg-white/90 border border-purple-300 overflow-hidden shadow-inner">
        <div class="h-full transition-all duration-300 ${shieldActive ? 'bg-gradient-to-r from-sky-400 to-[#EAE0FA]' : (pct <= 30 ? 'bg-gradient-to-r from-[#FDE2E6] to-orange-400' : 'bg-gradient-to-r from-[#EAE0FA] to-rose-400')}" style="width:${pct}%"></div>
      </div>
      <div class="relative flex items-center justify-center ${compact ? 'py-0.5 min-h-[78px]' : 'py-1 min-h-[104px]'}">
        ${isBig ? `<div class="boss-shockwave absolute ${compact ? 'w-20 h-20' : 'w-24 h-24'} rounded-full border-amber-400 pointer-events-none"></div>` : ""}
        <div class="relative inline-flex items-center justify-center ${shieldActive ? 'rounded-full p-1.5 bg-sky-200/40 boss-shield-aura' : ''}">
          <img src="./assets/dragon.webp" class="${compact ? 'w-20 h-20' : 'w-24 h-24'} object-contain drop-shadow-lg ${freshHit ? 'boss-hit-flash' : ''}" alt="彩虹水晶龍" />
          ${shieldActive ? `<span class="absolute -top-1 -right-2 px-2 py-0.5 rounded-full bg-[#D7EFFA] text-[#1A5478] text-[10px] font-black shadow border border-[#7DBBE0]">🛡️ 護盾</span>` : ""}
          ${freshHit ? `<div class="boss-slash-arc absolute w-28 h-2.5 rounded-full pointer-events-none"></div>` : ""}
        </div>
        ${freshHit ? `<div class="dmg-float-pop absolute left-1/2 top-5 whitespace-nowrap font-black pointer-events-none z-20 drop-shadow-md ${isBig ? 'text-2xl sm:text-3xl text-amber-500' : 'text-xl text-rose-600'}" style="text-shadow:0 2px 0 #fff, 0 -1px 0 #fff, 1px 0 0 #fff, -1px 0 0 #fff;">${escapeHtmlSafe(lastHitObj.label || ('-' + lastHitObj.dmg))}</div>` : ""}
      </div>
      ${shieldActive ? `
        <div class="mt-1 p-2 rounded-xl bg-white/90 border border-sky-300 text-center text-[11px] font-black text-sky-900 space-y-0.5">
          <div>🛡️ 半血水晶護盾！${multiShieldHtml ? "全員聯手各答對 1 題破盾" : "雙方各答對 1 題聯手破盾"}（破盾重擊 -350 體力！）</div>
          <div>${multiShieldHtml || `${escapeHtmlSafe(p1Label)}：${p1Hit ? '✅ 已破盾' : '⚔️ 待擊破'} ｜ ${escapeHtmlSafe(p2Label)}：${p2Hit ? '✅ 已破盾' : '⚔️ 待擊破'}`}</div>
        </div>
      ` : `
        <div class="flex items-center justify-between text-[11px] font-black text-purple-800 pt-0.5">
          <span class="flex items-center gap-1">🌟 合體大絕招充能：${orbs}</span>
          <span class="text-rose-600">滿4對重擊 -450！</span>
        </div>
      `}
    </div>`;
}

function buildMiniRaceTrackHtml(myName, myVal, oppName, oppVal, maxVal, unitLabel = "", myImg = "./assets/avatar_purin.webp", oppImg = "./assets/avatar_pochacco.webp") {
  const m = Math.max(1, Number(maxVal) || 15);
  const myPct = Math.max(4, Math.min(92, Math.round((Math.min(m, Number(myVal) || 0) / m) * 88) + 4));
  const oppPct = Math.max(4, Math.min(92, Math.round((Math.min(m, Number(oppVal) || 0) / m) * 88) + 4));
  const mSrc = myImg || "./assets/avatar_purin.webp";
  const oSrc = oppImg || "./assets/avatar_pochacco.webp";
  return `
    <div class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-white to-sky-50 border-2 border-pink-200 space-y-1.5 text-[11px] font-black">
      <div class="flex items-center justify-between gap-1">
        <span class="text-amber-900 truncate">🍮 ${escapeHtmlSafe(myName)}：${myVal}${unitLabel}</span>
        <span class="text-pink-600 shrink-0">🏁 衝刺賽道</span>
        <span class="text-sky-900 truncate">🐾 ${escapeHtmlSafe(oppName)}：${oppVal}${unitLabel}</span>
      </div>
      <div class="space-y-1">
        <div class="relative h-6 rounded-full bg-amber-100/80 border border-amber-300 overflow-hidden flex items-center px-2">
          <div class="h-2 rounded-full bg-gradient-to-r from-amber-300 to-amber-500 transition-all duration-300" style="width:${myPct}%"></div>
          <img src="${mSrc}" decoding="sync" class="w-5 h-5 rounded-full bg-white object-contain border border-white shadow absolute top-0.5 transition-all duration-300" style="left:calc(${myPct}% - 10px);" alt="我方" />
          <span class="absolute right-1.5 text-[10px]">🏁</span>
        </div>
        <div class="relative h-6 rounded-full bg-sky-100/80 border border-sky-300 overflow-hidden flex items-center px-2">
          <div class="h-2 rounded-full bg-gradient-to-r from-sky-300 to-sky-500 transition-all duration-300" style="width:${oppPct}%"></div>
          <img src="${oSrc}" decoding="sync" class="w-5 h-5 rounded-full bg-white object-contain border border-white shadow absolute top-0.5 transition-all duration-300" style="left:calc(${oppPct}% - 10px);" alt="對手" />
          <span class="absolute right-1.5 text-[10px]">🏁</span>
        </div>
      </div>
    </div>`;
}

// ---------- LAUNCHER MODAL ----------
async function openCoopLauncher(activeTab = "local", prefillRoomCode = "") {
  const _initPrefs = getCoopPrefs();
  ensurePartyScopeBanksLoaded(_initPrefs.grade, _initPrefs.subject).catch(() => {});
  const prefs = getCoopPrefs();
  const left = getCoopDailyQuotaLeft();
  const subjs = ["全五科", "國語", "數學", "自然", "社會", "英文"];
  const wc = (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe : (x => x);
  const myOnlineAv = resolvePartyAvatar(state.coopOnlineHero || state.hero || "purin");
  const defaultNick = state.coopOnlineNick || myOnlineAv.name;

  const renderTabHeader = (tab) => `
    <div class="grid grid-cols-2 gap-2">
      <button id="tab-coop-local" type="button" class="sanrio-btn py-3 px-2 rounded-2xl border-2 text-xl sm:text-2xl font-black whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${tab === 'local' ? 'bg-teal-100 border-teal-400 text-teal-950 shadow-xs' : 'bg-white border-stone-200 text-stone-600'}">
        <img src="./assets/images/icons/icon_mode_tug.webp" alt="" decoding="sync" class="w-6 h-6 object-contain shrink-0" onerror="this.onerror=null;this.src='./assets/images/icons/icon_mode_coop_boss.webp';" /><span>同機雙人</span>
      </button>
      <button id="tab-coop-online" type="button" class="sanrio-btn py-3 px-2 rounded-2xl border-2 text-xl sm:text-2xl font-black whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${tab === 'online' ? 'bg-indigo-100 border-indigo-400 text-indigo-950 shadow-xs' : 'bg-white border-stone-200 text-stone-600'}">
        <img src="./assets/images/icons/icon_mode_online.webp" alt="" decoding="sync" class="w-6 h-6 object-contain shrink-0" onerror="this.onerror=null;this.src='./assets/images/icons/icon_mode_blitz.webp';" /><span>連線對戰</span>
      </button>
    </div>
    <div class="px-3 py-2 rounded-xl bg-amber-50/90 border border-amber-200 flex items-center justify-between gap-2 text-xs sm:text-sm font-black text-amber-900">
      <span class="truncate inline-flex items-center gap-1.5"><img src="./assets/images/icons/icon_mono_gift.webp" alt="" decoding="sync" class="w-4 h-4 object-contain shrink-0" /><span>今日滿星次數（同機＋連線共用）</span></span>
      <span class="shrink-0 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-xs sm:text-sm">剩 ${left} / ${COOP_DAILY_REWARD_CAP} 場</span>
    </div>`;

  const buildLocalTabHtml = () => {
    const p1Av = resolvePartyAvatar(prefs.p1Hero || "purin");
    const p2Av = resolvePartyAvatar(prefs.p2Hero || "pochacco");
    const selMode = LOCAL_MODE_LIST.some(m => m.id === prefs.localMode) ? prefs.localMode : "tug";
    const renderLocalSpecBar = (modeId) => {
      if (modeId === "tug") {
        return `
          <div class="grid grid-cols-2 gap-2">
            <button type="button" data-tug-bo3="0" class="cp-tug-bo3-btn sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-sm font-black ${!prefs.tugBo3 ? 'bg-pink-100 border-pink-400 text-pink-950 shadow-2xs' : 'bg-white border-stone-200 text-stone-600'}">⚡ 1 場決勝（6 格）</button>
            <button type="button" data-tug-bo3="1" class="cp-tug-bo3-btn sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-sm font-black ${prefs.tugBo3 ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs' : 'bg-white border-stone-200 text-stone-600'}">🏆 3 戰 2 勝（5 格）</button>
          </div>`;
      }
      if (modeId === "bomb") {
        return `
          <div class="grid grid-cols-2 gap-2">
            <button type="button" data-bomb-goal="12" class="cp-bomb-goal-btn sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-sm font-black ${prefs.bombGoal === 12 ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs' : 'bg-white border-stone-200 text-stone-600'}">🌱 輕鬆 12 次</button>
            <button type="button" data-bomb-goal="18" class="cp-bomb-goal-btn sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-sm font-black ${prefs.bombGoal === 18 ? 'bg-rose-100 border-rose-400 text-rose-950 shadow-2xs' : 'bg-white border-stone-200 text-stone-600'}">🔥 極限 18 次</button>
          </div>`;
      }
      return "";
    };
    return wc(`
      <div class="space-y-2.5">
        <div class="p-2.5 rounded-2xl bg-teal-50/70 border-2 border-teal-200 space-y-2">
          ${buildPartyScopeBoxHtml("cp", prefs, _partyLauncherScopeOpen)}
          <div class="grid grid-cols-2 gap-2">
            <div class="flex items-center gap-1.5 bg-white rounded-xl border-2 border-amber-200 px-2 py-1.5 min-w-0">
              <button type="button" id="cp-p1-hero-btn" title="點擊切換 P1 角色或小屋寵物" class="shrink-0 flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-amber-100 border border-amber-300 active:scale-95">
                <img id="cp-p1-av-img" src="${p1Av.img}" alt="" decoding="sync" class="w-5 h-5 object-contain sprite-cutout" />
                <span class="text-[11px] font-black text-amber-950">P1</span>
              </button>
              <input id="cp-p1-name" type="text" maxlength="8" value="${escapeHtmlSafe(prefs.p1Name)}" class="w-full min-w-0 text-sm font-black text-stone-800 outline-none bg-transparent" />
            </div>
            <div class="flex items-center gap-1.5 bg-white rounded-xl border-2 border-sky-200 px-2 py-1.5 min-w-0">
              <button type="button" id="cp-p2-hero-btn" title="點擊切換 P2 角色或小屋寵物" class="shrink-0 flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-sky-100 border border-sky-300 active:scale-95">
                <img id="cp-p2-av-img" src="${p2Av.img}" alt="" decoding="sync" class="w-5 h-5 object-contain sprite-cutout" />
                <span class="text-[11px] font-black text-sky-950">P2</span>
              </button>
              <input id="cp-p2-name" type="text" maxlength="8" value="${escapeHtmlSafe(prefs.p2Name)}" class="w-full min-w-0 text-sm font-black text-stone-800 outline-none bg-transparent" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" id="cp-toggle-handicap" class="sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-[13px] font-black whitespace-nowrap inline-flex items-center justify-center gap-1 ${prefs.handicap ? 'bg-amber-100 border-amber-400 text-amber-950' : 'bg-white border-stone-200 text-stone-700'}">
              ${prefs.handicap ? '⭐ 親子讓分：開 (1.5秒)' : '✨ 親子讓分：關'}
            </button>
            <button type="button" id="cp-toggle-face" class="sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-[13px] font-black whitespace-nowrap inline-flex items-center justify-center gap-1 ${prefs.faceToFace ? 'bg-pink-100 border-pink-400 text-pink-950' : 'bg-sky-100 border-sky-400 text-sky-950'}">
              ${prefs.faceToFace ? '🎯 面對面 180°' : '🤝 並肩同向'}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2">
          ${LOCAL_MODE_LIST.map(m => {
            const active = selMode === m.id;
            return `
              <div data-local-card="${m.id}" class="cp-local-card relative p-2.5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col gap-1 ${active ? 'bg-teal-50 border-teal-400 ring-2 ring-teal-200 shadow-xs' : 'bg-white border-stone-200 hover:bg-teal-50/40'}">
                <div class="flex items-center justify-between gap-1">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <img src="${m.img}" alt="" decoding="sync" class="w-7 h-7 object-contain shrink-0 pointer-events-none select-none" />
                    <div class="text-sm sm:text-[15px] font-black text-stone-900 leading-tight truncate">${m.name}</div>
                  </div>
                  <button type="button" data-local-rule="${m.id}" title="查看玩法規則" class="cp-local-rule-btn shrink-0 w-6 h-6 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black flex items-center justify-center">?</button>
                </div>
                <div class="text-xs sm:text-[13px] font-bold text-stone-600 leading-snug">${m.desc}</div>
              </div>`;
          }).join("")}
          <div class="p-2.5 rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50/70 flex flex-col items-center justify-center text-center gap-1 min-h-[76px]">
            <div class="text-sm font-black text-stone-500">✨ 更多新玩法</div>
            <div class="text-xs font-bold text-stone-400">敬請期待！</div>
          </div>
        </div>

        <div id="cp-local-spec-slot">${renderLocalSpecBar(selMode)}</div>

        <button type="button" id="btn-cp-local-start" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-teal-100 via-emerald-100 to-sky-100 hover:from-teal-200 hover:to-sky-200 border-2 border-teal-400 text-teal-950 font-black text-base shadow-xs">
          🚀 開始「${LOCAL_MODE_LIST.find(x => x.id === selMode)?.name || "雙人對戰"}」➜
        </button>
      </div>
    `);
  };

  const buildOnlineTabHtml = (codePrefill) => {
    const selOnlineMode = state._lastOnlineMode || "territory";
    const sameQ = state._lastOnlineSameQ !== false;
    const myAv = resolvePartyAvatar(state.coopOnlineHero || state.hero || "purin");
    const nickVal = state.coopOnlineNick || myAv.name;
    const vipOk = isOnlineVipAllowed();
    const vipSaved = vipOk ? loadPartyVipSavedPrefs() : null;
    return wc(`
      <div class="space-y-2.5">
        <div class="p-2.5 rounded-2xl bg-purple-50/70 border-2 border-purple-200 space-y-2">
          <div class="flex items-center gap-2">
            <div class="flex-1 flex items-center gap-1.5 bg-white rounded-xl border border-purple-200 px-2 py-1.5 min-w-0">
              <button type="button" id="ol-av-btn" title="點擊切換角色或小屋寵物" class="shrink-0 flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-purple-100 border border-purple-300 active:scale-95">
                <img id="ol-av-img" src="${myAv.img}" alt="" decoding="sync" class="w-5 h-5 object-contain sprite-cutout" />
              </button>
              <span class="shrink-0 text-xs font-black text-purple-900">暱稱</span>
              <input id="ol-nick" type="text" maxlength="8" value="${escapeHtmlSafe(nickVal)}" class="w-full min-w-0 text-sm font-black text-stone-800 outline-none bg-transparent" />
            </div>
            <button type="button" id="btn-ol-pwd-toggle" class="sanrio-btn shrink-0 px-2.5 py-2 rounded-xl bg-white border border-purple-200 text-purple-900 text-xs font-black whitespace-nowrap">🔒 密碼</button>
          </div>
          <div id="ol-pwd-row" class="hidden">
            <label class="flex items-center gap-2 bg-white rounded-xl border border-purple-200 px-3 py-1.5">
              <span class="shrink-0 text-xs font-black text-purple-900">設定 4 碼房鎖（選填）</span>
              <input id="ol-pwd" type="tel" inputmode="numeric" maxlength="4" placeholder="留空表示免密碼" class="w-full min-w-0 text-sm font-black text-stone-800 outline-none bg-transparent" />
            </label>
          </div>
          ${vipOk ? `
            <button type="button" id="btn-ol-vip-enter" class="sanrio-btn w-full py-2 px-3 rounded-2xl bg-gradient-to-r from-[#FFF0C8] via-[#FCE6EE] to-[#FFF0C8] hover:from-[#FFE4A6] hover:to-[#F9D6E4] border-2 border-[#E5B05A] text-[#6E3B09] flex flex-col gap-0.5 shadow-xs text-left">
              <div class="flex items-center justify-between gap-2 w-full">
                <span class="text-sm font-black whitespace-nowrap">👑 專屬 VIP 房</span>
                <span class="shrink-0 px-2 py-0.5 rounded-full bg-white border border-[#E5B05A] text-[10.5px] font-black text-[#7A4A0A] whitespace-nowrap">免房號秒進 ➜</span>
              </div>
              <div class="text-[11px] font-bold text-[#8A5A1A] truncate w-full">${escapeHtmlSafe(formatPartyScopeSummary(vipSaved))}</div>
            </button>` : ""}
          <div class="flex items-center gap-2">
            <input id="ol-join-code" type="tel" inputmode="numeric" maxlength="4" value="${escapeHtmlSafe(codePrefill || "")}" placeholder="輸入朋友的 4 碼房號" class="flex-1 min-w-0 box-border px-3 py-2 rounded-xl bg-white border-2 border-emerald-300 text-center text-base font-black tracking-[0.2em] text-emerald-950 outline-none" />
            <button type="button" id="btn-ol-join" class="sanrio-btn shrink-0 px-4 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 border-2 border-emerald-400 text-emerald-950 font-black text-sm whitespace-nowrap shadow-2xs">加入 ➜</button>
          </div>
          <div id="ol-status-msg" class="text-xs font-black text-rose-600 empty:hidden"></div>
        </div>

        <div class="p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-purple-200 space-y-2.5">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="text-xs sm:text-sm font-black text-purple-950 inline-flex items-center gap-1">🏠 自己當房主開新房</span>
            <span id="ol-sameq-hint" class="text-[10.5px] font-black text-purple-700">${sameQ ? "🎯 房主統一抽題" : "📚 各自年級出題"}</span>
          </div>
          ${buildPartyScopeBoxHtml("ol", prefs, _partyLauncherScopeOpen, { showSameQ: true, sameQ })}
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
            ${ONLINE_MODE_LIST.map(m => `
              <div data-ol-mode="${m.id}" class="ol-mode-btn relative p-2 rounded-2xl border-2 cursor-pointer transition-all flex flex-col gap-1 ${selOnlineMode === m.id ? 'bg-purple-100 border-purple-400 ring-2 ring-purple-200 shadow-xs' : 'bg-white border-stone-200 hover:bg-purple-50/40'}">
                <div class="flex items-center justify-between gap-1">
                  <div class="flex items-center gap-1.5 min-w-0">
                    ${m.img ? `<img src="${m.img}" alt="" decoding="sync" class="w-7 h-7 object-contain shrink-0 pointer-events-none select-none" />` : `<span class="text-lg leading-none">${m.icon}</span>`}
                    <div class="text-sm font-black text-purple-950 leading-tight truncate">${m.name}</div>
                  </div>
                  <button type="button" data-ol-rule="${m.id}" title="查看玩法規則" class="ol-rule-btn shrink-0 w-6 h-6 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black flex items-center justify-center">?</button>
                </div>
                <div class="text-xs font-bold text-stone-600 leading-snug">${m.desc}</div>
              </div>
            `).join("")}
          </div>
          <button type="button" id="btn-ol-create" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-purple-100 via-pink-100 to-amber-100 hover:from-purple-200 hover:to-amber-200 border-2 border-purple-400 text-purple-950 font-black text-sm sm:text-base shadow-xs inline-flex items-center justify-center gap-1.5">
            建立連線房間 →
          </button>
        </div>
      </div>
    `);
  };

  let curTab = activeTab === "online" ? "online" : "local";

  const bindLocalEvents = (slot) => {
    const p1In = slot.querySelector("#cp-p1-name");
    const p2In = slot.querySelector("#cp-p2-name");
    if (p1In) p1In.addEventListener("change", () => { prefs.p1Name = p1In.value.trim() || "布丁狗"; saveState(); });
    if (p2In) p2In.addEventListener("change", () => { prefs.p2Name = p2In.value.trim() || "帕恰狗"; saveState(); });

    bindPartyScopeBox(slot, "cp", () => prefs, (nextScope) => {
      prefs.grade = nextScope.grade;
      prefs.subject = nextScope.subject;
      prefs.scopeMode = nextScope.scopeMode;
      prefs.customStages = nextScope.customStages;
      saveState();
    });

    const p1Btn = slot.querySelector("#cp-p1-hero-btn");
    if (p1Btn) p1Btn.addEventListener("click", () => {
      SFX.click();
      showPartyAvatarPicker(prefs.p1Hero || "purin", "選擇 P1 出戰角色", (picked) => {
        prefs.p1Hero = picked.id;
        if (isDefaultPartyAvatarName(prefs.p1Name)) prefs.p1Name = picked.name;
        saveState();
        const imgEl = slot.querySelector("#cp-p1-av-img");
        if (imgEl) imgEl.src = picked.img;
        if (p1In) p1In.value = prefs.p1Name;
      });
    });

    const p2Btn = slot.querySelector("#cp-p2-hero-btn");
    if (p2Btn) p2Btn.addEventListener("click", () => {
      SFX.click();
      showPartyAvatarPicker(prefs.p2Hero || "pochacco", "選擇 P2 出戰角色", (picked) => {
        prefs.p2Hero = picked.id;
        if (isDefaultPartyAvatarName(prefs.p2Name)) prefs.p2Name = picked.name;
        saveState();
        const imgEl = slot.querySelector("#cp-p2-av-img");
        if (imgEl) imgEl.src = picked.img;
        if (p2In) p2In.value = prefs.p2Name;
      });
    });

    const hcBtn = slot.querySelector("#cp-toggle-handicap");
    if (hcBtn) hcBtn.addEventListener("click", () => {
      SFX.click();
      prefs.handicap = !prefs.handicap;
      saveState();
      hcBtn.className = `sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-[13px] font-black whitespace-nowrap inline-flex items-center justify-center gap-1 ${prefs.handicap ? 'bg-amber-100 border-amber-400 text-amber-950' : 'bg-white border-stone-200 text-stone-700'}`;
      hcBtn.innerHTML = wc(prefs.handicap ? '⭐ 親子讓分：開 (1.5秒)' : '✨ 親子讓分：關');
    });

    const fcBtn = slot.querySelector("#cp-toggle-face");
    if (fcBtn) fcBtn.addEventListener("click", () => {
      SFX.click();
      prefs.faceToFace = !prefs.faceToFace;
      saveState();
      fcBtn.className = `sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-[13px] font-black whitespace-nowrap inline-flex items-center justify-center gap-1 ${prefs.faceToFace ? 'bg-pink-100 border-pink-400 text-pink-950' : 'bg-sky-100 border-sky-400 text-sky-950'}`;
      fcBtn.innerHTML = wc(prefs.faceToFace ? '🎯 面對面 180°' : '🤝 並肩同向');
    });

    const bindSpecBtns = () => {
      slot.querySelectorAll(".cp-tug-bo3-btn").forEach(b => b.addEventListener("click", () => {
        SFX.click();
        prefs.tugBo3 = (b.dataset.tugBo3 === "1");
        saveState();
        slot.querySelectorAll(".cp-tug-bo3-btn").forEach(x => {
          const isBo3 = x.dataset.tugBo3 === "1";
          const on = isBo3 === prefs.tugBo3;
          x.className = `cp-tug-bo3-btn sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-sm font-black ${on ? (isBo3 ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs' : 'bg-pink-100 border-pink-400 text-pink-950 shadow-2xs') : 'bg-white border-stone-200 text-stone-600'}`;
        });
      }));
      slot.querySelectorAll(".cp-bomb-goal-btn").forEach(b => b.addEventListener("click", () => {
        SFX.click();
        prefs.bombGoal = Number(b.dataset.bombGoal) === 18 ? 18 : 12;
        saveState();
        slot.querySelectorAll(".cp-bomb-goal-btn").forEach(x => {
          const g = Number(x.dataset.bombGoal);
          const on = g === prefs.bombGoal;
          x.className = `cp-bomb-goal-btn sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-sm font-black ${on ? (g === 18 ? 'bg-rose-100 border-rose-400 text-rose-950 shadow-2xs' : 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs') : 'bg-white border-stone-200 text-stone-600'}`;
        });
      }));
    };
    bindSpecBtns();

    slot.querySelectorAll(".cp-local-rule-btn").forEach(b => b.addEventListener("click", (ev) => {
      ev.stopPropagation();
      SFX.click();
      const m = LOCAL_MODE_LIST.find(x => x.id === b.dataset.localRule);
      if (m) showPartyRulePopup(m.name, m.rule, m.img);
    }));

    slot.querySelectorAll(".cp-local-card").forEach(card => card.addEventListener("click", () => {
      SFX.click();
      const mid = card.dataset.localCard;
      prefs.localMode = mid;
      saveState();
      slot.querySelectorAll(".cp-local-card").forEach(c => {
        const on = c.dataset.localCard === mid;
        c.className = `cp-local-card relative p-2.5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col gap-1 ${on ? 'bg-teal-50 border-teal-400 ring-2 ring-teal-200 shadow-xs' : 'bg-white border-stone-200 hover:bg-teal-50/40'}`;
      });
      const specSlot = slot.querySelector("#cp-local-spec-slot");
      if (specSlot) {
        if (mid === "tug") {
          specSlot.innerHTML = wc(`<div class="grid grid-cols-2 gap-2"><button type="button" data-tug-bo3="0" class="cp-tug-bo3-btn sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-sm font-black ${!prefs.tugBo3 ? 'bg-pink-100 border-pink-400 text-pink-950 shadow-2xs' : 'bg-white border-stone-200 text-stone-600'}">⚡ 1 場決勝（6 格）</button><button type="button" data-tug-bo3="1" class="cp-tug-bo3-btn sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-sm font-black ${prefs.tugBo3 ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs' : 'bg-white border-stone-200 text-stone-600'}">🏆 3 戰 2 勝（5 格）</button></div>`);
        } else if (mid === "bomb") {
          specSlot.innerHTML = wc(`<div class="grid grid-cols-2 gap-2"><button type="button" data-bomb-goal="12" class="cp-bomb-goal-btn sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-sm font-black ${prefs.bombGoal === 12 ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs' : 'bg-white border-stone-200 text-stone-600'}">🌱 輕鬆 12 次</button><button type="button" data-bomb-goal="18" class="cp-bomb-goal-btn sanrio-btn py-2 px-2 rounded-xl border-2 text-xs sm:text-sm font-black ${prefs.bombGoal === 18 ? 'bg-rose-100 border-rose-400 text-rose-950 shadow-2xs' : 'bg-white border-stone-200 text-stone-600'}">🔥 極限 18 次</button></div>`);
        } else {
          specSlot.innerHTML = "";
        }
        bindSpecBtns();
      }
      const startBtn = slot.querySelector("#btn-cp-local-start");
      const mObj = LOCAL_MODE_LIST.find(x => x.id === mid);
      if (startBtn && mObj) startBtn.innerHTML = wc(`🚀 開始「${mObj.name}」➜`);
    }));

    const startBtn = slot.querySelector("#btn-cp-local-start");
    if (startBtn) startBtn.addEventListener("click", () => {
      SFX.click();
      if (p1In) prefs.p1Name = p1In.value.trim() || "布丁狗";
      if (p2In) prefs.p2Name = p2In.value.trim() || "帕恰狗";
      saveState();
      closeModal(true);
      startCoopGame(prefs.localMode || "tug");
    });
  };

  const bindOnlineEvents = (slot) => {
    const nickIn = slot.querySelector("#ol-nick");
    const avBtn = slot.querySelector("#ol-av-btn");
    if (avBtn) avBtn.addEventListener("click", () => {
      SFX.click();
      showPartyAvatarPicker(state.coopOnlineHero || state.hero || "purin", "選擇連線出戰角色", (picked) => {
        state.coopOnlineHero = picked.id;
        if (!nickIn || isDefaultPartyAvatarName(nickIn.value)) {
          state.coopOnlineNick = picked.name;
          if (nickIn) nickIn.value = picked.name;
        }
        saveState();
        const imgEl = slot.querySelector("#ol-av-img");
        if (imgEl) imgEl.src = picked.img;
      });
    });

    const pwdToggle = slot.querySelector("#btn-ol-pwd-toggle");
    const pwdRow = slot.querySelector("#ol-pwd-row");
    if (pwdToggle && pwdRow) pwdToggle.addEventListener("click", () => {
      SFX.click();
      const hidden = pwdRow.classList.toggle("hidden");
      pwdToggle.className = `sanrio-btn shrink-0 px-2.5 py-2 rounded-xl border text-xs font-black whitespace-nowrap ${!hidden ? 'bg-purple-100 border-purple-400 text-purple-950' : 'bg-white border-purple-200 text-purple-900'}`;
    });

    bindPartyScopeBox(slot, "ol", () => prefs, (nextScope) => {
      prefs.grade = nextScope.grade;
      prefs.subject = nextScope.subject;
      prefs.scopeMode = nextScope.scopeMode;
      prefs.customStages = nextScope.customStages;
      saveState();
    }, {
      onToggleSameQ: () => {
        state._lastOnlineSameQ = !(state._lastOnlineSameQ !== false);
        const nowOn = state._lastOnlineSameQ !== false;
        const hEl = slot.querySelector("#ol-sameq-hint");
        if (hEl) hEl.innerHTML = wc(nowOn ? "🎯 房主統一抽題" : "📚 各自年級出題");
        return nowOn;
      }
    });

    const vipBtn = slot.querySelector("#btn-ol-vip-enter");
    if (vipBtn) vipBtn.addEventListener("click", () => {
      SFX.click();
      const nick = (nickIn?.value || "").trim() || defaultNick;
      state.coopOnlineNick = nick; saveState();
      enterVipOnlineRoom(nick);
    });

    slot.querySelectorAll(".ol-rule-btn").forEach(b => b.addEventListener("click", (ev) => {
      ev.stopPropagation();
      SFX.click();
      const m = ONLINE_MODE_LIST.find(x => x.id === b.dataset.olRule);
      const tip = (ONLINE_MODE_TIPS[b.dataset.olRule] || "").replace(/^💡\s*玩法：/, "");
      if (m) showPartyRulePopup(m.name, tip, m.img);
    }));

    slot.querySelectorAll(".ol-mode-btn").forEach(b => b.addEventListener("click", () => {
      SFX.click();
      state._lastOnlineMode = b.dataset.olMode;
      slot.querySelectorAll(".ol-mode-btn").forEach(x => {
        const on = x.dataset.olMode === state._lastOnlineMode;
        x.className = `ol-mode-btn relative p-2 rounded-2xl border-2 cursor-pointer transition-all flex flex-col gap-1 ${on ? 'bg-purple-100 border-purple-400 ring-2 ring-purple-200 shadow-xs' : 'bg-white border-stone-200 hover:bg-purple-50/40'}`;
      });
    }));

    const createBtn = slot.querySelector("#btn-ol-create");
    if (createBtn) createBtn.addEventListener("click", () => {
      SFX.click();
      const nick = (nickIn?.value || "").trim() || defaultNick;
      const pwd = (slot.querySelector("#ol-pwd")?.value || "").trim();
      state.coopOnlineNick = nick; saveState();
      createOnlineRoom(state._lastOnlineMode || "territory", prefs.subject, state._lastOnlineSameQ !== false, nick, pwd);
    });

    const doJoin = () => {
      SFX.click();
      const code = (slot.querySelector("#ol-join-code")?.value || "").replace(/\D/g, "").slice(0, 4);
      const nick = (nickIn?.value || "").trim() || defaultNick;
      const pwd = (slot.querySelector("#ol-pwd")?.value || "").trim();
      state.coopOnlineNick = nick; saveState();
      joinOnlineRoom(code, nick, pwd);
    };
    const joinBtn = slot.querySelector("#btn-ol-join");
    if (joinBtn) joinBtn.addEventListener("click", doJoin);
    const joinIn = slot.querySelector("#ol-join-code");
    if (joinIn) joinIn.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) doJoin(); });
  };

  const renderTabIntoSlot = (tab, codePrefill = "") => {
    curTab = tab;
    const hdrSlot = document.getElementById("coop-lobby-tabhdr");
    const bodySlot = document.getElementById("coop-lobby-body-slot");
    const titleEl = document.getElementById("modal-title");
    if (titleEl) titleEl.innerHTML = wc(tab === "local" ? "🎮 雙人派對＆親子共玩中心" : "🌐 雙手機網路連線對戰大廳");
    if (hdrSlot) {
      hdrSlot.innerHTML = renderTabHeader(tab);
      const tL = hdrSlot.querySelector("#tab-coop-local");
      const tO = hdrSlot.querySelector("#tab-coop-online");
      if (tL) tL.addEventListener("click", () => { if (curTab !== "local") { SFX.click(); renderTabIntoSlot("local"); } });
      if (tO) tO.addEventListener("click", () => { if (curTab !== "online") { SFX.click(); renderTabIntoSlot("online", prefillRoomCode); } });
    }
    if (bodySlot) {
      bodySlot.innerHTML = tab === "local" ? buildLocalTabHtml() : buildOnlineTabHtml(codePrefill);
      if (tab === "local") bindLocalEvents(bodySlot);
      else bindOnlineEvents(bodySlot);
    }
  };

  showModal(
    curTab === "local" ? "🎮 雙人派對＆親子共玩中心" : "🌐 雙手機網路連線對戰大廳",
    `<div class="space-y-2.5"><div id="coop-lobby-tabhdr" class="space-y-2"></div><div id="coop-lobby-body-slot"></div></div>`,
    false,
    { backToSpecial: true }
  );
  renderTabIntoSlot(curTab, prefillRoomCode);
}

// =========================================================================
// PART A: LOCAL SAME-DEVICE 5-MODE PARTY ENGINE (Giant Tug + Dual Upright HUD)
// =========================================================================
function runLocalCoopCountdown(isSplit, subtitle, onGo) {
  clearCoopCountdowns();
  const steps = ["3", "2", "1", "GO!"];
  const renderStep = (txt) => {
    const isGo = txt === "GO!";
    if (isGo) SFX.win(); else SFX.click();
    if (isSplit) {
      const ov = document.getElementById("coop-split-overlay");
      if (!ov) return;
      const half = (rot) => `
        <div class="flex-1 flex flex-col items-center justify-center p-4 text-center ${rot ? 'bg-sky-50/95' : 'bg-amber-50/95'}" style="${rot ? 'transform:rotate(180deg);' : ''}">
          <div class="text-sm font-black ${rot ? 'text-sky-700' : 'text-amber-800'} mb-1">📱 手機平放桌面，雙手準備！</div>
          <div class="text-7xl font-black ${isGo ? 'text-emerald-500 scale-110' : 'text-pink-500'} transition-transform">${txt}</div>
          ${subtitle ? `<div class="text-xs font-bold text-stone-600 mt-1.5">${escapeHtmlSafe(subtitle)}</div>` : ""}
        </div>`;
      ov.innerHTML = half(true) + `<div class="shrink-0 h-2 bg-gradient-to-r from-amber-300 via-pink-400 to-sky-300"></div>` + half(false);
    } else {
      const dyn = document.getElementById("coop-dynamic-arena");
      const std = document.getElementById("coop-standard-body");
      if (std) std.classList.add("hidden");
      if (dyn) {
        dyn.classList.remove("hidden");
        dyn.innerHTML = `
          <div class="py-10 px-4 rounded-2xl bg-white border-2 border-pink-200 text-center space-y-2">
            <div class="text-sm font-black text-pink-600">🎯 準備開戰（題目倒數結束後亮牌！）</div>
            <div class="text-7xl font-black ${isGo ? 'text-emerald-500' : 'text-pink-500'}">${txt}</div>
            ${subtitle ? `<div class="text-sm font-black text-amber-800">${escapeHtmlSafe(subtitle)}</div>` : ""}
          </div>`;
      }
    }
  };

  steps.forEach((txt, i) => {
    const id = setTimeout(() => {
      if (!coop) return;
      renderStep(txt);
      if (i === steps.length - 1) {
        const id2 = setTimeout(() => { if (coop && typeof onGo === "function") onGo(); }, 420);
        _coopCountdownTimers.push(id2);
      }
    }, i * 850);
    _coopCountdownTimers.push(id);
  });
}

async function startCoopGame(subMode) {
  cleanupCoopAndOnline();
  syncCoopFontBtnLabel();
  const prefs = getCoopPrefs();
  const playGrade = getPartyGradeMetaSafe(prefs.grade || CLOUD_GRADE).code;
  const playScopeMode = prefs.scopeMode || "all";
  const playCustomStages = normalizePartyCustomStages(prefs.customStages);
  await ensurePartyScopeBanksLoaded(playGrade, prefs.subject);
  const shortOnly = (subMode === "tug" || (subMode === "vs" && prefs.faceToFace));
  const pool = buildCoopPool(prefs.subject, { grade: playGrade, scopeMode: playScopeMode, customStages: playCustomStages, shortOnly });
  const heroPool = buildCoopPool(prefs.subject, { grade: playGrade, scopeMode: playScopeMode, customStages: playCustomStages, tier: "hero" });

  const bonusIdxs = shuffle([0,1,2,3,4,5,6,7,8]).slice(0, 2);
  const bonusTiles = {};
  bonusTiles[bonusIdxs[0]] = "shield";
  bonusTiles[bonusIdxs[1]] = "mystery";

  const firstTurn = Math.random() < 0.5 ? 1 : 2;
  const p1Av = resolvePartyAvatar(prefs.p1Hero || "purin");
  const p2Av = resolvePartyAvatar(prefs.p2Hero || "pochacco");
  const p1Icon = p1Av.icon;
  const p2Icon = p2Av.icon;
  const p1Name = prefs.p1Name || p1Av.name;
  const p2Name = prefs.p2Name || p2Av.name;
  const firstName = firstTurn === 1 ? `${p1Icon} ${p1Name}` : `${p2Icon} ${p2Name}`;

  const tugBo3 = !!prefs.tugBo3;
  const tugMaxSteps = tugBo3 ? 5 : 6;
  const bombGoal = prefs.bombGoal === 18 ? 18 : 12;
  const firstBombFuse = subMode === "bomb" ? getBombTurnFuseInfo(0, pool[0]) : { total: 18, bonusTag: "" };
  coop = {
    subMode, subj: prefs.subject, grade: playGrade, scopeMode: playScopeMode, customStages: playCustomStages, p1Name, p2Name, p1Icon, p2Icon, p1Hero: p1Av.id, p2Hero: p2Av.id, p1Img: p1Av.img, p2Img: p2Av.img,
    handicap: !!prefs.handicap, faceToFace: !!prefs.faceToFace,
    pool, heroPool, idx: 0, heroIdx: 0,
    p1: 0, p2: 0, p1Streak: 0, p2Streak: 0, teamCombo: 0,
    bossHp: 1800, bossMaxHp: 1800,
    bossShieldActive: false, bossShieldDone: false, bossShieldP1: false, bossShieldP2: false, bossLastHit: null,
    turn: firstTurn, firstTurnBanner: `🎲 隨機抽籤：由 ${firstName} 先攻！`,
    timeLeft: subMode === "vs" ? 60 : (subMode === "bomb" ? firstBombFuse.total : 0),
    bombMaxTime: firstBombFuse.total, bombBonusTag: firstBombFuse.bonusTag, bombPasses: 0, bombGoal, bombCheerCount: 0, bombExtinguisherUsed: false, bombJustPassed: false,
    ropePos: 0, tugMaxSteps, tugBo3, tugRound: 1, tugWins: { p1: 0, p2: 0 }, lastBurstMsg: "", lastPullDir: 0,
    frozen: { 1: false, 2: false }, freezeLeftMs: { 1: 0, 2: 0 }, wrongStreak: { 1: 0, 2: 0 }, wrongTried: { 1: [], 2: [] }, handicapLockP2: false, _handicapAppliedIdx: -1,
    board: Array(9).fill(0), locks: Array(9).fill(false), bonusTiles, lastClaimedTile: -1,
    stealsLeft: { 1: 2, 2: 2 }, activeTile: null, activeTileIsSteal: false, terrStealStep: 0, turnCount: 0, activeQ: null,
    wrongList: [], locked: false, timerId: null
  };

  const hdr = document.getElementById("main-header");
  if (hdr) hdr.classList.add("hidden"); const _tb = document.getElementById("top-brand-bar"); if (_tb) _tb.classList.add("hidden"); const _st = document.getElementById("btn-scroll-top"); if (_st) _st.classList.add("hidden");
  document.getElementById("view-map").classList.add("hidden");
  document.getElementById("view-battle").classList.add("hidden");
  document.getElementById("view-coop").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "instant" });

  const p1N = document.getElementById("coop-p1-name");
  const p2N = document.getElementById("coop-p2-name");
  const p1Z = document.getElementById("coop-p1-zone-label");
  const p2Z = document.getElementById("coop-p2-zone-label");
  if (p1N) p1N.textContent = `${p1Icon} ${coop.p1Name}`;
  if (p2N) p2N.textContent = `${p2Icon} ${coop.p2Name}`;
  if (p1Z) p1Z.textContent = `${p1Icon} ${coop.p1Name} 作答區`;
  if (p2Z) p2Z.textContent = `${p2Icon} ${coop.p2Name} 作答區`;

  const titles = { tug: tugBo3 ? "🏆 拔河冠軍賽（3戰2勝）" : "🪢 星光拔河賽", territory: "🏁 3×3奪地戰", bomb: "💣 接力傳炸彈", boss: "🤝 合作打魔王（1,800 體力）", vs: "⚡ 是非搶答" };
  const _wcP = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5") : s;
  document.getElementById("coop-title").innerHTML = _wcP(titles[subMode] || "雙人派對");
  document.getElementById("coop-mode-badge").innerHTML = _wcP(`🎮 ${getPartyGradeMetaSafe(coop.grade).short}・${formatPartySubjectShort(coop.subj)}・${formatPartyScopeText(coop.scopeMode, coop.customStages)}`);

  if ((subMode === "tug" || subMode === "vs") && coop.faceToFace) {
    document.getElementById("coop-classic-card").classList.add("hidden");
    document.getElementById("coop-split-overlay").classList.remove("hidden");
    runLocalCoopCountdown(true, subMode === "tug" ? "🪢 把巨無霸布丁狗拉向自己！" : "⚡ 60 秒雙向大搶答！", () => {
      if (!coop) return;
      if (subMode === "vs") {
        coop.timerId = setInterval(() => {
          if (!coop || coop.paused) return;
          coop.timeLeft -= 1;
          if (coop.timeLeft <= 5 && coop.timeLeft > 0) SFX.click();
          updateSplitTimersDOM();
          if (coop.timeLeft <= 0) finishCoopGame("timeup");
        }, 1000);
      }
      renderFaceToFaceSplit();
    });
    return;
  }

  document.getElementById("coop-classic-card").classList.remove("hidden");
  configureCoopStageBanner({
    compact: subMode !== "boss",
    showDragon: subMode === "boss",
    hideTimer: (subMode === "territory" || subMode === "bomb" || subMode === "tug"),
    p1Img: coop.p1Img,
    p2Img: coop.p2Img
  });
  const _sb = document.getElementById("coop-stage-banner");
  if (_sb) _sb.classList.toggle("hidden", subMode === "boss");
  const _p2OptsEl = document.getElementById("coop-p2-opts");
  if (_p2OptsEl && _p2OptsEl.parentElement) _p2OptsEl.parentElement.classList.toggle("hidden", subMode === "boss");
  if (subMode === "territory") {
    document.getElementById("coop-standard-body").classList.add("hidden");
    document.getElementById("coop-dynamic-arena").classList.remove("hidden");
    document.getElementById("coop-timer-box").textContent = "🏁 策略搶地";
    renderTerritoryLocal(coop.firstTurnBanner);
    return;
  }
  if (subMode === "bomb") {
    document.getElementById("coop-timer-box").textContent = "💣 準備拆彈...";
    runLocalCoopCountdown(false, `🎲 隨機抽籤：炸彈先交給 ${firstName}！`, () => {
      if (!coop) return;
      startBombLocalTimer();
      renderBombLocal(coop.firstTurnBanner);
    });
    return;
  }
  if (subMode === "tug") {
    document.getElementById("coop-timer-box").textContent = "🪢 準備拔河...";
    runLocalCoopCountdown(false, "🪢 倒數完畢立刻開拉！", () => {
      if (!coop) return;
      document.getElementById("coop-standard-body").classList.remove("hidden");
      document.getElementById("coop-dynamic-arena").classList.remove("hidden");
      document.getElementById("coop-timer-box").textContent = "🪢 並肩拔河";
      renderCoopState();
    });
    return;
  }
  if (subMode === "vs") {
    document.getElementById("coop-timer-box").textContent = "⏱️ 準備搶答...";
    runLocalCoopCountdown(false, "⚡ 60 秒搶答大戰！", () => {
      if (!coop) return;
      document.getElementById("coop-dynamic-arena").classList.remove("hidden");
      document.getElementById("coop-standard-body").classList.remove("hidden");
      coop.timerId = setInterval(() => {
        if (!coop || coop.paused) return;
        coop.timeLeft -= 1;
        if (coop.timeLeft <= 5 && coop.timeLeft > 0) SFX.click();
        updateSideBySideVsTimerBar();
        if (coop.timeLeft <= 0) finishCoopGame("timeup");
      }, 1000);
      renderCoopState();
    });
    return;
  }
  document.getElementById("coop-dynamic-arena").classList.remove("hidden");
  document.getElementById("coop-standard-body").classList.remove("hidden");
  document.getElementById("coop-timer-box").innerHTML = (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("🤝 4連對重擊 -450", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5") : "🤝 4連對重擊 -450";
  renderCoopState(coop.firstTurnBanner);
}

function updateSplitTimersDOM() {
  if (!coop) return;
  const isRush = coop.timeLeft <= 15;
  const urgent = coop.timeLeft <= 10;
  const pct = Math.max(0, Math.round((coop.timeLeft / 60) * 100));
  [1, 2].forEach(p => {
    const el = document.getElementById(`split-timer-p${p}`);
    if (el) {
      el.textContent = isRush ? `🔥 雙倍｜${coop.timeLeft}` : `⏱️ ${coop.timeLeft}`;
      el.className = `px-3 py-0.5 rounded-full font-black text-base shadow-sm transition-all ${urgent ? 'bg-[#FDE2E6] text-[#8E2D3D] animate-pulse scale-110' : (isRush ? 'bg-gradient-to-r from-[#FDECC8] to-[#FAD4DC] text-[#7A4A0A] animate-pulse' : 'bg-[#FAD9E6] text-[#7A1F42]')}`;
    }
    const bar = document.getElementById(`split-tbar-p${p}`);
    if (bar) {
      bar.style.width = `${pct}%`;
      bar.className = `h-full transition-all duration-500 ${isRush ? 'bg-gradient-to-r from-[#FDE2E6] via-orange-400 to-amber-400' : 'bg-gradient-to-r from-amber-400 to-[#F5C5D9]'}`;
    }
  });
  if (coop.timeLeft === 15) {
    const cEl = document.getElementById("split-center-msg");
    if (cEl) cEl.textContent = "🔥 最後 15 秒！每題雙倍 2 分決勝時刻！";
  }
}

function updateSideBySideVsTimerBar() {
  if (!coop || coop.subMode !== "vs") return;
  const isRush = coop.timeLeft <= 15;
  const urgent = coop.timeLeft <= 10;
  const pct = Math.max(0, Math.round((coop.timeLeft / 60) * 100));
  const tb = document.getElementById("coop-timer-box");
  if (tb) tb.textContent = isRush ? `🔥雙倍 ${coop.timeLeft}s` : `⏱️ ${coop.timeLeft}s`;
  const dyn = document.getElementById("coop-dynamic-arena");
  if (dyn) {
    dyn.innerHTML = `
      <div class="p-2.5 rounded-2xl border-2 ${isRush ? 'bg-gradient-to-r from-rose-50 via-amber-50 to-rose-50 border-rose-400 fever-rainbow-ring' : 'bg-amber-50 border-amber-300'} space-y-1.5">
        <div class="flex items-center justify-between text-sm font-black">
          <span class="text-amber-900">${coop.p1Icon || "🍮"} ${escapeHtmlSafe(coop.p1Name)}：${coop.p1} 分${coop.p1Streak >= 3 ? ` <span class="text-rose-600 text-xs">🔥${coop.p1Streak}連</span>` : ''}</span>
          <span class="px-3 py-0.5 rounded-full ${urgent ? 'bg-[#FDE2E6] text-[#8E2D3D] text-lg animate-pulse' : (isRush ? 'bg-gradient-to-r from-[#FDECC8] to-[#FAD4DC] text-[#7A4A0A] text-base' : 'bg-[#FAD9E6] text-[#7A1F42] text-base')}">${isRush ? '🔥 雙倍 ' : '⏱️ '}${coop.timeLeft} 秒</span>
          <span class="text-sky-900">${coop.p2Icon || "🐾"} ${escapeHtmlSafe(coop.p2Name)}：${coop.p2} 分${coop.p2Streak >= 3 ? ` <span class="text-rose-600 text-xs">🔥${coop.p2Streak}連</span>` : ''}</span>
        </div>
        <div class="h-2.5 rounded-full bg-white overflow-hidden border border-pink-200"><div class="h-full ${isRush ? 'bg-gradient-to-r from-rose-500 via-orange-400 to-amber-400' : 'bg-gradient-to-r from-pink-400 to-amber-400'} transition-all" style="width:${pct}%"></div></div>
      </div>`;
  }
}

function applyHandicapLockIfNeeded(onUnlock) {
  if (!coop || !coop.handicap || (coop.subMode !== "tug" && coop.subMode !== "vs")) {
    if (coop) coop.handicapLockP2 = false;
    return;
  }
  // Only lock P2 once when advancing to a NEW question, never on wrong-answer / unfreeze re-renders!
  if (coop._handicapAppliedIdx === coop.idx) return;
  coop._handicapAppliedIdx = coop.idx;
  if (_coopHandicapTimer) { clearTimeout(_coopHandicapTimer); _coopHandicapTimer = null; }
  coop.handicapLockP2 = true;
  const lockedQIdx = coop.idx;
  _coopHandicapTimer = setTimeout(() => {
    if (!coop || coop.idx !== lockedQIdx) return;
    coop.handicapLockP2 = false;
    if (typeof onUnlock === "function") onUnlock();
  }, 1500);
}

// --- Escalating Freeze Helpers (Scheme A: 1.5s -> 3.0s -> 5.0s -> 7.0s cap, reset on correct) ---
function getEscalatingFreezeMs(wrongStreak) {
  const n = Math.max(1, Number(wrongStreak) || 1);
  if (n === 1) return 1500;
  if (n === 2) return 3000;
  if (n === 3) return 5000;
  return 7000;
}
function formatFreezeBadgeText(wrongStreak, leftMs) {
  const n = Math.max(1, Number(wrongStreak) || 1);
  const sec = (Math.max(0, Number(leftMs) || 0) / 1000).toFixed(1);
  if (n >= 3) return `🧊 連錯×${n} 大冰塊 ${sec}s`;
  if (n === 2) return `❄️ 連錯×2 冰凍 ${sec}s`;
  return `❄️ 冰凍 ${sec}s`;
}
function getFreezeBadgeClass(wrongStreak) {
  const n = Math.max(1, Number(wrongStreak) || 1);
  if (n >= 3) return "bg-[#E2E7FF] text-[#28357A] animate-pulse";
  if (n === 2) return "bg-[#D7EFFA] text-[#1A5478]";
  return "bg-[#D7EFFA] text-[#1A5478]";
}

// --- 180° Face-to-Face Fullscreen Split Screen (Giant Tug + Dual Upright Dashboard & Big Timer) ---
function renderFaceToFaceSplit(feedbackMsg = "") {
  const ov = document.getElementById("coop-split-overlay");
  if (!ov || !coop) return;
  const q = coop.pool[coop.idx % coop.pool.length];
  const fc = getCoopFontClasses();
  const labels = ["A", "B", "C", "D"];
  const isTug = coop.subMode === "tug";
  const cleanQ = cleanMiniPrompt(q.q);
  const dynQSize = cleanQ.length > 32 ? "text-sm leading-snug" : fc.splitQ;

  applyHandicapLockIfNeeded(() => {
    document.querySelectorAll(".split-p2-opt").forEach(b => {
      if (!coop || coop.frozen[2] || b.dataset.wrong === "1") return;
      b.disabled = false;
      b.classList.remove("opacity-45");
    });
  });

  const renderPlayerHalf = (player) => {
    const isP2 = player === 2;
    const myName = isP2 ? coop.p2Name : coop.p1Name;
    const oppName = isP2 ? coop.p1Name : coop.p2Name;
    const myScore = isP2 ? coop.p2 : coop.p1;
    const oppScore = isP2 ? coop.p1 : coop.p2;
    const myStreak = isP2 ? coop.p2Streak : coop.p1Streak;
    const tugSteps = coop.tugMaxSteps || 6;
    const myPullNeed = isP2 ? Math.max(0, tugSteps - coop.ropePos) : Math.max(0, tugSteps + coop.ropePos);
    const frozen = !!coop.frozen[player];
    const hLock = isP2 && coop.handicapLockP2;
    const disabled = frozen || hLock || coop.locked;
    const wsNow = (coop.wrongStreak && coop.wrongStreak[player]) || 1;
    const accentBg = frozen
      ? (wsNow >= 3 ? "bg-indigo-100/95 ring-4 ring-inset ring-indigo-400" : "bg-sky-100/95 ring-4 ring-inset ring-sky-400")
      : (isP2 ? "bg-sky-50/95" : "bg-amber-50/95");
    const btnClr = isP2 ? "bg-white border-sky-300 active:bg-sky-100 text-sky-950" : "bg-white border-amber-300 active:bg-amber-100 text-amber-950";
    const urgent = !isTug && coop.timeLeft <= 10;
    const pct = !isTug ? Math.max(0, Math.round((coop.timeLeft / 60) * 100)) : 0;

    // Dual-direction upright dashboard so BOTH players read scores & countdown right-side-up!
    const topHud = isTug ? `
      <div class="flex items-center justify-between gap-1.5 text-xs font-black">
        <span class="px-2 py-0.5 rounded-full ${isP2 ? 'bg-sky-200 text-sky-950' : 'bg-amber-200 text-amber-950'}">${isP2 ? '🐾' : '🍮'} 我 ${myScore}題</span>
        <span id="split-freeze-p${player}" class="px-2 py-0.5 rounded-full ${frozen ? getFreezeBadgeClass(coop.wrongStreak && coop.wrongStreak[player]) : (hLock ? 'bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A]' : 'bg-white border border-pink-200 text-pink-700')}">
          ${frozen ? formatFreezeBadgeText(coop.wrongStreak && coop.wrongStreak[player], coop.freezeLeftMs && coop.freezeLeftMs[player]) : (hLock ? '🐣 讓分中' : (myStreak >= 2 ? `🔥 ${myStreak}連對×2！` : `還差 ${myPullNeed} 格贏`))}
        </span>
        <span class="px-2 py-0.5 rounded-full bg-white/80 border border-stone-200 text-stone-600">對手 ${oppScore}題</span>
      </div>` : `
      <div class="space-y-1">
        <div class="flex items-center justify-between gap-1.5 text-xs font-black">
          <span class="px-2 py-0.5 rounded-full ${isP2 ? 'bg-sky-200 text-sky-950' : 'bg-amber-200 text-amber-950'}">${isP2 ? '🐾' : '🍮'} 我 ${myScore}分${myScore > oppScore ? ' 👑' : ''}${myStreak >= 3 ? ` 🔥${myStreak}` : ''}</span>
          <span id="split-timer-p${player}" class="px-3 py-0.5 rounded-full font-black text-base shadow-sm ${urgent ? 'bg-[#FDE2E6] text-[#8E2D3D] animate-pulse scale-110' : (coop.timeLeft <= 15 ? 'bg-gradient-to-r from-[#FDECC8] to-[#FAD4DC] text-[#7A4A0A] animate-pulse' : 'bg-[#FAD9E6] text-[#7A1F42]')}">${coop.timeLeft <= 15 ? '🔥 雙倍｜' : '⏱️ '}${coop.timeLeft}</span>
          <span class="px-2 py-0.5 rounded-full bg-white/80 border border-stone-200 text-stone-600">對手 ${oppScore}分${oppScore > myScore ? ' 👑' : ''}</span>
        </div>
        <div class="h-1.5 rounded-full bg-white/80 overflow-hidden"><div id="split-tbar-p${player}" class="h-full ${urgent ? 'bg-rose-500' : 'bg-gradient-to-r from-amber-400 to-pink-500'} transition-all duration-500" style="width:${pct}%"></div></div>
      </div>`;

    return `
      <div id="split-half-${player}" class="coop-split-half flex-1 flex flex-col justify-evenly gap-1 px-3 py-1.5 ${accentBg} overflow-hidden transition-all duration-150" style="${isP2 ? 'transform:rotate(180deg);' : ''}${coop.paused ? 'filter:blur(8px);pointer-events:none;' : ''}">
        ${topHud}
        <div class="px-3 py-2 rounded-xl bg-white border-2 ${frozen ? 'border-blue-400 bg-sky-50/60' : 'border-pink-200'} text-center shadow-xs">
          <div class="min-h-[24px] flex items-center justify-center">
            ${frozen ? `<div id="split-freeze-q-p${player}" class="inline-block px-3 py-0.5 rounded-full text-xs font-black shadow-xs ${getFreezeBadgeClass(wsNow)}">${formatFreezeBadgeText(wsNow, coop.freezeLeftMs && coop.freezeLeftMs[player])}</div>` : `<div class="text-[10px] font-bold text-pink-600">${escapeHtmlSafe(q.subject || '')}｜${escapeHtmlSafe(q.tag || '搶答')}</div>`}
          </div>
          <div class="${dynQSize} font-black text-stone-800 line-clamp-3 mt-0.5">${renderPartyQuestionHtml(q.q)}</div>
        </div>
        <div class="grid grid-cols-2 gap-1.5 pb-1">
          ${q.shuffledOpts.map((opt, i) => {
            const triedWrong = !!(coop.wrongTried && coop.wrongTried[player] && coop.wrongTried[player].includes(i));
            const optDis = disabled || triedWrong;
            const optStyle = triedWrong ? "bg-stone-100 border-stone-200 text-stone-400 opacity-40 line-through" : `${btnClr} ${disabled ? 'opacity-45' : ''}`;
            return `
            <button data-sp="${player}" data-si="${i}" data-wrong="${triedWrong ? '1' : '0'}" ${optDis ? "disabled" : ""} class="${isP2 ? 'split-p2-opt' : 'split-p1-opt'} sanrio-btn ${fc.splitOpt} px-2.5 rounded-xl border-2 text-left font-black leading-tight ${optStyle}">
              <span class="opacity-65 mr-1">${labels[i]}.</span>${escapeHtmlSafe(opt)}
            </button>`;
          }).join("")}
        </div>
      </div>`;
  };

  const bo3Badge = (isTug && coop.tugBo3)
    ? `<span class="shrink-0 px-2 py-0.5 rounded-full bg-[#FDECC8] text-[#7A4A0A] text-[10px] font-black shadow-xs border border-[#E5B85B]">第${coop.tugRound}局 🍮${'●'.repeat(coop.tugWins.p1)}${'○'.repeat(2 - coop.tugWins.p1)}:${'●'.repeat(coop.tugWins.p2)}${'○'.repeat(2 - coop.tugWins.p2)}🐾</span>`
    : "";
  const centerBar = isTug ? `
    <div class="shrink-0 bg-gradient-to-r from-amber-100 via-pink-50 to-sky-100 border-y-2 border-pink-300 px-2 py-1 space-y-1">
      <div class="flex items-center justify-between gap-1 text-[11px] font-black px-1">
        <div class="flex items-center gap-1 min-w-0">
          ${bo3Badge}
          <span id="split-center-msg" class="text-pink-700 truncate">${escapeHtmlSafe(feedbackMsg || '🪢 巨無霸布丁拔河大戰！')}</span>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button id="btn-split-font" class="px-2 py-0.5 rounded-full bg-white border border-pink-300 text-pink-700 text-[10px] font-black">${fc.label}</button>
          <button id="btn-split-exit" class="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-400 text-amber-900 text-[10px] font-black">⏸️ 暫停</button>
        </div>
      </div>
      ${renderGiantTugBarHtml(coop.ropePos, coop.p1Name, coop.p2Name, coop.lastBurstMsg, true, coop.tugMaxSteps || 6, coop.lastPullDir || 0)}
    </div>` : `
    <div class="shrink-0 bg-gradient-to-r from-amber-100 via-pink-100 to-sky-100 border-y-2 border-pink-300 px-3 py-1.5 flex items-center justify-between text-xs font-black">
      <span id="split-center-msg" class="text-pink-700 truncate">${escapeHtmlSafe(feedbackMsg || '⚡ 60 秒雙向大搶答！')}</span>
      <div class="flex items-center gap-1.5 shrink-0">
        <button id="btn-split-font" class="px-2 py-0.5 rounded-full bg-white border border-pink-300 text-pink-700 text-[10px] font-black">${fc.label}</button>
        <button id="btn-split-exit" class="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-400 text-amber-900 text-[10px] font-black">⏸️ 暫停</button>
      </div>
    </div>`;

  const bindSplitButtons = (rootEl) => {
    if (!rootEl) return;
    rootEl.querySelectorAll("button[data-sp]").forEach(btn => {
      btn.addEventListener("pointerdown", (e) => {
        if (btn.disabled) return;
        e.preventDefault();
        handleCoopAnswer(Number(btn.dataset.sp), Number(btn.dataset.si));
      });
    });
  };

  // Expose partial single-player updater so freezing/unfreezing NEVER disturbs the other player's DOM!
  window._updateSplitPlayerHalf = (targetPlayer, centerMsg) => {
    const oldHalf = document.getElementById(`split-half-${targetPlayer}`);
    if (oldHalf && coop) {
      const tmp = document.createElement("div");
      tmp.innerHTML = renderPlayerHalf(targetPlayer).trim();
      const newHalf = tmp.firstElementChild;
      if (newHalf) {
        oldHalf.replaceWith(newHalf);
        bindSplitButtons(newHalf);
      }
    }
    if (centerMsg !== undefined) {
      const cEl = document.getElementById("split-center-msg");
      if (cEl) cEl.textContent = centerMsg || (isTug ? '🪢 巨無霸布丁拔河大戰！' : '⚡ 60 秒雙向大搶答！');
    }
  };

  ov.innerHTML = renderPlayerHalf(2) + centerBar + renderPlayerHalf(1);

  const exitBtn = document.getElementById("btn-split-exit");
  if (exitBtn) exitBtn.addEventListener("click", () => { SFX.click(); openCoopPauseConfirm(true); });
  const fontBtn = document.getElementById("btn-split-font");
  if (fontBtn) fontBtn.addEventListener("click", cycleCoopFontScale);
  bindSplitButtons(ov);
}

function renderCoopState(bannerMsg = "") {
  if (!coop) return;
  const q = coop.pool[coop.idx % coop.pool.length];
  const fc = getCoopFontClasses();
  const isBoss = coop.subMode === "boss";
  const stageBanner = document.getElementById("coop-stage-banner");
  if (stageBanner) stageBanner.classList.toggle("hidden", isBoss);
  const p2OptsWrap = document.getElementById("coop-p2-opts") && document.getElementById("coop-p2-opts").parentElement;
  if (p2OptsWrap) p2OptsWrap.classList.toggle("hidden", isBoss);

  const p1ScoreEl = document.getElementById("coop-p1-score");
  const p2ScoreEl = document.getElementById("coop-p2-score");
  if (p1ScoreEl) p1ScoreEl.textContent = `${coop.p1} 分`;
  if (p2ScoreEl) p2ScoreEl.textContent = `${coop.p2} 分`;

  if (isBoss) {
    const bossBarEl = document.getElementById("coop-boss-bar");
    if (bossBarEl) bossBarEl.style.width = Math.max(0, Math.round((coop.bossHp / coop.bossMaxHp) * 100)) + "%";
    const centerLbl = document.getElementById("coop-center-label");
    if (centerLbl) centerLbl.textContent = coop.bossShieldActive
      ? `🛡️ 半血護盾啟動！雙方各答 1 題破盾！`
      : `🐉 魔王體力 ${coop.bossHp.toLocaleString()}/${coop.bossMaxHp.toLocaleString()}（合擊 ${coop.teamCombo % 4}/4）`;
    const dyn = document.getElementById("coop-dynamic-arena");
    if (dyn) {
      const p1TurnCls = coop.turn === 1
        ? "border-amber-400 bg-amber-100/95 text-amber-950 shadow-sm ring-2 ring-amber-300/70"
        : "border-stone-200 bg-white/80 text-stone-500";
      const p2TurnCls = coop.turn === 2
        ? "border-sky-400 bg-sky-100/95 text-sky-950 shadow-sm ring-2 ring-sky-300/70"
        : "border-stone-200 bg-white/80 text-stone-500";
      const compactScoreBar = `
        <div class="grid grid-cols-2 gap-2">
          <div class="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl border-2 transition-all ${p1TurnCls}">
            <div class="flex items-center gap-1.5 min-w-0">
              <img src="${coop.p1Img || './assets/purin.webp'}" class="w-7 h-7 object-contain shrink-0 sprite-cutout" alt="P1" />
              <span class="text-xs font-black truncate">${escapeHtmlSafe(coop.p1Name)}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${coop.turn === 1 ? `<span class="px-1.5 py-0.5 rounded-full bg-[#FDECC8] text-[#7A4A0A] text-[10px] font-black border border-[#E5B85B]">作答中</span>` : ""}
              <span class="text-xs font-black tabular-nums text-pink-600">${coop.p1}分</span>
            </div>
          </div>
          <div class="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl border-2 transition-all ${p2TurnCls}">
            <div class="flex items-center gap-1.5 min-w-0">
              <img src="${coop.p2Img || './assets/pochacco.webp'}" class="w-7 h-7 object-contain shrink-0 sprite-cutout" alt="P2" />
              <span class="text-xs font-black truncate">${escapeHtmlSafe(coop.p2Name)}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${coop.turn === 2 ? `<span class="px-1.5 py-0.5 rounded-full bg-[#D7EFFA] text-[#1A5478] text-[10px] font-black border border-[#7DBBE0]">作答中</span>` : ""}
              <span class="text-xs font-black tabular-nums text-sky-700">${coop.p2}分</span>
            </div>
          </div>
        </div>`;
      dyn.innerHTML = compactScoreBar + renderCoopBossStageHtml(
        coop.bossHp, coop.bossMaxHp, coop.teamCombo, coop.bossShieldActive,
        coop.bossShieldP1, coop.bossShieldP2,
        `${coop.p1Icon || "🍮"} ${coop.p1Name}`, `${coop.p2Icon || "🐾"} ${coop.p2Name}`,
        coop.bossLastHit,
        true
      );
    }
  } else if (coop.subMode === "tug") {
    const tSteps = coop.tugMaxSteps || 6;
    const pct = Math.max(6, Math.min(94, 50 + (coop.ropePos / tSteps) * 44));
    document.getElementById("coop-boss-bar").style.width = pct + "%";
    const bo3Txt = coop.tugBo3 ? `🏆第${coop.tugRound}局(${coop.tugWins.p1}-${coop.tugWins.p2})｜` : "";
    document.getElementById("coop-center-label").textContent = `${bo3Txt}🪢 拉鋸：${coop.ropePos < 0 ? coop.p1Name + "領先 " + (-coop.ropePos) + "/" + tSteps : (coop.ropePos > 0 ? coop.p2Name + "領先 " + coop.ropePos + "/" + tSteps : "平手")}`;
    const dyn = document.getElementById("coop-dynamic-arena");
    if (dyn) dyn.innerHTML = renderGiantTugBarHtml(coop.ropePos, coop.p1Name, coop.p2Name, coop.lastBurstMsg, false, tSteps, coop.lastPullDir || 0);
  } else if (coop.subMode === "vs") {
    updateSideBySideVsTimerBar();
    document.getElementById("coop-center-label").textContent = `第 ${coop.idx + 1} 題`;
  }

  document.getElementById("coop-q-tag").textContent = `${q.subject || "綜合"}｜${q.tag || "挑戰"}`;
  const qEl = document.getElementById("coop-q-text");
  if (qEl) { qEl.className = `${fc.q} font-black text-stone-800`; qEl.innerHTML = renderPartyQuestionHtml(q.q); }
  document.getElementById("coop-feedback").textContent = bannerMsg || "";

  const labels = ["A", "B", "C", "D"];

  if (isBoss) {
    // v6.9.1: 單屏防誤觸變色作答區（點擊 click 觸發，避免滑動誤觸換人）
    const activeP = coop.turn === 2 ? 2 : 1;
    const p1Opts = document.getElementById("coop-p1-opts");
    const p1Zone = p1Opts && p1Opts.parentElement;
    const p1Lbl = document.getElementById("coop-p1-zone-label");
    const p1Turn = document.getElementById("coop-p1-turn");
    if (p1Zone) {
      p1Zone.className = activeP === 1
        ? "p-3 rounded-2xl border-2 border-amber-400 bg-amber-50/90 space-y-2 transition-colors md:col-span-2"
        : "p-3 rounded-2xl border-2 border-sky-400 bg-sky-50/90 space-y-2 transition-colors md:col-span-2";
    }
    if (p1Lbl) {
      p1Lbl.textContent = activeP === 1
        ? `${coop.p1Icon || "🍮"} ${coop.p1Name} 作答區`
        : `${coop.p2Icon || "🐾"} ${coop.p2Name} 作答區`;
    }
    if (p1Turn) p1Turn.textContent = "👉 輪到你！";
    if (p1Opts) {
      p1Opts.innerHTML = "";
      q.shuffledOpts.forEach((opt, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.disabled = !!coop.locked;
        btn.className = `sanrio-btn px-2.5 ${fc.opt} rounded-xl border-2 text-left font-black ${activeP === 1 ? "bg-white border-amber-300 hover:bg-amber-100/70 text-stone-800" : "bg-white border-sky-300 hover:bg-sky-100/70 text-stone-800"}`;
        btn.textContent = `${labels[i]}. ${opt}`;
        btn.addEventListener("click", () => {
          if (btn.disabled) return;
          handleCoopAnswer(activeP, i);
        });
        p1Opts.appendChild(btn);
      });
    }
    window._updateSideBySidePlayer = null;
    return;
  }

  const p1LblReset = document.getElementById("coop-p1-zone-label");
  if (p1LblReset) p1LblReset.textContent = `${coop.p1Icon || "🍮"} ${coop.p1Name} 作答區`;

  applyHandicapLockIfNeeded(() => {
    document.querySelectorAll("#coop-p2-opts button").forEach(b => {
      if (!coop || coop.frozen[2] || b.dataset.wrong === "1") return;
      b.disabled = false; b.classList.remove("opacity-45");
    });
    const t2 = document.getElementById("coop-p2-turn");
    if (t2 && coop && !coop.frozen[2]) t2.textContent = "搶答！";
  });

  document.getElementById("coop-p1-turn").textContent = coop.frozen[1] ? formatFreezeBadgeText(coop.wrongStreak && coop.wrongStreak[1], coop.freezeLeftMs && coop.freezeLeftMs[1]) : "搶答！";
  document.getElementById("coop-p2-turn").textContent = coop.frozen[2] ? formatFreezeBadgeText(coop.wrongStreak && coop.wrongStreak[2], coop.freezeLeftMs && coop.freezeLeftMs[2]) : (coop.handicapLockP2 ? "🐣 讓分中..." : "搶答！");

  [1, 2].forEach(player => {
    const container = document.getElementById(`coop-p${player}-opts`);
    container.innerHTML = "";
    const zoneBox = container.parentElement;
    if (zoneBox) {
      const wsP = (coop.wrongStreak && coop.wrongStreak[player]) || 1;
      zoneBox.className = coop.frozen[player]
        ? `p-3 rounded-2xl border-2 ${wsP >= 3 ? 'border-indigo-500 bg-indigo-100/80' : 'border-sky-400 bg-sky-100/80'} space-y-2 transition-colors`
        : (player === 1 ? "p-3 rounded-2xl border-2 border-amber-300 bg-amber-50/70 space-y-2 transition-colors" : "p-3 rounded-2xl border-2 border-sky-300 bg-sky-50/70 space-y-2 transition-colors");
    }
    const disabledTurn = coop.frozen[player] || (player === 2 && coop.handicapLockP2);
    q.shuffledOpts.forEach((opt, i) => {
      const triedWrong = !!(coop.wrongTried && coop.wrongTried[player] && coop.wrongTried[player].includes(i));
      const optDis = disabledTurn || triedWrong;
      const btn = document.createElement("button");
      btn.disabled = optDis;
      btn.dataset.wrong = triedWrong ? "1" : "0";
      btn.className = `sanrio-btn px-2.5 ${fc.opt} rounded-xl border-2 text-left font-black ${triedWrong ? "bg-stone-100 border-stone-200 text-stone-400 opacity-40 line-through" : (disabledTurn ? "bg-stone-100 border-stone-200 opacity-45" : "bg-white border-pink-200 hover:bg-pink-50")}`;
      btn.textContent = `${labels[i]}. ${opt}`;
      btn.addEventListener("pointerdown", (e) => {
        if (btn.disabled) return;
        e.preventDefault();
        handleCoopAnswer(player, i);
      });
      container.appendChild(btn);
    });
  });
  window._updateSideBySidePlayer = (targetPlayer, bannerTxt) => {
    if (!coop) return;
    const qNow = coop.pool[coop.idx % coop.pool.length];
    const fcNow = getCoopFontClasses();
    const tEl = document.getElementById(`coop-p${targetPlayer}-turn`);
    if (tEl) {
      tEl.textContent = coop.frozen[targetPlayer] ? formatFreezeBadgeText(coop.wrongStreak && coop.wrongStreak[targetPlayer], coop.freezeLeftMs && coop.freezeLeftMs[targetPlayer]) : (targetPlayer === 2 && coop.handicapLockP2 ? "🐣 讓分中..." : "搶答！");
    }
    const cEl = document.getElementById(`coop-p${targetPlayer}-opts`);
    if (cEl) {
      const zBox = cEl.parentElement;
      if (zBox) {
        const wsP = (coop.wrongStreak && coop.wrongStreak[targetPlayer]) || 1;
        zBox.className = coop.frozen[targetPlayer]
          ? `p-3 rounded-2xl border-2 ${wsP >= 3 ? 'border-indigo-500 bg-indigo-100/80' : 'border-sky-400 bg-sky-100/80'} space-y-2 transition-colors`
          : (targetPlayer === 1 ? "p-3 rounded-2xl border-2 border-amber-300 bg-amber-50/70 space-y-2 transition-colors" : "p-3 rounded-2xl border-2 border-sky-300 bg-sky-50/70 space-y-2 transition-colors");
      }
      const disTurn = coop.frozen[targetPlayer] || (targetPlayer === 2 && coop.handicapLockP2);
      cEl.innerHTML = "";
      qNow.shuffledOpts.forEach((optText, i) => {
        const triedW = !!(coop.wrongTried && coop.wrongTried[targetPlayer] && coop.wrongTried[targetPlayer].includes(i));
        const b = document.createElement("button");
        b.disabled = disTurn || triedW;
        b.dataset.wrong = triedW ? "1" : "0";
        b.className = `sanrio-btn px-2.5 ${fcNow.opt} rounded-xl border-2 text-left font-black ${triedW ? "bg-stone-100 border-stone-200 text-stone-400 opacity-40 line-through" : (disTurn ? "bg-stone-100 border-stone-200 opacity-45" : "bg-white border-pink-200 hover:bg-pink-50")}`;
        b.textContent = `${labels[i]}. ${optText}`;
        b.addEventListener("pointerdown", (e) => {
          if (b.disabled) return;
          e.preventDefault();
          handleCoopAnswer(targetPlayer, i);
        });
        cEl.appendChild(b);
      });
    }
    if (bannerTxt !== undefined) {
      const fbEl = document.getElementById("coop-feedback");
      if (fbEl) fbEl.textContent = bannerTxt;
    }
  };
}

function handleCoopAnswer(player, idx) {
  if (!coop || coop.paused || coop.locked || coop.frozen[player]) return;
  if (player === 2 && coop.handicapLockP2) return;
  const q = coop.pool[coop.idx % coop.pool.length];
  const pName = player === 1 ? coop.p1Name : coop.p2Name;
  const isSplit = (coop.subMode === "tug" || coop.subMode === "vs") && coop.faceToFace;

  if (idx === q.correctIdx) {
    coop.locked = true;
    const ptsAdd = (coop.subMode === "vs" && coop.timeLeft <= 15) ? 2 : 1;
    if (player === 1) { coop.p1 += ptsAdd; coop.p1Streak += 1; coop.p2Streak = 0; }
    else { coop.p2 += ptsAdd; coop.p2Streak += 1; coop.p1Streak = 0; }
    if (coop.wrongStreak) coop.wrongStreak[player] = 0;

    let msg = `🎉 ${pName} 答對！`;
    coop.lastBurstMsg = "";
    coop.lastPullDir = 0;
    const tSteps = coop.tugMaxSteps || 6;

    if (coop.subMode === "tug") {
      const streak = player === 1 ? coop.p1Streak : coop.p2Streak;
      const pull = streak >= 2 ? 2 : 1;
      SFX.tugPull(pull >= 2);
      coop.lastPullDir = player === 1 ? -1 : 1;
      coop.ropePos = Math.max(-tSteps, Math.min(tSteps, coop.ropePos + (player === 1 ? -pull : pull)));
      coop.lastBurstMsg = streak >= 2 ? "🔥 大力拉 ×2！" : "";
      msg = streak >= 2 ? `🔥 ${pName} ${streak}連對雙倍拉扯！` : `🪢 ${pName} 拉近一步！`;
    } else if (coop.subMode === "boss") {
      if (coop.bossShieldActive) {
        if (player === 1) coop.bossShieldP1 = true; else coop.bossShieldP2 = true;
        if (coop.bossShieldP1 && coop.bossShieldP2) {
          SFX.bossCrit();
          coop.bossShieldActive = false;
          coop.bossShieldDone = true;
          coop.bossHp = Math.max(0, coop.bossHp - 350);
          coop.bossLastHit = { dmg: 350, isBreak: true, label: "🛡️ 破盾 -350!!", ts: Date.now() };
          msg = `💥 雙人聯手擊碎水晶護盾！重擊 -350 體力！`;
        } else {
          SFX.attack();
          coop.bossLastHit = { dmg: 0, label: "✨ 裂盾 1/2!", ts: Date.now() };
          msg = `🛡️ ${pName} 擊裂水晶護盾！換隊友補上一擊破盾！`;
        }
        coop.turn = coop.turn === 1 ? 2 : 1;
      } else {
        coop.teamCombo += 1;
        const isUlt = coop.teamCombo % 4 === 0;
        const dmg = isUlt ? 450 : 200;
        let nextHp = Math.max(0, coop.bossHp - dmg);
        if (!coop.bossShieldDone && nextHp <= 900 && nextHp > 0) {
          nextHp = 900;
          coop.bossShieldActive = true;
          coop.bossShieldP1 = false;
          coop.bossShieldP2 = false;
          SFX.bossCrit();
          coop.bossLastHit = { dmg, isUlt: true, label: `-${dmg} 🛡️護盾!`, ts: Date.now() };
          msg = `🛡️ 魔王半血張開水晶護盾！兩人各答對 1 題聯手破盾！`;
        } else {
          if (isUlt) SFX.bossCrit(); else SFX.attack();
          coop.bossLastHit = { dmg, isUlt, label: isUlt ? `💥 -${dmg}!!` : `-${dmg}!`, ts: Date.now() };
          msg = isUlt ? `🌟 雙人合體大絕招！超高重擊 -${dmg} 體力！` : `⚔️ ${pName} 造成 -${dmg} 體力！${q.explain || ""}`;
        }
        coop.bossHp = nextHp;
        coop.turn = coop.turn === 1 ? 2 : 1;
      }
      renderCoopState(msg);
    } else {
      SFX.attack();
      msg = ptsAdd >= 2 ? `🔥 ${pName} 尾盤雙倍搶答 +2 分！` : `🎉 ${pName} 搶答成功 +1 分！`;
    }

    if (isSplit) renderFaceToFaceSplit(msg);
    else if (coop.subMode !== "boss") { const fb = document.getElementById("coop-feedback"); if (fb) fb.textContent = msg; }

    _coopCountdownTimers.push(setTimeout(() => {
      if (!coop) return;
      coop.locked = false;
      coop.lastPullDir = 0;
      if (coop.subMode === "boss" && coop.bossHp <= 0) {
        spawnPartyConfetti(28);
        finishCoopGame("boss_clear");
      } else if (coop.subMode === "tug" && Math.abs(coop.ropePos) >= tSteps) {
        const rWinner = coop.ropePos <= -tSteps ? "p1" : "p2";
        if (coop.tugBo3) {
          coop.tugWins[rWinner] += 1;
          if (coop.tugWins[rWinner] >= 2) {
            spawnPartyConfetti(30);
            finishCoopGame(rWinner);
            return;
          }
          // Round won, proceed to next round automatically!
          SFX.win();
          const rwName = rWinner === "p1" ? `${coop.p1Icon || '🍮'} ${coop.p1Name}` : `${coop.p2Icon || '🐾'} ${coop.p2Name}`;
          const nextRMsg = `🏆 第 ${coop.tugRound} 局 ${rwName} 獲勝（${coop.tugWins.p1} - ${coop.tugWins.p2}）！下一局馬上開始...`;
          coop.locked = true;
          if (isSplit) renderFaceToFaceSplit(nextRMsg);
          else renderCoopState(nextRMsg);
          _coopCountdownTimers.push(setTimeout(() => {
            if (!coop) return;
            coop.tugRound += 1;
            coop.ropePos = 0; coop.p1Streak = 0; coop.p2Streak = 0;
            coop.wrongStreak = { 1: 0, 2: 0 }; coop.wrongTried = { 1: [], 2: [] };
            coop.frozen = { 1: false, 2: false }; coop.freezeLeftMs = { 1: 0, 2: 0 };
            [1, 2].forEach(p => { if (_coopFreezeTimers[p]) { clearInterval(_coopFreezeTimers[p]); _coopFreezeTimers[p] = null; } });
            coop.lastBurstMsg = ""; coop.lastPullDir = 0; coop.idx += 1; coop.locked = false;
            if (isSplit) renderFaceToFaceSplit(`🪢 第 ${coop.tugRound} 局開拉！`);
            else renderCoopState(`🪢 第 ${coop.tugRound} 局開拉！`);
          }, 1600));
        } else {
          spawnPartyConfetti(28);
          finishCoopGame(rWinner);
        }
      } else {
        coop.idx += 1; coop.wrongTried = { 1: [], 2: [] }; coop.bossLastHit = null;
        if (isSplit) renderFaceToFaceSplit(); else renderCoopState();
      }
    }, isSplit ? 460 : 650));
  } else {
    SFX.hit();
    recordCoopWrong(coop.wrongList, q);
    if (player === 1) coop.p1Streak = 0; else coop.p2Streak = 0;

    if (coop.subMode === "tug" || coop.subMode === "vs") {
      if (!coop.wrongStreak) coop.wrongStreak = { 1: 0, 2: 0 };
      if (!coop.freezeLeftMs) coop.freezeLeftMs = { 1: 0, 2: 0 };
      if (!coop.wrongTried) coop.wrongTried = { 1: [], 2: [] };
      coop.wrongStreak[player] = (coop.wrongStreak[player] || 0) + 1;
      if (!coop.wrongTried[player].includes(idx)) coop.wrongTried[player].push(idx);
      const fMs = getEscalatingFreezeMs(coop.wrongStreak[player]);
      const fSecStr = (fMs / 1000).toFixed(1);
      const ws = coop.wrongStreak[player];
      coop.frozen[player] = true;
      coop.freezeLeftMs[player] = fMs;
      const freezeNotice = ws >= 3
        ? `🧊 ${pName} 連錯 ${ws} 次！大冰塊凍結 ${fSecStr} 秒！`
        : (ws === 2 ? `❄️ ${pName} 連錯 2 次！冰凍加長至 ${fSecStr} 秒！` : `❄️ ${pName} 答錯冰凍 ${fSecStr} 秒！`);
      if (isSplit) {
        if (typeof window._updateSplitPlayerHalf === "function") window._updateSplitPlayerHalf(player, freezeNotice);
        else renderFaceToFaceSplit(freezeNotice);
      } else {
        if (typeof window._updateSideBySidePlayer === "function") window._updateSideBySidePlayer(player, freezeNotice);
        else renderCoopState(freezeNotice);
      }
      if (_coopFreezeTimers[player]) clearInterval(_coopFreezeTimers[player]);
      _coopFreezeTimers[player] = setInterval(() => {
        if (!coop) { clearInterval(_coopFreezeTimers[player]); _coopFreezeTimers[player] = null; return; }
        if (coop.paused) return;
        coop.freezeLeftMs[player] = Math.max(0, (coop.freezeLeftMs[player] || 0) - 100);
        if (coop.freezeLeftMs[player] <= 0) {
          clearInterval(_coopFreezeTimers[player]);
          _coopFreezeTimers[player] = null;
          coop.frozen[player] = false;
          if (isSplit) {
            if (typeof window._updateSplitPlayerHalf === "function") window._updateSplitPlayerHalf(player, "");
            else renderFaceToFaceSplit();
          } else {
            if (typeof window._updateSideBySidePlayer === "function") window._updateSideBySidePlayer(player, "");
            else renderCoopState();
          }
        } else {
          const txt = formatFreezeBadgeText(coop.wrongStreak[player], coop.freezeLeftMs[player]);
          const b1 = document.getElementById(`split-freeze-p${player}`);
          if (b1) b1.textContent = txt;
          const b2 = document.getElementById(`split-freeze-q-p${player}`);
          if (b2) b2.textContent = txt;
          const b3 = document.getElementById(`coop-p${player}-turn`);
          if (b3) b3.textContent = txt;
        }
      }, 100);
    } else {
      coop.teamCombo = 0;
      const fb = document.getElementById("coop-feedback");
      if (fb) fb.textContent = `❌ ${pName} 答錯囉！正確答案是「${q.opts[q.ans]}」`;
      if (coop.subMode === "boss") { coop.locked = true; coop.bossLastHit = null; coop.turn = coop.turn === 1 ? 2 : 1; _coopCountdownTimers.push(setTimeout(() => { if (!coop) return; coop.locked = false; renderCoopState(); }, 650)); }
    }
  }
}

function checkTerritoryWinner(board) {
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const [a,b,c] of lines) if (board[a] && board[a] === board[b] && board[b] === board[c]) return board[a];
  if (board.every(x => x !== 0)) {
    const c1 = board.filter(x => x === 1).length;
    const c2 = board.filter(x => x === 2).length;
    return c1 > c2 ? 1 : (c2 > c1 ? 2 : 3);
  }
  return 0;
}

function renderTerritoryLocal(msg = "") {
  if (!coop) return;
  const dyn = document.getElementById("coop-dynamic-arena");
  if (!dyn) return;
  const fc = getCoopFontClasses();
  const p1Cnt = coop.board.filter(x => x === 1).length;
  const p2Cnt = coop.board.filter(x => x === 2).length;
  document.getElementById("coop-p1-score").innerHTML = _olWcTxt(`${p1Cnt} 格｜🎟️×${coop.stealsLeft[1]}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px]");
  document.getElementById("coop-p2-score").innerHTML = _olWcTxt(`${p2Cnt} 格｜🎟️×${coop.stealsLeft[2]}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px]");
  document.getElementById("coop-center-label").innerHTML = _olWcTxt(`輪到 ${coop.turn === 1 ? coop.p1Name : coop.p2Name}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px]");
  document.getElementById("coop-boss-bar").style.width = `${Math.round(((p1Cnt + p2Cnt) / 9) * 100)}%`;

  const curName = coop.turn === 1 ? coop.p1Name : coop.p2Name;
  const labels = ["A", "B", "C", "D"];

  let qBoxHtml = "";
  if (coop.activeTile !== null && coop.activeQ) {
    const q = coop.activeQ;
    const stepLbl = coop.activeTileIsSteal
      ? (coop.terrStealStep === 2 ? "⚔️ 搶地攻防（第 2/2 題：答對奪下並上鎖！答錯打回空地）" : "⚔️ 搶地攻防（第 1/2 題：答對先破防！）")
      : "🏁 佔領空地（答對 1 題即佔領）";
    qBoxHtml = `
      <div class="p-3.5 rounded-2xl bg-white border-2 ${coop.activeTileIsSteal ? 'border-rose-400 bg-rose-50/40' : 'border-emerald-300'} space-y-2.5">
        <div class="flex items-center justify-between gap-2 text-xs font-black">
          <span class="px-2 py-0.5 rounded-full ${coop.activeTileIsSteal ? 'bg-[#FDE2E6] text-[#8E2D3D]' : 'bg-[#D6F3E6] text-[#16543E]'}">${stepLbl}</span>
          ${renderPartySpeakerBtnHtml("btn-local-terr-tts")}
        </div>
        <div class="text-[11px] font-bold text-stone-500">${escapeHtmlSafe(q.subject || '')}｜${escapeHtmlSafe(q.tag || '')}</div>
        <div class="${fc.q} font-black text-stone-800">${renderPartyQuestionHtml(q.q)}</div>
        <div class="grid grid-cols-2 gap-2">
          ${q.shuffledOpts.map((opt, i) => `
            <button data-terr-ans="${i}" class="sanrio-btn px-2.5 ${fc.opt} rounded-xl bg-white border-2 border-pink-200 hover:bg-pink-50 text-left font-black">${labels[i]}. ${escapeHtmlSafe(opt)}</button>
          `).join("")}
        </div>
      </div>`;
  }

  dyn.innerHTML = _olWc(`
    <div class="text-center text-xs sm:text-sm font-black ${coop.turn === 1 ? 'text-amber-900 bg-amber-100 border-amber-300' : 'text-sky-900 bg-sky-100 border-sky-300'} border-2 rounded-2xl py-2 px-3 space-y-0.5">
      <div>${msg ? escapeHtmlSafe(msg) : `✨ 輪到 ${escapeHtmlSafe(curName)}！（剩 ${coop.stealsLeft[coop.turn]} 張搶地券）`}</div>
      <div class="text-[11px] font-bold opacity-85">佔空地答 1 題｜搶敵地連對 2 題（對1錯1變空地）｜❓幸運盲盒隨機驚喜</div>
    </div>
    <div class="grid grid-cols-3 gap-2.5 max-w-xs mx-auto">
      ${(() => {
        const threats = getTerritoryThreatSet(coop.board);
        return coop.board.map((owner, idx) => {
          const locked = coop.locks[idx];
          const bonus = coop.bonusTiles[idx];
          const isMystery = bonus === "mystery" || bonus === "extra";
          const isSel = coop.activeTile === idx;
          const isThreat = threats.has(idx) && !locked;
          const justStamped = coop.lastClaimedTile === idx;
          const canTapEmpty = owner === 0 && coop.activeTile === null;
          const canTapSteal = owner !== 0 && owner !== coop.turn && !locked && coop.stealsLeft[coop.turn] > 0 && coop.activeTile === null;
          const cls = owner === 1 ? "bg-amber-100 border-amber-400 text-amber-900" : (owner === 2 ? "bg-sky-100 border-sky-400 text-sky-900" : "bg-white border-stone-300 text-stone-600 hover:bg-emerald-50");
          const badgeHtml = owner === 1
            ? `<img src="${coop.p1Img || './assets/purin.webp'}" decoding="sync" class="w-8 h-8 object-contain sprite-cutout" alt="P1" />`
            : (owner === 2
              ? `<img src="${coop.p2Img || './assets/pochacco.webp'}" decoding="sync" class="w-8 h-8 object-contain sprite-cutout" alt="P2" />`
              : `<span class="text-2xl leading-none">${bonus === "shield" ? "🛡️" : (isMystery ? "❓" : `${idx + 1}`)}</span>`);
          const subTxt = owner === 0 ? (bonus === "shield" ? "守護盾" : (isMystery ? "幸運盲盒" : "空地(1題)")) : (locked ? "🔒 已鎖定" : (canTapSteal ? "⚔️ 搶(2題)" : (owner === 1 ? coop.p1Name : coop.p2Name)));
          return `<button data-terr-tile="${idx}" ${(!canTapEmpty && !canTapSteal) ? "disabled" : ""} class="relative sanrio-btn h-20 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all ${cls} ${isSel ? 'ring-4 ring-pink-400 scale-105' : ''} ${isThreat ? 'terr-listen-glow' : ''} ${justStamped ? 'terr-stamp-pop' : ''} ${(!canTapEmpty && !canTapSteal && !isSel) ? 'opacity-80' : ''}">${isThreat ? '<span class="absolute -top-2 right-1 px-1.5 py-0.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-[9px] font-black shadow border border-[#EA9AA8]">⚡快連線</span>' : ''}${badgeHtml}<span class="text-[10px] font-black truncate max-w-[78px]">${escapeHtmlSafe(subTxt)}</span></button>`;
        }).join("");
      })()}
    </div>
    ${qBoxHtml}`);

  const ttsBtn = document.getElementById("btn-local-terr-tts");
  if (ttsBtn && coop.activeQ) {
    ttsBtn.addEventListener("click", () => speakText(cleanMiniPrompt(resolvePartyTextForViewer(coop.activeQ.q))));
  }

  dyn.querySelectorAll("button[data-terr-tile]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (!coop || coop.activeTile !== null) return;
      SFX.click();
      const tidx = Number(btn.dataset.terrTile);
      const isSteal = coop.board[tidx] !== 0;
      coop.activeTile = tidx; coop.activeTileIsSteal = isSteal;
      coop.terrStealStep = isSteal ? 1 : 0;
      coop.activeQ = isSteal ? coop.heroPool[coop.heroIdx++ % coop.heroPool.length] : coop.pool[coop.idx++ % coop.pool.length];
      renderTerritoryLocal();
    });
  });

  dyn.querySelectorAll("button[data-terr-ans]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (!coop || coop.activeTile === null || !coop.activeQ) return;
      const choice = Number(btn.dataset.terrAns);
      const q = coop.activeQ; const tidx = coop.activeTile; const isSteal = coop.activeTileIsSteal;
      const cur = coop.turn; const opp = cur === 1 ? 2 : 1;
      const curNm = cur === 1 ? coop.p1Name : coop.p2Name;

      // 2-question steal rule (matches Online Territory!)
      if (isSteal && coop.terrStealStep === 1 && choice === q.correctIdx) {
        SFX.attack();
        coop.terrStealStep = 2;
        coop.activeQ = coop.heroPool[coop.heroIdx++ % coop.heroPool.length];
        renderTerritoryLocal(`💥 ${curNm} 搶地破防（1/2）！再答對 1 題就能奪下！`);
        return;
      }

      const wasStep2 = isSteal && coop.terrStealStep === 2;
      coop.activeTile = null; coop.activeQ = null; coop.terrStealStep = 0;
      coop.turnCount = (coop.turnCount || 0) + 1;
      if (isSteal) coop.stealsLeft[cur] = Math.max(0, coop.stealsLeft[cur] - 1);

      let feedback = ""; let keepTurn = false;
      if (choice === q.correctIdx) {
        SFX.stamp();
        if (cur === 1) coop.p1 += 1; else coop.p2 += 1;
        coop.board[tidx] = cur;
        coop.lastClaimedTile = tidx;
        const bType = coop.bonusTiles[tidx];
        if (isSteal || bType === "shield") coop.locks[tidx] = true;
        if ((bType === "mystery" || bType === "extra") && !isSteal) {
          delete coop.bonusTiles[tidx];
          const canExtra = (coop.turnCount || 1) >= 3;
          const myUnl = coop.board.map((v, i) => (v === cur && !coop.locks[i] && i !== tidx) ? i : -1).filter(i => i >= 0);
          const oppUnl = coop.board.map((v, i) => (v === opp && !coop.locks[i]) ? i : -1).filter(i => i >= 0);
          const rollPool = ["shield", "ticket"];
          if (canExtra) rollPool.push("extra");
          if (myUnl.length && oppUnl.length) rollPool.push("swap");
          const picked = rollPool[Math.floor(Math.random() * rollPool.length)];
          SFX.win();
          if (picked === "extra") { keepTurn = true; feedback = `❓ 幸運盲盒開出「⚡ 再動一次」！${curNm} 繼續出招！`; }
          else if (picked === "shield") { coop.locks[tidx] = true; feedback = `❓ 幸運盲盒開出「🛡️ 免費守護盾」！第 ${tidx + 1} 格直接上鎖！`; }
          else if (picked === "swap") {
            const a = myUnl[Math.floor(Math.random() * myUnl.length)];
            const b = oppUnl[Math.floor(Math.random() * oppUnl.length)];
            coop.board[a] = opp; coop.board[b] = cur;
            feedback = `❓ 幸運盲盒開出「🔄 隨機交換」！第 ${a + 1} 格與第 ${b + 1} 格互換主人！`;
          } else {
            coop.stealsLeft[cur] += 1;
            feedback = `❓ 幸運盲盒開出「⚔️ 搶地券 +1」！${curNm} 戰力升級！`;
          }
        } else if (isSteal) { SFX.win(); feedback = `⚔️ ${curNm} 連對 2 題搶地成功並永久上鎖 🔒！`; }
        else if (bType === "shield") feedback = `🛡️ ${curNm} 佔領守護盾格，直接上鎖 🔒！`;
        else feedback = `🎉 ${curNm} 成功佔領第 ${tidx + 1} 格！`;
      } else {
        SFX.hit(); recordCoopWrong(coop.wrongList, q);
        if (wasStep2) {
          coop.board[tidx] = 0; coop.locks[tidx] = false;
          feedback = `💥 ${curNm} 搶地對 1 錯 1（正解：${q.opts[q.ans]}），第 ${tidx + 1} 格被打回空地！`;
        } else if (isSteal) {
          coop.locks[tidx] = true;
          feedback = `🛡️ ${curNm} 搶地失敗（正解：${q.opts[q.ans]}），該格上鎖 🔒！`;
        } else {
          feedback = `❌ ${curNm} 答錯了（正解：${q.opts[q.ans]}），換對手！`;
        }
      }

      const winCode = checkTerritoryWinner(coop.board);
      if (winCode) { _coopCountdownTimers.push(setTimeout(() => finishCoopGame(winCode === 1 ? "p1" : (winCode === 2 ? "p2" : "draw")), 500)); return; }
      if (!keepTurn) coop.turn = opp;
      renderTerritoryLocal(feedback);
    });
  });
}

function syncLocalBombCheerBtnDom() {
  const btn = document.getElementById("btn-local-bomb-cheer");
  if (!btn || !coop) return;
  const waitName = coop.turn === 1 ? `${coop.p2Icon || '🐾'} ${coop.p2Name}` : `${coop.p1Icon || '🍮'} ${coop.p1Name}`;
  const cnt = coop.bombCheerCount || 0;
  const clutchReady = cnt === 1 && coop.timeLeft <= 5;
  if (cnt === 0) {
    btn.disabled = false;
    btn.className = "sanrio-btn w-full py-1.5 rounded-xl text-xs font-black bg-[#D6F3E6] text-[#16543E] shadow-xs";
    btn.textContent = `📣 ${waitName} 點此加油！（隨機 +1～3 秒）`;
  } else if (clutchReady) {
    btn.disabled = false;
    btn.className = "sanrio-btn w-full py-1.5 rounded-xl text-xs font-black bg-rose-100 border-2 border-rose-400 text-rose-900 shadow-xs animate-pulse";
    btn.textContent = `🚨 危急救援！${waitName} 再幫隊友加油（高機率 +2～3 秒）！`;
  } else if (cnt === 1) {
    btn.disabled = true;
    btn.className = "sanrio-btn w-full py-1.5 rounded-xl text-xs font-black bg-stone-200 text-stone-500";
    btn.textContent = "⏳ 剩 5 秒內可發動第 2 次危急救援！";
  } else {
    btn.disabled = true;
    btn.className = "sanrio-btn w-full py-1.5 rounded-xl text-xs font-black bg-stone-200 text-stone-500";
    btn.textContent = "✅ 本輪 2 次加油都用完囉！";
  }
}

function startBombLocalTimer() {
  if (coop.timerId) clearInterval(coop.timerId);
  coop.timerId = setInterval(() => {
    if (!coop || coop.paused) return;
    coop.timeLeft -= 1;
    if (coop.timeLeft <= 4 && coop.timeLeft > 0) SFX.click();
    const tb = document.getElementById("coop-timer-box");
    if (tb) tb.textContent = `💣 ${coop.timeLeft} 秒`;
    const bEl = document.getElementById("bomb-fuse-num");
    if (bEl) bEl.textContent = `💣 ${coop.timeLeft} 秒`;
    const fBar = document.getElementById("bomb-fuse-bar");
    if (fBar) fBar.style.width = `${Math.max(0, Math.min(100, Math.round((coop.timeLeft / (coop.bombMaxTime || 18)) * 100)))}%`;
    syncLocalBombCheerBtnDom();
    if (coop.timeLeft <= 0) {
      if (!coop.bombExtinguisherUsed) {
        coop.bombExtinguisherUsed = true;
        coop.timeLeft = 8;
        coop.bombMaxTime = Math.max(coop.bombMaxTime || 12, 8);
        SFX.win();
        renderBombLocal("🧯 緊急滅火救援成功！引信重燃 +8 秒！（剩 0 次救援）");
        return;
      }
      SFX.hit();
      finishCoopGame("bomb_boom");
    }
  }, 1000);
}

function renderBombLocal(msg = "") {
  if (!coop) return;
  const dyn = document.getElementById("coop-dynamic-arena");
  if (!dyn) return;
  const q = coop.pool[coop.idx % coop.pool.length];
  const fc = getCoopFontClasses();
  const labels = ["A", "B", "C", "D"];
  const urgent = coop.timeLeft <= 4;
  const fusePct = Math.max(0, Math.round((coop.timeLeft / (coop.bombMaxTime || 12)) * 100));

  document.getElementById("coop-p1-score").textContent = `${coop.p1} 次傳遞`;
  document.getElementById("coop-p2-score").textContent = `${coop.p2} 次傳遞`;
  document.getElementById("coop-center-label").textContent = `💣 接力進度 ${coop.bombPasses} / ${coop.bombGoal}`;
  document.getElementById("coop-boss-bar").style.width = `${Math.min(100, Math.round((coop.bombPasses / coop.bombGoal) * 100))}%`;
  document.getElementById("coop-timer-box").textContent = `💣 ${coop.timeLeft} 秒`;

  const beatCls = coop.timeLeft <= 3 ? "bomb-beat-panic" : (coop.timeLeft <= 6 ? "bomb-beat-mid" : "bomb-beat-slow");
  const waitName = coop.turn === 1 ? `${coop.p2Icon || '🐾'} ${coop.p2Name}` : `${coop.p1Icon || '🍮'} ${coop.p1Name}`;
  dyn.innerHTML = `
    <div class="p-3 rounded-2xl border-2 ${urgent ? 'bg-rose-100 border-rose-400' : 'bg-orange-50 border-orange-300'} space-y-2">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 text-sm font-black text-orange-950 min-w-0">
          <span class="text-2xl ${coop.bombJustPassed ? 'bomb-fly-pass' : beatCls}">${coop.timeLeft <= 3 ? '💥' : '💣'}</span>
          <span class="truncate">炸彈在 <span class="text-rose-600">${coop.turn === 1 ? (coop.p1Icon || '🍮') + ' ' + escapeHtmlSafe(coop.p1Name) : (coop.p2Icon || '🐾') + ' ' + escapeHtmlSafe(coop.p2Name)}</span> 手上！</span>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          ${!coop.bombExtinguisherUsed ? `<span class="px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-[10px] font-black">🧯 救援×1</span>` : ""}
          <div id="bomb-fuse-num" class="px-3 py-1 rounded-full ${urgent ? 'bg-[#FDE2E6] border border-[#EA9AA8] scale-110 animate-pulse' : 'bg-[#FDE2E6] border border-[#EA9AA8]'} text-[#8E2D3D] text-lg font-black shadow">💣 ${coop.timeLeft} 秒</div>
        </div>
      </div>
      <div class="h-3 rounded-full bg-white overflow-hidden border border-orange-300"><div id="bomb-fuse-bar" class="h-full bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300 transition-all duration-500" style="width:${Math.min(100, fusePct)}%"></div></div>
      <button id="btn-local-bomb-cheer" type="button" class="sanrio-btn w-full py-1.5 rounded-xl text-xs font-black"></button>
    </div>
    <div class="p-3.5 rounded-2xl bg-white border-2 border-orange-200 space-y-2.5 text-center">
      <div class="flex items-center justify-between gap-1.5 flex-wrap text-xs font-bold text-orange-700">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span>${escapeHtmlSafe(q.subject || '')}｜${escapeHtmlSafe(q.tag || '拆彈題')}</span>
          ${coop.bombBonusTag ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black">${coop.bombBonusTag}</span>` : ""}
        </div>
        ${renderPartySpeakerBtnHtml("btn-local-bomb-tts")}
      </div>
      <div class="${fc.q} font-black text-stone-800">${renderPartyQuestionHtml(q.q)}</div>
      <div id="bomb-local-msg" class="text-xs font-black text-rose-600 empty:hidden">${msg ? escapeHtmlSafe(msg) : ""}</div>
      <div class="grid grid-cols-2 gap-2 pt-1">
        ${q.shuffledOpts.map((opt, i) => `
          <button data-bomb-ans="${i}" class="sanrio-btn px-2.5 ${fc.opt} rounded-xl bg-amber-50/70 hover:bg-amber-100 border-2 border-amber-300 text-left font-black text-stone-800">${labels[i]}. ${escapeHtmlSafe(opt)}</button>
        `).join("")}
      </div>
    </div>`;

  coop.bombJustPassed = false;
  if (typeof renderWatercolorHtmlSafe === "function") {
    dyn.innerHTML = _olWc(dyn.innerHTML);
  }
  const lbTts = document.getElementById("btn-local-bomb-tts");
  if (lbTts) lbTts.addEventListener("click", () => speakText(cleanMiniPrompt(resolvePartyTextForViewer(q.q))));
  syncLocalBombCheerBtnDom();
  const lCheerBtn = document.getElementById("btn-local-bomb-cheer");
  if (lCheerBtn) {
    lCheerBtn.addEventListener("click", () => {
      if (!coop) return;
      const cnt = coop.bombCheerCount || 0;
      const isClutch = cnt === 1 && coop.timeLeft <= 5;
      if (cnt >= 2 || (cnt === 1 && !isClutch)) return;
      const addSec = rollBombCheerSec(isClutch);
      coop.bombCheerCount = cnt + 1;
      coop.timeLeft += addSec;
      coop.bombMaxTime = Math.max(coop.bombMaxTime || 18, coop.timeLeft);
      if (addSec >= 3) SFX.win(); else SFX.petBoop();
      const bEl = document.getElementById("bomb-fuse-num");
      if (bEl) bEl.textContent = `💣 ${coop.timeLeft} 秒`;
      const tb = document.getElementById("coop-timer-box");
      if (tb) tb.textContent = `💣 ${coop.timeLeft} 秒`;
      const msgEl = document.getElementById("bomb-local-msg");
      if (msgEl) msgEl.textContent = isClutch
        ? `🚨 ${waitName} 危急救援成功！引信 +${addSec} 秒！`
        : (addSec === 3 ? `🌟 ${waitName} 奇蹟大加油！引信 +3 秒！！` : `📣 ${waitName} 熱血加油！引信 +${addSec} 秒！`);
      syncLocalBombCheerBtnDom();
    });
  }
  dyn.querySelectorAll("button[data-bomb-ans]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (!coop) return;
      const choice = Number(btn.dataset.bombAns);
      if (choice === q.correctIdx) {
        SFX.bombPass();
        if (coop.turn === 1) coop.p1 += 1; else coop.p2 += 1;
        coop.bombPasses += 1;
        if (coop.bombPasses >= coop.bombGoal) { spawnPartyConfetti(28); finishCoopGame("bomb_clear"); return; }
        coop.turn = coop.turn === 1 ? 2 : 1;
        coop.idx += 1;
        const nextQ = coop.pool[coop.idx % coop.pool.length];
        const fInfo = getBombTurnFuseInfo(coop.bombPasses, nextQ);
        coop.bombMaxTime = fInfo.total;
        coop.bombBonusTag = fInfo.bonusTag;
        coop.timeLeft = fInfo.total;
        coop.bombCheerCount = 0;
        coop.bombJustPassed = true;
        renderBombLocal(`🚀 拋傳成功！剩餘 ${coop.bombGoal - coop.bombPasses} 次拆彈！`);
      } else {
        SFX.hit(); recordCoopWrong(coop.wrongList, q);
        coop.timeLeft = Math.max(3, coop.timeLeft - 1);
        coop.idx += 1;
        renderBombLocal(`❌ 答錯扣 1 秒！（正解：${q.opts[q.ans]}）快看下一題！`);
      }
    });
  });
}

function finishCoopGame(outcome = "") {
  if (!coop) return;
  const st = coop;
  cleanupCoopAndOnline();
  coop = null;
  SFX.win();

  const isHighTier = (st.subMode === "territory" || st.subMode === "boss");
  const isTugBo3 = (st.subMode === "tug" && st.tugBo3);
  const baseStars = isHighTier ? 40 : (isTugBo3 ? 35 : 30);
  const baseExp = isHighTier ? 60 : (isTugBo3 ? 55 : 45);
  const baseBond = isHighTier ? 6 : 5;
  let winBonus = 0; let headline = "🎊 雙人派對完成！";

  if (st.subMode === "boss") { winBonus = 10; headline = "🏆 雙人協力擊敗 1,800 體力彩虹水晶龍！"; }
  else if (st.subMode === "bomb") {
    if (outcome === "bomb_clear") { winBonus = 10; headline = `🎉 成功接力 ${st.bombGoal} 次，完美拆彈！`; }
    else headline = `💥 炸彈引爆了！合力撐過 ${st.bombPasses} 次接力！`;
  } else if (st.subMode === "territory") {
    if (outcome === "p1") { winBonus = 10; headline = `👑 🍮 ${escapeHtmlSafe(st.p1Name)} 奪地大獲全勝！`; }
    else if (outcome === "p2") { winBonus = 10; headline = `👑 🐾 ${escapeHtmlSafe(st.p2Name)} 奪地大獲全勝！`; }
    else headline = "🤝 勢均力敵！平手各得雙倍星光友誼！";
  } else if (st.subMode === "tug") {
    winBonus = isTugBo3 ? 15 : 10;
    const wNm = outcome === "p1" ? `${st.p1Icon || '🍮'} ${escapeHtmlSafe(st.p1Name)}` : `${st.p2Icon || '🐾'} ${escapeHtmlSafe(st.p2Name)}`;
    headline = isTugBo3
      ? `🏆 ${wNm} 奪得 3戰2勝 拔河總冠軍！（${st.tugWins.p1} : ${st.tugWins.p2}）`
      : `🪢 ${wNm} 拔河大獲全勝！`;
  } else {
    if (st.p1 > st.p2) { winBonus = 10; headline = `⚡ 🍮 ${escapeHtmlSafe(st.p1Name)} 搶答稱王！`; }
    else if (st.p2 > st.p1) { winBonus = 10; headline = `⚡ 🐾 ${escapeHtmlSafe(st.p2Name)} 搶答稱王！`; }
    else headline = "🤝 平手！雙人星光友誼滿分！";
  }

  const totalLocalHits = (st.p1 || 0) + (st.p2 || 0);
  let rew;
  if (totalLocalHits <= 0) {
    rew = { stars: 5, wasFullQuota: true, leftAfter: getCoopDailyQuotaLeft(), consolation: true };
  } else {
    rew = consumeCoopDailyReward(baseStars + winBonus, st.grade || CLOUD_GRADE);
    if (typeof addPetEggProgress === "function") addPetEggProgress(2);
    state.totalCorrect = (state.totalCorrect || 0) + Math.min(15, totalLocalHits);
  }
  state.stars += rew.stars;
  const actualExp = totalLocalHits > 0 ? baseExp : 10;
  const actualBond = totalLocalHits > 0 ? baseBond : 1;
  const coopExp = grantExp(actualExp);
  state.bondExp = (state.bondExp || 0) + actualBond;
  state.coopPlays = (state.coopPlays || 0) + 1;
  let _localGentleRes = null;
  if (totalLocalHits > 0 && st.subj && typeof claimGentleSubjectInviteBonus === "function") {
    _localGentleRes = claimGentleSubjectInviteBonus(st.subj);
  }
  if (totalLocalHits > 0 && st.subj && typeof recordRecentSubjectPlay === "function") {
    recordRecentSubjectPlay(st.subj, 1);
  }
  saveState();
  renderHUD();

  let partyBannerImg = "./assets/images/party_result_coop.webp";
  if ((st.subMode === "bomb" && outcome !== "bomb_clear") || totalLocalHits <= 0) {
    partyBannerImg = "./assets/images/party_result_bomb.webp";
  } else if (outcome === "p1" || (st.subMode !== "boss" && st.subMode !== "bomb" && st.subMode !== "territory" && st.subMode !== "tug" && st.p1 > st.p2)) {
    partyBannerImg = "./assets/images/party_result_p1.webp";
  } else if (outcome === "p2" || (st.subMode !== "boss" && st.subMode !== "bomb" && st.subMode !== "territory" && st.subMode !== "tug" && st.p2 > st.p1)) {
    partyBannerImg = "./assets/images/party_result_p2.webp";
  }
  const p1Emb = (typeof renderHeroEmblemHtml === "function") ? renderHeroEmblemHtml("purin", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5") : "🍮";
  const p2Emb = (typeof renderHeroEmblemHtml === "function") ? renderHeroEmblemHtml("pochacco", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5") : "🐾";
  const _wcParty = (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe : (x => x);

  showModal("🎊 雙人派對結算", _wcParty(`
    <div class="text-center space-y-3 py-1">
      <div class="w-full aspect-[16/9] max-h-[190px] rounded-2xl overflow-hidden border-2 border-[#EED3DC] shadow-sm bg-[#FFFDF9]">
        <img src="${partyBannerImg}" alt="雙人派對結算" class="w-full h-full object-cover block" />
      </div>
      <div class="text-lg sm:text-xl font-black text-[#A83862] leading-snug">${headline}</div>
      <p class="text-xs sm:text-sm font-black text-stone-700 inline-flex items-center justify-center gap-2 flex-wrap">
        <span class="inline-flex items-center gap-0.5">${p1Emb}<span>${escapeHtmlSafe(st.p1Name)}：${st.p1} 題</span></span>
        <span class="text-stone-300">｜</span>
        <span class="inline-flex items-center gap-0.5">${p2Emb}<span>${escapeHtmlSafe(st.p2Name)}：${st.p2} 題</span></span>
      </p>
      <div class="inline-block px-4 py-2 rounded-2xl bg-[#FFF6DC] border-2 border-[#E6C782] text-xs sm:text-sm font-black text-[#6E440B]">
        獲得 +${rew.stars} ⭐ ｜ +${actualExp} 經驗 ｜ +${actualBond} 星光友誼
        ${rew.isLowerReview ? `<div class="text-[10px] text-sky-700 mt-0.5">（本場為${getPartyGradeMetaSafe(st.grade || CLOUD_GRADE).full}溫故知新，星星依重溫倍率發放）</div>` : ""}
        ${!rew.wasFullQuota ? '<div class="text-[10px] text-emerald-700 mt-0.5">（今日 5 場滿星已領滿 ✨ 繼續同樂依然可拿完整經驗、孵蛋與星光友誼，外加暖心練習星！）</div>' : `<div class="text-[10px] text-amber-800 mt-0.5">今日剩餘滿星雙人次數：${rew.leftAfter} / ${COOP_DAILY_REWARD_CAP} 場</div>`}
      </div>
      ${_localGentleRes ? `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-black text-emerald-800">${_localGentleRes.text}</div>` : ""}
      ${coopExp.levelsGained > 0 ? `<div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-black text-amber-900">🎉 勇者升級至 ${coopExp.newLevel} 級！賀禮 +${coopExp.giftStars} ⭐</div>` : ""}
      ${buildWrongReviewHtml(st.wrongList, { crossGrade: (st.grade || CLOUD_GRADE) !== getPartyMajorGradeCode(), roomGradeLabel: getPartyGradeMetaSafe(st.grade || CLOUD_GRADE).full })}
      <div class="space-y-2 pt-1">
        <button id="btn-coop-again" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#FCE1EC] hover:bg-[#F9D0E2] border-2 border-[#E39BB8] text-[#7D2B4C] font-black text-sm shadow-2xs">🔄 再玩一場（同玩法）</button>
        <div class="grid grid-cols-2 gap-2">
          <button id="btn-coop-hub" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-[#E8F4FA] hover:bg-[#D5EAF5] border-2 border-[#A6CEE3] text-[#1A5276] font-black text-xs sm:text-sm">🎮 雙人派對中心</button>
          <button id="btn-coop-done" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-[#F5F2EE] hover:bg-[#EAE5DF] border-2 border-[#DCD5CC] text-stone-700 font-black text-xs sm:text-sm">🗺️ 返回冒險地圖</button>
        </div>
      </div>
    </div>
  `), false, { lockClose: true, hideFontBtn: true });

  bindSaveWrongsBtn(st.wrongList, (st.grade || CLOUD_GRADE) !== getPartyMajorGradeCode());
  document.getElementById("btn-coop-again").addEventListener("click", () => {
    SFX.click(); closeModal(true);
    if (typeof maybeTriggerPendingEyeRest === "function" && maybeTriggerPendingEyeRest()) return;
    startCoopGame(st.subMode);
  });
  document.getElementById("btn-coop-hub").addEventListener("click", () => {
    SFX.click(); closeModal(true); backToMap();
    if (typeof maybeTriggerPendingEyeRest === "function" && maybeTriggerPendingEyeRest()) return;
    openCoopLauncher("local");
  });
  document.getElementById("btn-coop-done").addEventListener("click", () => { SFX.click(); closeModal(true); backToMap(); });
}

// =========================================================================
// PART B: PERSISTENT FIREBASE RTDB PARTY ROOM (CHAT + LIVE SWITCH + 6 MODES)
// =========================================================================
async function fbReq(method, path, body = null) {
  const url = `${FIREBASE_RTDB_URL}/${path}.json`;
  const opts = { method, headers: { "Content-Type": "application/json" } };
  if (body !== null) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error("Firebase HTTP " + res.status);
  return await res.json();
}

function _olWc(htmlStr, cls = "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") {
  return (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe(htmlStr, cls) : htmlStr;
}
function _olWcTxt(txt, cls = "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") {
  return (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(txt, cls) : txt;
}
function _olWatercolorizeEl(rootEl, cls = "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") {
  if (!rootEl || typeof getWatercolorEmojiRegex !== "function" || typeof renderStickerIconHtml !== "function") return;
  const re = getWatercolorEmojiRegex();
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null);
  const nodes = [];
  let n;
  while ((n = walker.nextNode())) {
    if (!n.nodeValue) continue;
    const tag = n.parentElement && n.parentElement.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "INPUT" || tag === "OPTION") continue;
    re.lastIndex = 0;
    if (re.test(n.nodeValue)) nodes.push(n);
  }
  nodes.forEach(tn => {
    const val = tn.nodeValue;
    const frag = document.createDocumentFragment();
    let last = 0;
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(val)) !== null) {
      if (m.index > last) frag.appendChild(document.createTextNode(val.slice(last, m.index)));
      const tmp = document.createElement("span");
      tmp.innerHTML = renderStickerIconHtml(m[0], cls);
      while (tmp.firstChild) frag.appendChild(tmp.firstChild);
      last = m.index + m[0].length;
    }
    if (last < val.length) frag.appendChild(document.createTextNode(val.slice(last)));
    if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
  });
}

function setOnlineStatusMsg(txt) {
  const el = document.getElementById("ol-status-msg");
  if (el) el.innerHTML = _olWcTxt(txt);
}

function genSeededMathProblem(rng, gradeNum) {
  const g = Number(gradeNum) || 3;
  const opPick = rng();
  let a, b, expr, ans;
  if (g <= 1) {
    if (opPick < 0.55) { a = 2 + Math.floor(rng() * 10); b = 1 + Math.floor(rng() * Math.max(1, Math.min(9, 20 - a))); expr = `${a} + ${b}`; ans = a + b; }
    else { a = 5 + Math.floor(rng() * 14); b = 1 + Math.floor(rng() * Math.max(1, a - 1)); expr = `${a} − ${b}`; ans = a - b; }
  } else if (g === 2) {
    if (opPick < 0.55) { a = 10 + Math.floor(rng() * 45); b = 5 + Math.floor(rng() * Math.max(1, Math.min(40, 99 - a))); expr = `${a} + ${b}`; ans = a + b; }
    else { a = 20 + Math.floor(rng() * 65); b = 5 + Math.floor(rng() * Math.max(1, a - 10)); expr = `${a} − ${b}`; ans = a - b; }
  } else if (g <= 4) {
    if (opPick < 0.35) { a = 15 + Math.floor(rng() * 80); b = 12 + Math.floor(rng() * 75); expr = `${a} + ${b}`; ans = a + b; }
    else if (opPick < 0.65) { a = 35 + Math.floor(rng() * 90); b = 10 + Math.floor(rng() * (a - 12)); expr = `${a} − ${b}`; ans = a - b; }
    else { a = 3 + Math.floor(rng() * 9); b = 4 + Math.floor(rng() * 12); expr = `${a} × ${b}`; ans = a * b; }
  } else {
    if (opPick < 0.35) { a = 12 + Math.floor(rng() * 25); b = 4 + Math.floor(rng() * 12); expr = `${a} × ${b}`; ans = a * b; }
    else if (opPick < 0.65) { b = 3 + Math.floor(rng() * 9); ans = 6 + Math.floor(rng() * 18); a = b * ans; expr = `${a} ÷ ${b}`; }
    else { a = 120 + Math.floor(rng() * 250); b = 45 + Math.floor(rng() * 180); expr = `${a} + ${b}`; ans = a + b; }
  }
  return { expr, ans };
}

function getOnlineClientId() {
  try {
    let cid = localStorage.getItem("sanrio_rpg_client_id");
    if (!cid) {
      cid = "c_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
      localStorage.setItem("sanrio_rpg_client_id", cid);
    }
    return cid;
  } catch (e) {
    return "c_mem_" + Math.random().toString(36).slice(2, 8);
  }
}

function startOnlineHeartbeat(code, role, uid = "") {
  if (!onlineRoom) return;
  if (onlineRoom.heartbeatId) { clearInterval(onlineRoom.heartbeatId); onlineRoom.heartbeatId = null; }
  const myUid = uid || onlineRoom.myUid || getOnlineClientId();
  const beat = () => {
    if (!onlineRoom || onlineRoom.code !== code || onlineRoom.finished) return;
    const now = Date.now();
    const hbPatch = { [`players/${myUid}/heartbeat`]: now };
    if (role === "host") hbPatch.hostHeartbeat = now;
    else if (onlineRoom.data && onlineRoom.data.guestUid === myUid) hbPatch.guestHeartbeat = now;
    fbReq("PATCH", `rooms/${code}`, hbPatch).catch(() => {});
  };
  beat();
  onlineRoom.heartbeatId = setInterval(beat, 5000);
}

function buildFreshRoundFields(roundId, playersArr = null, tugSoloBoost = true) {
  const seed = Math.floor(Math.random() * 900000) + 100000;
  const rng = mulberry32(seed);
  const bonusIdxs = seededShuffle([0,1,2,3,4,5,6,7,8], rng).slice(0, 2);
  const bonusTiles = {};
  bonusTiles[bonusIdxs[0]] = "shield";
  bonusTiles[bonusIdxs[1]] = "mystery";
  const pCount = (Array.isArray(playersArr) && playersArr.length >= 2) ? playersArr.length : 2;
  let firstTurn = Math.random() < 0.5 ? "host" : "guest";
  let firstIsHost = firstTurn === "host";
  if (Array.isArray(playersArr) && playersArr.length >= 2) {
    const picked = playersArr[Math.floor(Math.random() * playersArr.length)];
    firstTurn = picked.uid;
    firstIsHost = picked.role === "host";
  }
  const scaledBossHp = getRoomBossScaledMaxHp(pCount);
  const scaledBombGoal = pCount >= 4 ? 16 : (pCount === 3 ? 15 : 12);
  const tugProbe = pCount >= 3 ? getRoomTugInfo({
    tugSoloBoost: tugSoloBoost !== false,
    players: Object.fromEntries((playersArr || []).map(p => [p.uid, p]))
  }) : null;
  const scaledTugSteps = tugProbe ? tugProbe.maxSteps : 6;
  return {
    roundId,
    seed,
    turn: firstTurn,
    turnToken: 1,
    activeTile: -1,
    ropePos: 0,
    tugMaxSteps: scaledTugSteps,
    tugSoloBoost: tugSoloBoost !== false,
    bossHp: scaledBossHp,
    bossMaxHp: scaledBossHp,
    teamCombo: 0,
    shieldActive: false,
    shieldHostHit: false,
    shieldGuestHit: false,
    shieldDone: false,
    qIdx: 0,
    heroIdx: 0,
    board: [0,0,0,0,0,0,0,0,0],
    locks: [false,false,false,false,false,false,false,false,false],
    bonusTiles,
    stealsHost: pCount <= 2 ? (firstIsHost ? 2 : 3) : 2,
    stealsGuest: pCount <= 2 ? (firstIsHost ? 3 : 2) : 2,
    bombPasses: 0,
    bombGoal: scaledBombGoal,
    bombExtinguisherUsed: false,
    cheerBonus: 0,
    cheerUsedToken: 0,
    cheerUsedCount: 0,
    spellSprintStartTs: 0,
    packRoundId: 0,
    questionPack: null,
    restNotice: ""
  };
}

async function createOnlineRoom(mode, subject, sameQ, nick, pwd, scopeOverride = null) {
  setOnlineStatusMsg("⏳ 正在建立連線房間...");
  try {
    const prefs = getCoopPrefs();
    const sc = normalizePartyScope(scopeOverride || { grade: prefs.grade, subject, scopeMode: prefs.scopeMode, customStages: prefs.customStages });
    const code = String(1000 + Math.floor(Math.random() * 9000));
    const myUid = getOnlineClientId();
    const hostHero = state.coopOnlineHero || state.hero || "purin";
    const hostObj = makePartyPlayerObj(nick, hostHero, "host", 1, { team: "left" });
    const roomData = {
      code,
      isVip: false,
      pwd: pwd || "",
      mode,
      subject: sc.subject,
      sameQ: !!sameQ,
      grade: sc.grade,
      scopeMode: sc.scopeMode,
      customStages: sc.customStages,
      status: "waiting", // waiting | readying | countdown | playing | finished
      createdAt: Date.now(),
      hostUid: myUid,
      hostHeartbeat: Date.now(),
      guestUid: "",
      guestHeartbeat: 0,
      host: { name: hostObj.name, title: hostObj.title, hero: hostObj.hero, petId: hostObj.petId, score: 0, ready: false },
      guest: null,
      players: { [myUid]: hostObj },
      chat: [],
      sticker: null,
      lastMsg: "等待好友加入派對房（最多 4 人）...",
      ...buildFreshRoundFields(1, [hostObj], true)
    };
    await fbReq("PUT", `rooms/${code}`, roomData);
    _lastOnlineRoomCode = code;
    enterOnlineReadyRoom(code, "host", roomData);
  } catch (err) {
    setOnlineStatusMsg("❌ 建立房間失敗（" + String((err && err.message) || "請檢查網路或 Firebase 規則") + "）");
  }
}


async function enterVipOnlineRoom(nick) {
  if (!isOnlineVipAllowed()) {
    setOnlineStatusMsg("🔒 請先於雲端設定輸入家庭通行碼，即可開啟專屬 VIP 房喔！");
    return;
  }
  const vipCode = getOnlineVipRoomCode();
  const myUid = getOnlineClientId();
  const vipPrefs = loadPartyVipSavedPrefs();
  setOnlineStatusMsg("👑 正在連線專屬 VIP 房...");

  const makeFreshVip = async () => {
    const hostHero = state.coopOnlineHero || state.hero || "purin";
    const hostObj = makePartyPlayerObj(nick, hostHero, "host", 1, { team: "left" });
    const roomData = {
      code: vipCode,
      isVip: true,
      pwd: "",
      mode: vipPrefs.mode || "territory",
      subject: vipPrefs.subject || "全五科",
      sameQ: vipPrefs.sameQ !== false,
      grade: vipPrefs.grade || getPartyMajorGradeCode(),
      scopeMode: vipPrefs.scopeMode || "all",
      customStages: normalizePartyCustomStages(vipPrefs.customStages),
      status: "waiting",
      createdAt: Date.now(),
      hostUid: myUid,
      hostHeartbeat: Date.now(),
      guestUid: "",
      guestHeartbeat: 0,
      host: { name: hostObj.name, title: hostObj.title, hero: hostObj.hero, petId: hostObj.petId, score: 0, ready: false },
      guest: null,
      players: { [myUid]: hostObj },
      chat: [],
      sticker: null,
      lastMsg: "👑 專屬 VIP 派對房已開啟（最多 4 人），等家人點擊進入！",
      ...buildFreshRoundFields(1, [hostObj], true)
    };
    await fbReq("PUT", `rooms/${vipCode}`, roomData);
    _lastOnlineRoomCode = vipCode;
    enterOnlineReadyRoom(vipCode, "host", roomData);
  };

  try {
    const data = await fbReq("GET", `rooms/${vipCode}`);
    const now = Date.now();
    const curPlayers = getRoomPlayersArray(data);
    const anyAlive = !!(data && (
      (data.hostHeartbeat && (now - data.hostHeartbeat < PARTY_VIP_STALE_MS)) ||
      (data.guestHeartbeat && (now - data.guestHeartbeat < PARTY_VIP_STALE_MS)) ||
      curPlayers.some(p => p.heartbeat && (now - p.heartbeat < PARTY_VIP_STALE_MS))
    ));

    if (!data || !data.code || data.status === "closed" || !anyAlive) {
      await makeFreshVip();
      return;
    }

    const existingMe = curPlayers.find(p => p.uid === myUid);
    if (existingMe) {
      const myRole = existingMe.role === "host" ? "host" : "guest";
      const hbPatch = { [`players/${myUid}/heartbeat`]: now };
      if (myRole === "host") hbPatch.hostHeartbeat = now;
      else if (data.guestUid === myUid) hbPatch.guestHeartbeat = now;
      if (data.status === "finished") {
        const nextRound = (data.roundId || 1) + 1;
        const fresh = buildFreshRoundFields(nextRound, curPlayers, data.tugSoloBoost !== false);
        const resetPatch = {
          status: curPlayers.length >= 2 ? "readying" : "waiting",
          host: { ...(data.host || {}), score: 0, ready: false },
          ...(data.guest ? { guest: { ...data.guest, score: 0, ready: false } } : {}),
          ...resetAllPlayersForRoundPatch(curPlayers, fresh.turn, data.mode),
          ...hbPatch,
          lastMsg: "🔄 回到 VIP 準備室！",
          ...fresh
        };
        await fbReq("PATCH", `rooms/${vipCode}`, resetPatch).catch(() => {});
        _lastOnlineRoomCode = vipCode;
        enterOnlineReadyRoom(vipCode, myRole, applyFlatPatchLocal(data, resetPatch));
        return;
      }
      await fbReq("PATCH", `rooms/${vipCode}`, hbPatch).catch(() => {});
      _lastOnlineRoomCode = vipCode;
      const merged = applyFlatPatchLocal(data, hbPatch);
      if (data.status === "playing") {
        closeModal(true);
        startOnlineMatch(vipCode, myRole, merged, true);
      } else {
        enterOnlineReadyRoom(vipCode, myRole, merged);
      }
      return;
    }

    if (data.status === "waiting" || data.status === "readying") {
      if (curPlayers.length >= PARTY_MAX_PLAYERS) {
        setOnlineStatusMsg("👑 專屬 VIP 房已滿員（最多 4 人）！");
        return;
      }
      const seatSlot = allocateFreePartySlot(curPlayers);
      if (!seatSlot) {
        setOnlineStatusMsg("👑 專屬 VIP 房已滿員（最多 4 人）！");
        return;
      }
      const nextCount = curPlayers.length + 1;
      const gHero = state.coopOnlineHero || state.hero || (seatSlot === 2 ? "pochacco" : (seatSlot === 3 ? (state.cinnamonUnlocked ? "cinnamon" : "purin") : "purin"));
      const gObj = makePartyPlayerObj(nick, gHero, "guest", seatSlot, { team: getDefaultTugTeam(seatSlot, nextCount) });
      const patch = {
        [`players/${myUid}`]: gObj,
        status: "readying",
        lastMsg: `👑 ${nick} 加入 VIP 房（目前 ${nextCount}/4 人）！`
      };
      // Keep default tug teams balanced when transitioning 3P -> 4P (slot 3 moves to left team for 2v2!)
      if (nextCount === 4) {
        curPlayers.forEach(p => {
          if (Number(p.slot) === 3) patch[`players/${p.uid}/team`] = "left";
          else if (Number(p.slot) === 1) patch[`players/${p.uid}/team`] = "left";
          else if (Number(p.slot) === 2) patch[`players/${p.uid}/team`] = "right";
        });
      }
      if (seatSlot === 2 || !data.guest) {
        patch.guestUid = myUid;
        patch.guestHeartbeat = now;
        patch.guest = { name: gObj.name, title: gObj.title, hero: gObj.hero, petId: gObj.petId, score: 0, ready: false };
      }
      await fbReq("PATCH", `rooms/${vipCode}`, patch);
      _lastOnlineRoomCode = vipCode;
      enterOnlineReadyRoom(vipCode, "guest", applyFlatPatchLocal(data, patch));
      return;
    }

    if (data.status === "finished" && (now - (data.hostHeartbeat || 0) > 30000)) {
      await makeFreshVip();
      return;
    }

    setOnlineStatusMsg("👑 專屬 VIP 房目前正在對戰中，請等本局結束再進喔！");
  } catch (err) {
    setOnlineStatusMsg("❌ 連線專屬 VIP 房失敗（" + String((err && err.message) || err || "請檢查網路") + "）");
  }
}

async function joinOnlineRoom(code, nick, pwd) {
  if (!code || code.length !== 4) { setOnlineStatusMsg("⚠️ 請輸入 4 位數字房號！"); return; }
  setOnlineStatusMsg("⏳ 正在連線查詢房間...");
  try {
    const data = await fbReq("GET", `rooms/${code}`);
    if (!data || !data.code) { setOnlineStatusMsg("❌ 找不到這個房號，請確認有沒有打錯喔！"); return; }
    if (Date.now() - (data.createdAt || 0) > 2 * 60 * 60 * 1000) { setOnlineStatusMsg("⚠️ 這個房間已過期，請房主重新建立新房！"); return; }
    const myUid = getOnlineClientId();
    if (data.pwd && data.pwd !== (pwd || "")) {
      setOnlineStatusMsg(!pwd ? "🔒 這間房有設密碼，請輸入 4 碼密碼！" : "🔒 房間密碼不正確，請再確認一次！");
      showOnlinePasswordPrompt(code, nick);
      return;
    }
    if (data.status === "closed") {
      setOnlineStatusMsg("🚪 這間房已由房主關閉囉，請重新建立新房或輸入其他房號！");
      return;
    }
    const curPlayers = getRoomPlayersArray(data);
    const existingMe = curPlayers.find(p => p.uid === myUid);
    if (existingMe && data.status !== "finished") {
      const myRole = existingMe.role === "host" ? "host" : "guest";
      const now = Date.now();
      const rPatch = { [`players/${myUid}/heartbeat`]: now };
      if (myRole === "host") rPatch.hostHeartbeat = now;
      else if (data.guestUid === myUid || existingMe.slot === 2) rPatch.guestHeartbeat = now;
      await fbReq("PATCH", `rooms/${code}`, rPatch).catch(() => {});
      _lastOnlineRoomCode = code;
      const merged = applyFlatPatchLocal(data, rPatch);
      if (merged.status === "playing") {
        closeModal(true);
        startOnlineMatch(code, myRole, merged, true);
      } else {
        enterOnlineReadyRoom(code, myRole, merged);
      }
      return;
    }
    if (data.status === "playing" || data.status === "countdown") {
      setOnlineStatusMsg("⚠️ 這間房已經開戰囉，請等下一局或另開新房！");
      return;
    }
    if (data.status === "finished") {
      setOnlineStatusMsg("⚠️ 這間房剛結束上一局，請等房主按再玩一局或另開新房！");
      return;
    }
    if (curPlayers.length >= PARTY_MAX_PLAYERS) {
      setOnlineStatusMsg("⚠️ 派對房已滿員（最多 4 人）！");
      return;
    }
    const seatSlot = allocateFreePartySlot(curPlayers);
    if (!seatSlot) {
      setOnlineStatusMsg("⚠️ 派對房已滿員（最多 4 人）！");
      return;
    }
    const now = Date.now();
    const nextCount = curPlayers.length + 1;
    const gHero = state.coopOnlineHero || state.hero || (seatSlot === 2 ? "pochacco" : (seatSlot === 3 ? (state.cinnamonUnlocked ? "cinnamon" : "purin") : "purin"));
    const gObj = makePartyPlayerObj(nick, gHero, "guest", seatSlot, { team: getDefaultTugTeam(seatSlot, nextCount) });
    const patch = {
      [`players/${myUid}`]: gObj,
      status: "readying",
      lastMsg: `🎉 ${nick} 加入派對房（目前 ${nextCount}/4 人）！`
    };
    if (nextCount === 4) {
      curPlayers.forEach(p => {
        if (Number(p.slot) === 3 || Number(p.slot) === 1) patch[`players/${p.uid}/team`] = "left";
        else if (Number(p.slot) === 2) patch[`players/${p.uid}/team`] = "right";
      });
    }
    if (seatSlot === 2 || !data.guest) {
      patch.guestUid = myUid;
      patch.guestHeartbeat = now;
      patch.guest = { name: gObj.name, title: gObj.title, hero: gObj.hero, petId: gObj.petId, score: 0, ready: false };
    }
    if (data.host && data.hostUid && (!data.players || !data.players[data.hostUid])) {
      patch[`players/${data.hostUid}`] = makePartyPlayerObj(data.host.name, data.host.hero, "host", 1, {
        title: data.host.title || "", score: data.host.score || 0, ready: !!data.host.ready, heartbeat: data.hostHeartbeat || now, team: "left"
      });
    }
    await fbReq("PATCH", `rooms/${code}`, patch);
    _lastOnlineRoomCode = code;
    enterOnlineReadyRoom(code, "guest", applyFlatPatchLocal(data, patch));
  } catch (err) {
    setOnlineStatusMsg("❌ 加入房間失敗，請檢查網路狀態。");
  }
}

function subscribeOnlineRoom(code, onData) {
  if (!onlineRoom) return;
  if (onlineRoom.es) { try { onlineRoom.es.close(); } catch (e) {} onlineRoom.es = null; }
  if (onlineRoom.pollId) { clearInterval(onlineRoom.pollId); onlineRoom.pollId = null; }

  const applySnap = (snap) => {
    if (!onlineRoom) return;
    onlineRoom.data = snap;
    onData(snap);
  };

  if (typeof EventSource !== "undefined") {
    try {
      const es = new EventSource(`${FIREBASE_RTDB_URL}/rooms/${code}.json`);
      es.addEventListener("put", (e) => {
        try {
          const p = JSON.parse(e.data);
          if (p.path === "/") applySnap(p.data);
          else fbReq("GET", `rooms/${code}`).then(applySnap).catch(() => {});
        } catch (err) {}
      });
      es.addEventListener("patch", () => {
        fbReq("GET", `rooms/${code}`).then(applySnap).catch(() => {});
      });
      onlineRoom.es = es;
    } catch (err) {}
  }

  onlineRoom.pollId = setInterval(() => {
    if (!onlineRoom) return;
    fbReq("GET", `rooms/${code}`).then(applySnap).catch(() => {});
  }, 1800);
}

// Room Chat Sender (rate-limited 1s, max 30 chars, keeps last 15 messages)
let _lastChatSendTs = 0;
async function sendRoomChatMsg(code, role, text) {
  const clean = String(text || "").trim().slice(0, 30);
  if (!clean || !onlineRoom || !onlineRoom.data) return;
  const now = Date.now();
  if (now - _lastChatSendTs < 900) return;
  _lastChatSendTs = now;
  const myUid = getMyRoomUid();
  const me = getMyRoomPlayer(onlineRoom.data, myUid) || onlineRoom.data[role] || { name: role === "host" ? "房主" : "好友", hero: "purin", slot: 1 };
  const prev = Array.isArray(onlineRoom.data.chat) ? onlineRoom.data.chat : [];
  const nextChat = [...prev, { id: now, role, fromUid: myUid, slot: me.slot || 1, hero: me.hero || "purin", from: me.name || "玩家", text: clean, ts: now }].slice(-15);
  onlineRoom.data.chat = nextChat;
  updateChatListDom(nextChat, role);
  await fbReq("PATCH", `rooms/${code}`, { chat: nextChat }).catch(() => {});
}

function updateChatListDom(chatArr, myRole) {
  const listEl = document.getElementById("ol-chat-list");
  if (!listEl) return;
  const arr = Array.isArray(chatArr) ? chatArr : [];
  const expanded = !!(onlineRoom && onlineRoom._chatExpanded);
  listEl.className = `${expanded ? "h-60" : "h-32"} overflow-y-auto space-y-2 p-2 rounded-xl bg-white/90 border border-indigo-100 transition-all`;
  if (!arr.length) {
    listEl.innerHTML = _olWc(`<div class="text-center text-xs sm:text-sm text-stone-400 py-3 font-bold">💬 還沒有對話，跟對方打聲招呼或討論要玩哪款遊戲吧！</div>`);
    return;
  }
  const lastMsg = arr[arr.length - 1];
  const myUidChat = getMyRoomUid();
  const isMsgFromMe = (msg) => msg && (msg.fromUid ? msg.fromUid === myUidChat : msg.role === myRole);
  if (onlineRoom && lastMsg && !isMsgFromMe(lastMsg) && lastMsg.ts && lastMsg.ts !== onlineRoom._lastOppChatTs) {
    const hadPrev = typeof onlineRoom._lastOppChatTs === "number";
    onlineRoom._lastOppChatTs = lastMsg.ts;
    if (hadPrev) {
      SFX.click();
      const nb = document.getElementById("ol-chat-new-badge");
      if (nb) {
        nb.classList.remove("hidden");
        clearTimeout(nb._t);
        nb._t = setTimeout(() => { if (nb) nb.classList.add("hidden"); }, 3500);
      }
    }
  }
  const heroIconOf = (msg) => {
    const hId = (msg && msg.hero) || (onlineRoom && onlineRoom.data && onlineRoom.data[msg.role] && onlineRoom.data[msg.role].hero);
    return resolvePartyAvatar(hId).icon || "🍮";
  };
  const fmtT = (ts) => {
    if (!ts) return "";
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
  };
  listEl.innerHTML = arr.map((m, idx) => {
    const isMe = isMsgFromMe(m);
    const tStr = fmtT(m.ts);
    const tagTxt = m.slot ? `P${m.slot} ` : "";
    return `<div class="flex flex-col ${isMe ? 'items-end' : 'items-start'} gap-0.5">
      ${!isMe ? `<div class="text-[11px] font-black text-indigo-700 px-1">${heroIconOf(m)} ${tagTxt}${escapeHtmlSafe(m.from)}${tStr ? ` <span class="text-stone-400 font-bold">${tStr}</span>` : ""}</div>` : ""}
      <div class="flex items-end gap-1 max-w-[88%]">
        <div class="px-3 py-1.5 rounded-2xl ${expanded ? "text-base" : "text-sm sm:text-base"} leading-snug font-bold break-words ${isMe ? 'bg-[#E2E7FF] text-[#28357A]' : 'bg-indigo-50/90 border border-indigo-200 text-stone-800'}">
          ${escapeHtmlSafe(m.text)}
        </div>
        ${!isMe ? `<button type="button" data-chat-speak="${idx}" title="唸出訊息" class="ol-chat-speak-btn shrink-0 w-7 h-7 rounded-full bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-800 text-xs flex items-center justify-center">🔊</button>` : ""}
      </div>
    </div>`;
  }).join("");
  listEl.querySelectorAll(".ol-chat-speak-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const item = arr[Number(btn.dataset.chatSpeak)];
      if (item && item.text) speakText(item.text);
    });
  });
  listEl.scrollTop = listEl.scrollHeight;
}

function buildMiniChatBoxHtml() {
  const quickMsgs = ["🐾 哈囉！", "❓ 好了嗎？", "✅ 我好了", "⏰ 等一下", "🎮 換遊戲", "🔥 再來一局", "✨ 好厲害", "👋 先去忙"];
  const expanded = !!(onlineRoom && onlineRoom._chatExpanded);
  return `
    <div class="p-2.5 rounded-2xl bg-indigo-50/80 border-2 border-indigo-200 space-y-2 text-left">
      <div class="flex items-center justify-between gap-2 text-xs font-black text-indigo-900">
        <div class="flex items-center gap-1.5">
          <span>💬 房間即時聊天室</span>
          <span id="ol-chat-new-badge" class="hidden px-2 py-0.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-[10px] animate-bounce border border-[#EA9AA8]">✨ 新訊息!</span>
        </div>
        <button id="btn-ol-chat-expand" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-white border border-indigo-300 text-indigo-800 text-[11px] font-black whitespace-nowrap">
          ${expanded ? "⤡ 收合" : "⤢ 展開大字"}
        </button>
      </div>
      <div id="ol-chat-list" class="${expanded ? "h-60" : "h-32"} overflow-y-auto space-y-2 p-2 rounded-xl bg-white/90 border border-indigo-100"></div>
      <div class="grid grid-cols-4 gap-1.5">
        ${quickMsgs.map(q => `<button type="button" data-qchat="${q}" class="ol-qchat-btn sanrio-btn px-1.5 py-1.5 rounded-xl bg-white border border-indigo-200 hover:bg-indigo-100 text-[11px] font-black text-indigo-900 whitespace-nowrap truncate text-center">${q}</button>`).join("")}
      </div>
      <div class="flex gap-1.5 items-center">
        <input id="ol-chat-input" type="text" maxlength="30" placeholder="輸入訊息（最多30字）..." class="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white border-2 border-indigo-300 text-base font-bold text-stone-800 outline-none" />
        <button id="btn-ol-chat-send" type="button" class="sanrio-btn shrink-0 px-3.5 py-2 rounded-xl bg-[#E6E3FA] hover:bg-[#D8D3F7] border border-[#ABA3DF] text-[#3B3078] text-sm font-black">送出</button>
      </div>
    </div>`;
}

function bindMiniChatBox(code, role, initialChat) {
  updateChatListDom(initialChat, role);
  let lastSendTs = 0;
  const sendTextSafe = (txt) => {
    const now = Date.now();
    if (!txt || now - lastSendTs < 400) return;
    lastSendTs = now;
    SFX.click();
    sendRoomChatMsg(code, role, txt);
  };
  const sendNow = () => {
    const inp = document.getElementById("ol-chat-input");
    if (!inp || !inp.value.trim()) return;
    const txt = inp.value.trim();
    inp.value = "";
    sendTextSafe(txt);
  };
  const sBtn = document.getElementById("btn-ol-chat-send");
  if (sBtn) sBtn.addEventListener("click", sendNow);
  const inp = document.getElementById("ol-chat-input");
  if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) sendNow(); });
  document.querySelectorAll(".ol-qchat-btn").forEach(b => b.addEventListener("click", () => {
    sendTextSafe(b.dataset.qchat);
  }));
  const expBtn = document.getElementById("btn-ol-chat-expand");
  if (expBtn) expBtn.addEventListener("click", () => {
    SFX.click();
    if (onlineRoom) {
      onlineRoom._chatExpanded = !onlineRoom._chatExpanded;
      expBtn.textContent = onlineRoom._chatExpanded ? "⤡ 收合" : "⤢ 展開大字";
      updateChatListDom((onlineRoom.data && onlineRoom.data.chat) || initialChat, role);
    }
  });
}

// --- READY ROOM (Auto-Arbitration + Local 3-2-1 + Live Game Switcher + Room Chat) ---
function enterOnlineReadyRoom(code, role, data) {
  cleanupCoopAndOnline();
  const myUid = getOnlineClientId();
  if (role === "host" && data) {
    ensurePartyScopeBanksLoaded(data.grade || CLOUD_GRADE, data.subject || "全五科").catch(() => {});
  } else if (data && !data.sameQ) {
    ensurePartyScopeBanksLoaded(CLOUD_GRADE, data.subject || "全五科").catch(() => {});
  }
  onlineRoom = {
    code, role, myUid, data,
    es: null, pollId: null, timerId: null, cdTimerId: null, freezeTimer: null,
    started: false, finished: false, wrongList: [],
    _lastReadySig: "", _lastChatLen: (Array.isArray(data.chat) ? data.chat.length : 0),
    _bothReadySeenAt: 0
  };
  startOnlineHeartbeat(code, role, myUid);

  const getReadySig = (d) => {
    const pArr = getRoomPlayersArray(d);
    const now = Date.now();
    return JSON.stringify([
      d.status, d.roundId, d.mode, d.grade, d.subject, d.scopeMode, d.customStages, d.sameQ,
      d.tugSoloBoost !== false,
      pArr.map(p => [p.uid, p.slot, p.team || "", p.name, p.title || "", p.hero, !!p.ready, isPartyPlayerAlive(p, now)])
    ]);
  };

  const renderReadyUI = (d, force = false) => {
    if (!onlineRoom || onlineRoom.started) return;
    const sig = getReadySig(d);
    const chatArr = Array.isArray(d.chat) ? d.chat : [];
    if (!force && sig === onlineRoom._lastReadySig) {
      syncOnlineRestNoticeBannerDom(d);
      if (chatArr.length !== onlineRoom._lastChatLen) {
        if (chatArr.length > onlineRoom._lastChatLen) SFX.click();
        onlineRoom._lastChatLen = chatArr.length;
        updateChatListDom(chatArr, role);
      }
      return;
    }
    onlineRoom._lastReadySig = sig;
    onlineRoom._lastChatLen = chatArr.length;

    const pArr = getRoomPlayersArray(d);
    const pCount = pArr.length;
    const readyCnt = pArr.filter(p => !!p.ready).length;
    const allReady = pCount >= 2 && readyCnt === pCount;
    const hasMinPlayers = pCount >= 2;
    const me = getMyRoomPlayer(d, myUid);
    const myReady = !!(me && me.ready);
    const isCountdown = d.status === "countdown";
    const inviteUrl = `${location.origin}${location.pathname}?room=${code}`;
    const isTugMulti = d.mode === "tug" && pCount >= 3;
    const tugInfo = isTugMulti ? getRoomTugInfo(d) : null;

    const renderSeat = (slotNum) => {
      const playerObj = pArr.find(p => Number(p.slot) === slotNum) || null;
      const col = getPlayerColorBySlot(slotNum);
      if (!playerObj) {
        return `
          <div class="p-2 rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50/70 text-center flex flex-col items-center justify-center min-h-[108px] gap-1">
            <div class="text-xl opacity-55">${slotNum === 2 ? "⏳" : "➕"}</div>
            <div class="text-[11px] font-black text-stone-400">${col.tag}｜${slotNum === 2 ? "等待加入..." : "空位（最多 4 人）"}</div>
          </div>`;
      }
      const imgSrc = resolvePartyAvatar(playerObj.hero).img;
      const isMe = playerObj.uid === myUid;
      const alive = isMe || isPartyPlayerAlive(playerObj);
      const myT = tugInfo ? tugInfo.getTeamOf(playerObj.uid) : "";
      const teamPillHtml = tugInfo
        ? (role === "host" && !isCountdown
            ? `<button type="button" data-swap-team-uid="${escapeHtmlSafe(playerObj.uid)}" title="點此切換左隊／右隊" class="sanrio-btn px-2 py-0.5 rounded-full border text-[10px] font-black ${myT === "left" ? "bg-[#FFF0C8] border-[#E5B05A] text-[#7A4A0A]" : "bg-[#D7EFFA] border-[#7DBBE0] text-[#1A5478]"}">${myT === "left" ? "左隊 ⇄" : "右隊 ⇄"}</button>`
            : `<span class="px-2 py-0.5 rounded-full border text-[10px] font-black ${myT === "left" ? "bg-[#FFF0C8] border-[#E5B05A] text-[#7A4A0A]" : "bg-[#D7EFFA] border-[#7DBBE0] text-[#1A5478]"}">${myT === "left" ? "左隊" : "右隊"}</span>`)
        : "";
      return `
        <div class="relative p-2 rounded-2xl border-2 ${playerObj.ready ? "border-emerald-400 bg-emerald-50/85" : `${col.border} ${col.bg}`} text-center space-y-1 min-h-[108px] flex flex-col items-center justify-center">
          <span class="absolute top-1 left-1.5 px-1.5 py-0 rounded-full bg-white/90 border border-stone-200 text-[9.5px] font-black ${col.text}">${col.tag}${playerObj.role === "host" ? " 房主" : ""}</span>
          <span class="absolute top-1 right-1.5 text-[10px]">${alive ? "🟢" : "🟡"}</span>
          <img src="${imgSrc}" class="w-10 h-10 mx-auto object-contain sprite-cutout mt-2.5" alt="hero" />
          <div class="text-xs font-black text-stone-800 truncate max-w-full">${escapeHtmlSafe(playerObj.name)}${isMe ? " (你)" : ""}</div>
          ${playerObj.title ? `<div class="max-w-full truncate px-1.5 py-0.5 rounded-full bg-white/90 border border-amber-200 text-[9.5px] font-black text-amber-800">👑 ${escapeHtmlSafe(playerObj.title)}</div>` : ""}
          <div class="flex items-center justify-center gap-1 flex-wrap">
            ${teamPillHtml}
            <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-black ${playerObj.ready ? "bg-emerald-100 text-emerald-900 border border-emerald-300" : "bg-white/90 text-amber-800 border border-amber-200"}">
              ${playerObj.ready ? "✅ 就緒" : "⏳ 準備中"}
            </span>
          </div>
        </div>`;
    };

    const tugTeamBarHtml = tugInfo ? `
      <div class="p-2 rounded-2xl bg-[#FFFDF9] border-2 border-pink-200 space-y-1.5 text-left">
        <div class="flex items-center justify-between gap-2 text-[11px] font-black">
          <span class="text-pink-900">${tugInfo.is2v2 ? "🪢 2v2 雙人組隊拔河" : "🪢 1v2 親子組隊拔河"}（繩長 ${tugInfo.maxSteps} 格）</span>
          ${role === "host" && !isCountdown ? `<span class="text-[10px] font-bold text-stone-500">點卡片可換隊</span>` : ""}
        </div>
        <div class="grid grid-cols-2 gap-1.5 text-[10.5px]">
          <div class="px-2 py-1 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 font-black truncate">
            ${tugInfo.teamLabelLeft}：${tugInfo.leftPlayers.map(p => escapeHtmlSafe(p.name)).join("、")}
          </div>
          <div class="px-2 py-1 rounded-xl bg-sky-50 border border-sky-300 text-sky-950 font-black truncate">
            ${tugInfo.teamLabelRight}：${tugInfo.rightPlayers.map(p => escapeHtmlSafe(p.name)).join("、")}
          </div>
        </div>
        ${tugInfo.is1v2 ? (role === "host" && !isCountdown ? `
          <div class="grid grid-cols-2 gap-1.5 pt-0.5">
            <button type="button" data-tug-boost="1" class="ol-tug-boost-btn sanrio-btn py-1.5 px-2 rounded-xl border-2 text-[11px] font-black ${tugInfo.soloBoost ? "bg-[#FAD9E6] border-[#DF8EAA] text-[#6E1F3F]" : "bg-white border-stone-200 text-stone-600"}">⚡ 單人隊力氣 ×2（10格）</button>
            <button type="button" data-tug-boost="0" class="ol-tug-boost-btn sanrio-btn py-1.5 px-2 rounded-xl border-2 text-[11px] font-black ${!tugInfo.soloBoost ? "bg-[#D9F3E6] border-[#8CCFB0] text-[#1A593F]" : "bg-white border-stone-200 text-stone-600"}">🤝 單人隊力氣 ×1（8格）</button>
          </div>` : `<div class="text-[10.5px] font-bold text-stone-600 text-center">${tugInfo.soloBoost ? "⚡ 公平模式：單人隊每次拉扯力氣 ×2（10格）" : "🤝 親子讓分模式：單人隊力氣 ×1（8格）"}</div>`) : ""}
      </div>` : "";

    const prevSwEl = document.getElementById("ol-host-switcher");
    if (prevSwEl) onlineRoom._switcherOpen = !!prevSwEl.open;
    const curRoomScope = normalizePartyScope({ grade: d.grade, subject: d.subject, scopeMode: d.scopeMode, customStages: d.customStages });
    const hostSwitchHtml = (role === "host" && !isCountdown) ? `
      <details id="ol-host-switcher" ${onlineRoom._switcherOpen ? "open" : ""} class="text-left rounded-2xl border-2 border-[#EEDAB8] bg-[#FFFDF9] p-2">
        <summary class="cursor-pointer list-none text-xs font-black text-[#5C3A1E] flex items-center justify-between gap-2">
          <span>🎛️ 房主調整玩法與出題範圍</span>
          <span class="shrink-0 whitespace-nowrap px-2 py-0.5 rounded-full bg-[#FFF0C8] border border-[#E5B05A] text-[#7A4A0A] text-[10.5px]">✏️ 換範圍</span>
        </summary>
        <div class="mt-2 space-y-2">
          <div class="grid grid-cols-2 gap-1.5">
            ${ONLINE_MODE_LIST.map(m => `<button type="button" data-sw-mode="${m.id}" class="ol-sw-mode px-2 py-1.5 rounded-xl border text-[11px] font-black text-left ${d.mode === m.id ? "bg-[#E6E3FA] text-[#3B3078] border-[#ABA3DF]" : "bg-stone-50 text-stone-700 border-stone-200"}">${m.icon} ${m.name}</button>`).join("")}
          </div>
          <div id="ol-ready-scope-mount">
            ${buildPartyScopeBoxHtml("rm", curRoomScope, true, { showSameQ: true, sameQ: d.sameQ !== false })}
          </div>
        </div>
      </details>` : "";

    const _rmScope = normalizePartyScope({ grade: d.grade, subject: d.subject, scopeMode: d.scopeMode, customStages: d.customStages });
    const _rmIsVip = isVipRoomCode(code);
    const _rmTitle = isCountdown
      ? "🚀 大家準備完畢！倒數開戰"
      : `${_rmIsVip ? "👑 專屬 VIP 派對室" : `🌐 派對準備室｜房號 ${code}`}（${pCount}/4 人）`;

    const inviteBoxHtml = _rmIsVip
      ? (!hasMinPlayers ? `
          <div class="p-3 rounded-2xl bg-gradient-to-r from-[#FFF8E6] via-[#FFF4F8] to-[#FFF8E6] border-2 border-[#E5B05A] space-y-1">
            <div class="text-base font-black text-[#6E3B09]">👑 專屬 VIP 派對房已就緒！（最多 4 人）</div>
            <div class="text-xs font-bold text-[#7A4A0A]">免報房號！家人直接點「專屬 VIP 房」就能依序入座，由房主按「開始」才鎖房！</div>
          </div>` : (pCount < 4 ? `<div class="px-2.5 py-1.5 rounded-xl bg-[#FFF8E6] border border-[#E5B05A] text-[11px] font-bold text-[#7A4A0A]">👑 最多可容納 4 人（還可再進 ${4 - pCount} 位家人），房主按「開始」才會鎖房喔！</div>` : ""))
      : (!hasMinPlayers ? `
          <div class="p-3 rounded-2xl bg-indigo-50 border-2 border-indigo-300 space-y-1">
            <div class="text-[11px] font-bold text-indigo-700">告訴朋友這 4 碼房號（支援 2～4 人同樂）</div>
            <div class="text-4xl font-black tracking-[0.25em] text-indigo-900">${code}</div>
            ${d.pwd ? `<div class="text-xs font-black text-rose-600">🔒 房間密碼：${escapeHtmlSafe(d.pwd)}</div>` : `<div class="text-[11px] text-stone-500">無密碼（輸入房號即可進房）</div>`}
            <button id="btn-ol-copy-link" class="sanrio-btn mt-1 w-full py-2 rounded-xl bg-[#D9F3E6] hover:bg-[#C6EBDA] border-2 border-[#8CCFB0] text-[#1A593F] font-black text-xs shadow-2xs">📋 複製 LINE 邀請連結</button>
            <div id="ol-copy-fb" class="text-[11px] font-black text-emerald-700 min-h-[14px]"></div>
          </div>` : (pCount < 4 ? `
          <div class="px-2.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-between gap-2 text-xs">
            <span class="font-black text-indigo-900">房號 ${code}${d.pwd ? `｜🔒${escapeHtmlSafe(d.pwd)}` : ""}（還可再進 ${4 - pCount} 人）</span>
            <button id="btn-ol-copy-link" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-indigo-300 text-indigo-800 text-[10.5px] font-black whitespace-nowrap shrink-0">📋 複製邀請</button>
          </div>
          <div id="ol-copy-fb" class="text-[10.5px] font-black text-emerald-700 empty:hidden"></div>` : ""));

    const actionButtonsHtml = isCountdown ? `
      <div class="p-3.5 rounded-2xl bg-gradient-to-r from-pink-50 to-amber-50 border-2 border-pink-300 space-y-1">
        <div class="text-xs font-black text-pink-700">🎉 ${pCount} 位玩家已鎖房！本機同步倒數...</div>
        <div id="ol-cd-num" class="text-6xl font-black text-pink-600">3</div>
      </div>
      <div class="text-xs font-bold text-stone-500 py-1">⏳ 倒數即將開戰，請勿關閉視窗喔！</div>` : `
      <div class="space-y-2">
        ${(role === "host" && allReady) ? `
          <button id="btn-ol-host-start" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#FAD9E6] via-[#FFF0C8] to-[#D9F3E6] border-2 border-[#E5B05A] text-[#5C3A1E] font-black text-base shadow-sm animate-pulse">
            🚀 鎖房開始對戰！（${pCount} 人已就緒）
          </button>` : ""}
        <button id="btn-ol-ready-toggle" ${!hasMinPlayers ? "disabled" : ""} class="sanrio-btn w-full py-2.5 rounded-2xl font-black text-sm shadow-2xs border-2 ${!hasMinPlayers ? "bg-stone-100 border-stone-200 text-stone-500" : (myReady ? "bg-[#FFF0C8] hover:bg-[#FDE4A6] border-[#E5B869] text-[#7A4A0A]" : "bg-[#D9F3E6] hover:bg-[#C6EBDA] border-[#8CCFB0] text-[#1A593F]")}">
          ${!hasMinPlayers ? "⏳ 等待至少 1 位朋友進房..." : (myReady ? (allReady && role !== "host" ? `✅ ${pCount} 人都好了！等房主按開始...（點此取消）` : `✅ 已準備好（${readyCnt}/${pCount} 人）・點此取消`) : "✋ 我準備好了！")}
        </button>
        <div class="grid grid-cols-3 gap-1.5">
          <button id="btn-ol-swap-hero" class="sanrio-btn py-1.5 rounded-xl bg-white border-2 border-pink-200 text-pink-700 text-[11px] font-black">🔄 換角色</button>
          <button id="btn-ol-resync" class="sanrio-btn py-1.5 rounded-xl bg-white border-2 border-sky-200 text-sky-700 text-[11px] font-black">📶 重整同步</button>
          <button id="btn-ol-leave" class="sanrio-btn py-1.5 rounded-xl bg-stone-100 border-2 border-stone-200 text-stone-600 text-[11px] font-black">🚪 離房</button>
        </div>
      </div>`;

    showModal(_rmTitle, _olWc(`
      <div class="text-center space-y-2.5 py-0.5">
        <div class="flex items-center justify-center flex-wrap gap-1.5">
          <span class="px-2.5 py-0.5 rounded-full bg-[#EAE0FA] border border-[#B99BE2] text-[#4C2A78] text-xs font-black">${escapeHtmlSafe(ONLINE_MODE_MAP[d.mode] || d.mode)}</span>
          <span class="px-2.5 py-0.5 rounded-full bg-[#FFF0C8] border border-[#E5B05A] text-[#7A4A0A] text-xs font-black">${escapeHtmlSafe(d.sameQ !== false ? getPartyGradeMetaSafe(_rmScope.grade).full : "各自年級")}</span>
          <span class="px-2.5 py-0.5 rounded-full bg-[#D7EFFA] border border-[#7DBBE0] text-[#1A5478] text-xs font-black">${escapeHtmlSafe(formatPartySubjectShort(_rmScope.subject))}</span>
          <span class="px-2.5 py-0.5 rounded-full bg-[#FAD9E6] border border-[#DF8EAA] text-[#6E1F3F] text-xs font-black">${escapeHtmlSafe(formatPartyScopeText(_rmScope.scopeMode, _rmScope.customStages, true))}</span>
        </div>
        <div class="p-2 rounded-xl bg-amber-50/90 border border-amber-200 text-[11px] font-bold text-amber-900 text-left leading-snug">${escapeHtmlSafe(ONLINE_MODE_TIPS[d.mode] || "")}</div>
        <div id="ol-rest-notice-banner" class="${formatLiveRestNotice(d) ? "" : "hidden"} p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-black text-emerald-800">${escapeHtmlSafe(formatLiveRestNotice(d))}</div>

        ${!isCountdown ? inviteBoxHtml : ""}

        <div class="grid grid-cols-2 gap-2">
          ${[1, 2, 3, 4].map(renderSeat).join("")}
        </div>

        ${tugTeamBarHtml}
        ${hostSwitchHtml}
        ${actionButtonsHtml}
        ${hasMinPlayers && !isCountdown ? buildMiniChatBoxHtml() : ""}
      </div>
    `), false, { lockClose: true, gameMode: true });

    if (hasMinPlayers && !isCountdown) bindMiniChatBox(code, role, chatArr);

    // Host tug team swap & 1v2 boost toggle handlers
    document.querySelectorAll("[data-swap-team-uid]").forEach(btn => {
      btn.addEventListener("click", async () => {
        if (role !== "host" || !onlineRoom || !onlineRoom.data) return;
        const targetUid = btn.getAttribute("data-swap-team-uid");
        const curD = onlineRoom.data;
        const ti = getRoomTugInfo(curD);
        const curT = ti.getTeamOf(targetUid);
        const nextT = curT === "left" ? "right" : "left";
        const curTeamSize = curT === "left" ? ti.leftPlayers.length : ti.rightPlayers.length;
        if (curTeamSize <= 1) {
          SFX.hit();
          return; // Guard: keep at least 1 player per team!
        }
        SFX.click();
        const patch = { [`players/${targetUid}/team`]: nextT };
        onlineRoom.data = applyFlatPatchLocal(curD, patch);
        await fbReq("PATCH", `rooms/${code}`, patch).catch(() => {});
        renderReadyUI(onlineRoom.data, true);
      });
    });

    document.querySelectorAll(".ol-tug-boost-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        if (role !== "host" || !onlineRoom || !onlineRoom.data) return;
        SFX.click();
        const boost = btn.getAttribute("data-tug-boost") === "1";
        const patch = { tugSoloBoost: boost, lastMsg: boost ? "⚡ 已切換為單人隊力氣 ×2（10格公平模式）" : "🤝 已切換為單人隊力氣 ×1（8格親子讓分模式）" };
        onlineRoom.data = applyFlatPatchLocal(onlineRoom.data, patch);
        await fbReq("PATCH", `rooms/${code}`, patch).catch(() => {});
        renderReadyUI(onlineRoom.data, true);
      });
    });

    const copyBtn = document.getElementById("btn-ol-copy-link");
    if (copyBtn) copyBtn.addEventListener("click", () => {
      SFX.click();
      const shareTxt = `🎮 來跟我連線玩三麗鷗派對房（${ONLINE_MODE_MAP[d.mode] || ""}｜2～4人）！\n🔑 房號：${code}${d.pwd ? "｜密碼：" + d.pwd : ""}\n👉 點此直接進房：${inviteUrl}`;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(shareTxt).catch(() => {});
      const fb = document.getElementById("ol-copy-fb");
      if (fb) fb.textContent = "✅ 已複製邀請訊息！貼到 LINE 給朋友吧～";
    });

    const hostStartBtn = document.getElementById("btn-ol-host-start");
    if (hostStartBtn && role === "host") hostStartBtn.addEventListener("click", async () => {
      SFX.win();
      hostStartBtn.disabled = true;
      const curD = onlineRoom.data || d;
      const curP = getRoomPlayersArray(curD);
      const safeMode = curD.mode || "territory";
      const curBoost = curD.tugSoloBoost !== false;
      const freshRound = buildFreshRoundFields(curD.roundId || 1, curP, curBoost);
      const startCdPatch = {
        mode: safeMode,
        status: "countdown",
        bossMaxHp: freshRound.bossMaxHp,
        bossHp: freshRound.bossHp,
        bombGoal: freshRound.bombGoal,
        tugMaxSteps: freshRound.tugMaxSteps,
        tugSoloBoost: curBoost,
        ropePos: 0,
        turn: freshRound.turn,
        stealsHost: freshRound.stealsHost,
        stealsGuest: freshRound.stealsGuest,
        ...resetAllPlayersForRoundPatch(curP, freshRound.turn, safeMode)
      };
      curP.forEach(p => { startCdPatch[`players/${p.uid}/ready`] = true; });
      onlineRoom.data = applyFlatPatchLocal(curD, startCdPatch);
      await fbReq("PATCH", `rooms/${code}`, startCdPatch).catch(() => {});
      beginLocalRelativeOnlineCountdown(onlineRoom.data);
    });

    const rdyBtn = document.getElementById("btn-ol-ready-toggle");
    if (rdyBtn && hasMinPlayers) rdyBtn.addEventListener("click", async () => {
      SFX.click();
      const curD = onlineRoom.data || d;
      const curMe = getMyRoomPlayer(curD, myUid) || { role, slot: role === "host" ? 1 : 2 };
      const nextReady = !curMe.ready;
      const patch = { [`players/${myUid}/ready`]: nextReady };
      if (role === "host" && curD.host) patch.host = { ...curD.host, ready: nextReady };
      else if (curD.guestUid === myUid && curD.guest) patch.guest = { ...curD.guest, ready: nextReady };
      onlineRoom.data = applyFlatPatchLocal(curD, patch);
      await fbReq("PATCH", `rooms/${code}`, patch).catch(() => {});
      renderReadyUI(onlineRoom.data, true);
    });

    const swapBtn = document.getElementById("btn-ol-swap-hero");
    if (swapBtn) swapBtn.addEventListener("click", () => {
      SFX.click();
      const curMe = getMyRoomPlayer(onlineRoom.data, myUid) || { name: state.coopOnlineNick || "玩家", hero: "purin" };
      showPartyAvatarPicker(curMe.hero || "purin", "選擇出戰角色或小屋寵物", async (picked) => {
        const nextName = isDefaultPartyAvatarName(curMe.name) ? picked.name : curMe.name;
        state.coopOnlineHero = picked.id;
        if (isDefaultPartyAvatarName(state.coopOnlineNick)) state.coopOnlineNick = picked.name;
        saveState();
        const patch = {
          [`players/${myUid}/hero`]: picked.id,
          [`players/${myUid}/name`]: nextName
        };
        if (role === "host" && onlineRoom.data.host) patch.host = { ...onlineRoom.data.host, hero: picked.id, name: nextName };
        else if (onlineRoom.data.guestUid === myUid && onlineRoom.data.guest) patch.guest = { ...onlineRoom.data.guest, hero: picked.id, name: nextName };
        onlineRoom.data = applyFlatPatchLocal(onlineRoom.data, patch);
        await fbReq("PATCH", `rooms/${code}`, patch).catch(() => {});
        renderReadyUI(onlineRoom.data, true);
      });
    });

    const resyncBtn = document.getElementById("btn-ol-resync");
    if (resyncBtn) resyncBtn.addEventListener("click", () => {
      SFX.click();
      fbReq("GET", `rooms/${code}`).then(snap => { if (snap && onlineRoom) { onlineRoom.data = snap; renderReadyUI(snap, true); } }).catch(() => {});
    });

    const applyHostSwitch = async (changes) => {
      if (!onlineRoom || !onlineRoom.data) return;
      SFX.click();
      const curD = onlineRoom.data;
      const curP = getRoomPlayersArray(curD);
      const patch = {
        ...changes,
        packRoundId: 0,
        questionPack: null,
        lastMsg: `📢 房主已更新設定！請大家重新按準備`
      };
      curP.forEach(p => { patch[`players/${p.uid}/ready`] = false; });
      if (curD.host) patch.host = { ...curD.host, ready: false };
      if (curD.guest) patch.guest = { ...curD.guest, ready: false };
      onlineRoom.data = applyFlatPatchLocal(curD, patch);
      if (isVipRoomCode(code)) {
        savePartyVipSavedPrefs({
          grade: onlineRoom.data.grade,
          subject: onlineRoom.data.subject,
          scopeMode: onlineRoom.data.scopeMode,
          customStages: onlineRoom.data.customStages,
          mode: onlineRoom.data.mode,
          sameQ: onlineRoom.data.sameQ !== false
        });
      }
      await fbReq("PATCH", `rooms/${code}`, patch).catch(() => {});
      renderReadyUI(onlineRoom.data, true);
    };
    document.querySelectorAll(".ol-sw-mode").forEach(b => b.addEventListener("click", () => {
      if (b.disabled) return;
      applyHostSwitch({ mode: b.dataset.swMode });
    }));
    const swDetails = document.getElementById("ol-host-switcher");
    if (swDetails) swDetails.addEventListener("toggle", () => { if (onlineRoom) onlineRoom._switcherOpen = !!swDetails.open; });
    const readyScopeMount = document.getElementById("ol-ready-scope-mount");
    if (readyScopeMount) {
      bindPartyScopeBox(readyScopeMount, "rm", () => ({
        grade: onlineRoom.data.grade,
        subject: onlineRoom.data.subject,
        scopeMode: onlineRoom.data.scopeMode,
        customStages: onlineRoom.data.customStages
      }), (nextSc) => {
        applyHostSwitch({
          grade: nextSc.grade,
          subject: nextSc.subject,
          scopeMode: nextSc.scopeMode,
          customStages: nextSc.customStages
        });
      }, {
        persistOpenState: false,
        onToggleSameQ: () => {
          const nextSame = !(onlineRoom.data.sameQ !== false);
          applyHostSwitch({ sameQ: nextSame });
          return nextSame;
        }
      });
    }
    syncOnlineRestNoticeBannerDom(d);
    startOnlineRestCountdownTick();

    const leaveBtn = document.getElementById("btn-ol-leave");
    if (leaveBtn) leaveBtn.addEventListener("click", () => {
      SFX.click();
      leaveOnlineRoomCleanly(code, role, myUid, onlineRoom.data, false);
      cleanupCoopAndOnline();
      closeModal(true);
      openCoopLauncher("online");
    });
  };

  const ensureHostQuestionPackUploaded = async (snapObj) => {
    if (role !== "host" || !snapObj || snapObj.sameQ === false) return snapObj;
    if (snapObj.questionPack && snapObj.packRoundId === snapObj.roundId) return snapObj;
    try {
      const pack = await buildOnlineQuestionPack(snapObj);
      const pPatch = { packRoundId: snapObj.roundId || 1, questionPack: pack };
      if (onlineRoom && onlineRoom.data) onlineRoom.data = { ...onlineRoom.data, ...pPatch };
      await fbReq("PATCH", `rooms/${code}`, pPatch).catch(() => {});
      return { ...snapObj, ...pPatch };
    } catch (e) {
      return snapObj;
    }
  };

  const beginLocalRelativeOnlineCountdown = (snap) => {
    if (!onlineRoom || onlineRoom.cdTimerId || onlineRoom.started) return;
    renderReadyUI({ ...snap, status: "countdown" }, true);
    if (role === "host" && snap.sameQ !== false) {
      ensureHostQuestionPackUploaded(snap).catch(() => {});
    }
    const steps = ["3", "2", "1", "GO!"];
    let stepIdx = 0;
    SFX.click();
    onlineRoom.cdTimerId = setInterval(() => {
      if (!onlineRoom || onlineRoom.started) return;
      stepIdx += 1;
      if (stepIdx < steps.length) {
        const lbl = steps[stepIdx];
        const numEl = document.getElementById("ol-cd-num");
        if (numEl) numEl.textContent = lbl;
        if (lbl === "GO!") SFX.win(); else SFX.click();
      } else {
        clearInterval(onlineRoom.cdTimerId);
        onlineRoom.cdTimerId = null;
        onlineRoom.started = true;
        const curSnap = onlineRoom.data || snap;
        const firstP = getCurrentTurnPlayer(curSnap);
        const isTurnMode = curSnap.mode === "territory" || curSnap.mode === "bomb";
        const startPatch = {
          status: "playing",
          lastMsg: isTurnMode ? `🎲 隨機先手：由 ${firstP ? firstP.name : "房主"} 先攻！` : "⚡ 派對開戰！大家加油！"
        };
        if (role === "host") fbReq("PATCH", `rooms/${code}`, startPatch).catch(() => {});
        closeModal(true);
        startOnlineMatch(code, role, { ...curSnap, ...startPatch });
      }
    }, 800);
  };

  renderReadyUI(data, true);
  subscribeOnlineRoom(code, (snap) => {
    if (!onlineRoom || onlineRoom.started) return;
    if (!snap || snap.status === "closed") {
      showOnlineRoomClosedModal("房主已離開房間，這場先結束囉！");
      return;
    }
    if (snap.status === "playing") {
      if (onlineRoom.cdTimerId) { clearInterval(onlineRoom.cdTimerId); onlineRoom.cdTimerId = null; }
      onlineRoom.started = true;
      closeModal(true);
      startOnlineMatch(code, role, snap);
      return;
    }
    if (snap.status === "countdown") {
      beginLocalRelativeOnlineCountdown(snap);
      return;
    }
    renderReadyUI(snap, false);
  });
}

function showOnlineStickerToast(stickerObj) {
  if (!stickerObj || !stickerObj.text) return;
  const old = document.getElementById("ol-sticker-toast");
  if (old) old.remove();
  const div = document.createElement("div");
  div.id = "ol-sticker-toast";
  div.className = "fixed top-14 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-gradient-to-r from-[#FAD9E6] to-[#FFE7C7] text-[#7A2346] text-sm font-black shadow-lg border-2 border-[#E8A9C0] animate-bounce";
  div.style.zIndex = "70";
  div.innerHTML = _olWcTxt(`💬 ${stickerObj.from}：${stickerObj.text}`);
  document.body.appendChild(div);
  setTimeout(() => { if (div && div.parentNode) div.remove(); }, 2500);
}

function buildQuickStickersHtml() {
  const list = ["🌟 好厲害", "🔥 要追上啦", "⚡ 好緊張", "🍮 加油加油"];
  return `
    <div class="flex flex-wrap items-center justify-center gap-1.5 pt-1">
      ${list.map(s => `<button type="button" data-ol-st="${s}" class="ol-sticker-btn sanrio-btn px-3 py-1.5 rounded-full bg-pink-50 hover:bg-pink-100 border border-pink-300 text-xs sm:text-sm font-black text-pink-800">${s}</button>`).join("")}
    </div>`;
}

function bindQuickStickers(code, role) {
  document.querySelectorAll(".ol-sticker-btn").forEach(b => b.addEventListener("click", () => {
    if (!onlineRoom || !onlineRoom.data) return;
    SFX.click();
    const me = getMyRoomPlayer(onlineRoom.data, getMyRoomUid()) || onlineRoom.data[role] || { name: "玩家" };
    const st = { from: me.name || "玩家", text: b.dataset.olSt, ts: Date.now() };
    onlineRoom._lastStickerTs = st.ts;
    showOnlineStickerToast(st);
    fbReq("PATCH", `rooms/${code}`, { sticker: st }).catch(() => {});
  }));
}

function buildLiveScoreTugHtml(myName, myScore, oppName, oppScore, timeLeft) {
  const total = Math.max(1, myScore + oppScore);
  const myPct = Math.max(12, Math.min(88, Math.round((myScore / total) * 100)));
  const diff = myScore - oppScore;
  const urgent = timeLeft <= 10;
  const statusPill = diff > 0 ? `👑 領先 +${diff}` : (diff < 0 ? `🔥 落後 ${diff}` : "🤝 平手");
  return `
    <div class="p-2.5 rounded-2xl border-2 ${urgent ? 'bg-rose-50 border-rose-400 animate-pulse' : 'bg-indigo-50/70 border-indigo-200'} space-y-1.5">
      <div class="flex items-center justify-between text-xs font-black">
        <span class="text-amber-800">我 ${myScore} 分</span>
        <span id="ol-big-timer" class="px-3.5 py-0.5 rounded-full ${urgent ? 'bg-[#FDE2E6] text-[#8E2D3D] text-lg' : 'bg-[#E2E7FF] text-[#28357A] text-base'} shadow">⏱️ ${timeLeft} 秒</span>
        <span class="text-sky-800">${escapeHtmlSafe(oppName)} ${oppScore} 分</span>
      </div>
      <div class="relative h-3.5 rounded-full bg-sky-200 overflow-hidden border border-indigo-200">
        <div class="h-full bg-gradient-to-r from-amber-400 to-pink-400 transition-all duration-300" style="width:${myPct}%"></div>
        <div class="absolute inset-0 flex items-center justify-center text-[9px] font-black text-stone-800">${statusPill}</div>
      </div>
    </div>`;
}

function _finishMySpellRun() {
  if (!onlineRoom || onlineRoom.finished || onlineRoom.mySpellDone) return;
  onlineRoom.mySpellDone = true;
  const curD = onlineRoom.data || {};
  const myUid = onlineRoom.myUid || getOnlineClientId();
  const myRole = onlineRoom.role;
  const meP = getMyRoomPlayer(curD, myUid) || curD[myRole] || { name: "你" };
  const myName = meP.name || "你";
  const aliveOthers = getRoomPlayersArray(curD).filter(p => p.uid !== myUid && isPartyPlayerAlive(p));
  const allDoneNow = aliveOthers.every(p => !!p.done);
  const donePatch = {
    [`players/${myUid}/score`]: onlineRoom.localScore,
    [`players/${myUid}/correct`]: onlineRoom.localCorrect || 0,
    [`players/${myUid}/done`]: true
  };
  if (myRole === "host" && curD.host) donePatch.host = { ...curD.host, score: onlineRoom.localScore };
  else if (curD.guestUid === myUid && curD.guest) donePatch.guest = { ...curD.guest, score: onlineRoom.localScore };
  if (allDoneNow) {
    donePatch.status = "finished";
    fbReq("PATCH", `rooms/${onlineRoom.code}`, donePatch).catch(() => {});
    onlineRoom.data = applyFlatPatchLocal(curD, donePatch);
    finishOnlineMatch("spell_done");
  } else {
    onlineRoom.spellSprintLeft = 10;
    donePatch.spellSprintStartTs = Date.now();
    donePatch.lastMsg = `⚡ ${myName} 已寫完 8 題！大家進入 10 秒最後衝刺！`;
    fbReq("PATCH", `rooms/${onlineRoom.code}`, donePatch).catch(() => {});
    onlineRoom.data = applyFlatPatchLocal(curD, donePatch);
    renderOnlineArena();
  }
}

let _activeOnlineMatchKey = "";
let _startingOnlineMatchKey = "";
async function startOnlineMatch(code, role, data, isReconnect = false) {
  const roundKey = `${code}_${data.roundId || 1}`;
  if (!isReconnect && ((onlineRoom && onlineRoom.started && onlineRoom._matchKey === roundKey && !onlineRoom.finished) || _startingOnlineMatchKey === roundKey)) {
    return; // Prevent duplicate startOnlineMatch race condition!
  }
  _startingOnlineMatchKey = roundKey;
  // v6.50.47: 房主統一抽題寫入房間；房客優先等房間題包（免切年級、免載入他年級題庫）
  if (data && data.sameQ !== false && data.mode !== "math_pk") {
    if (role === "host" && !(data.questionPack && data.packRoundId === data.roundId)) {
      try {
        const builtPack = await buildOnlineQuestionPack(data);
        data = { ...data, packRoundId: data.roundId || 1, questionPack: builtPack };
        await fbReq("PATCH", `rooms/${code}`, { packRoundId: data.packRoundId, questionPack: builtPack }).catch(() => {});
      } catch (e) {}
    } else if (role === "guest" && !(data.questionPack && data.packRoundId === data.roundId)) {
      for (let _wi = 0; _wi < 8; _wi++) {
        await new Promise(r => setTimeout(r, 450));
        try {
          const fresh = await fbReq("GET", `rooms/${code}`);
          if (fresh && fresh.questionPack && fresh.packRoundId === (data.roundId || 1)) {
            data = fresh;
            break;
          }
        } catch (e) {}
      }
    }
  }
  const _hasRoomPack = !!(data && data.sameQ !== false && data.questionPack && data.packRoundId === (data.roundId || 1));
  if (!_hasRoomPack) {
    const _fallbackG = (data && data.sameQ !== false) ? (data.grade || CLOUD_GRADE) : CLOUD_GRADE;
    await ensurePartyScopeBanksLoaded(_fallbackG, data && data.mode === "spell_pk" ? "英文" : (data && data.subject)).catch(() => {});
  }
  if (_startingOnlineMatchKey === roundKey) _startingOnlineMatchKey = "";
  _activeOnlineMatchKey = roundKey;
  syncCoopFontBtnLabel();
  if (onlineRoom) {
    if (onlineRoom.es) { try { onlineRoom.es.close(); } catch (e) {} }
    if (onlineRoom.pollId) clearInterval(onlineRoom.pollId);
    if (onlineRoom.timerId) clearInterval(onlineRoom.timerId);
    if (onlineRoom.cdTimerId) clearInterval(onlineRoom.cdTimerId);
    if (onlineRoom.freezeTimer) { clearInterval(onlineRoom.freezeTimer); clearTimeout(onlineRoom.freezeTimer); }
    if (onlineRoom.heartbeatId) clearInterval(onlineRoom.heartbeatId);
    if (onlineRoom.restTickId) clearInterval(onlineRoom.restTickId);
  }

  const myUid = getOnlineClientId();
  const meRec = getMyRoomPlayer(data, myUid);
  const _mySeedOff = (meRec && Number(meRec.slot) ? (Number(meRec.slot) - 1) * 7777 : (role === "guest" ? 7777 : 0));
  const useSeed = data.sameQ !== false ? data.seed : (data.seed + _mySeedOff);
  const rng = mulberry32(useSeed);
  const _roomGrade = getPartyGradeMetaSafe(data.sameQ !== false ? (data.grade || CLOUD_GRADE) : CLOUD_GRADE).code;
  const _roomScope = data.scopeMode || "all";
  const _roomCustom = normalizePartyCustomStages(data.customStages);
  const _pack = _hasRoomPack ? data.questionPack : null;

  const _packPoolRng = mulberry32(useSeed + 7);
  let pool = (_pack && Array.isArray(_pack.pool) && _pack.pool.length)
    ? _pack.pool.map(cq => hydrateCompactPartyQuestion(cq, _packPoolRng)).filter(Boolean)
    : buildCoopPool(data.subject, { grade: _roomGrade, scopeMode: _roomScope, customStages: _roomCustom, rng, noDoubleNeg: data.mode === "tf_pk" });
  if (!pool.length) {
    pool = buildCoopPool(data.subject, { grade: _roomGrade, scopeMode: _roomScope, customStages: _roomCustom, rng, noDoubleNeg: data.mode === "tf_pk" });
  }
  const _packHeroRng = mulberry32(useSeed + 13);
  const heroPool = (_pack && Array.isArray(_pack.heroPool) && _pack.heroPool.length)
    ? _pack.heroPool.map(cq => hydrateCompactPartyQuestion(cq, _packHeroRng)).filter(Boolean)
    : buildCoopPool(data.subject, { grade: _roomGrade, scopeMode: _roomScope, customStages: _roomCustom, tier: "hero", rng: mulberry32(useSeed + 99) });
  const mathRng = mulberry32(useSeed + 333);
  const mathGradeNum = getPartyGradeMetaSafe(_roomGrade).num;
  const mathPool = Array.from({ length: 80 }, () => genSeededMathProblem(mathRng, mathGradeNum));

  // Build 3-board match race pool (15 pairs) & 8-word English PK pool
  const matchBoards = (_pack && Array.isArray(_pack.boards) && _pack.boards.length === 3)
    ? _pack.boards.map((bd, bIdx) => {
        const pairs = (bd.p || []).map((row, idx) => ({ id: idx, left: resolvePartyTextForViewer(row[0]), right: resolvePartyTextForViewer(row[1]), subject: row[2] || "" }));
        const roIds = Array.isArray(bd.ro) && bd.ro.length === pairs.length ? bd.ro : pairs.map(x => x.id);
        const rightOrder = roIds.map(id => pairs.find(p => p.id === id)).filter(Boolean);
        return { pairs, rightOrder: rightOrder.length === pairs.length ? rightOrder : seededShuffle([...pairs], mulberry32(useSeed + bIdx)) };
      })
    : [0, 1, 2].map(bIdx => buildPartyMatchPairsForScope(_roomGrade, data.subject === "數學" ? "全五科" : data.subject, _roomScope, _roomCustom, mulberry32(useSeed + 500 + bIdx * 17)));

  const spellMap = { G1: SPELL_BANK_G1, G2: SPELL_BANK_G2, G3: SPELL_BANK_G3, G4: SPELL_BANK_G4, G5: SPELL_BANK_G5, G6: SPELL_BANK_G6 };
  const spellBank = spellMap[_roomGrade] || SPELL_BANK_G4;
  const spellPool = (_pack && Array.isArray(_pack.words) && _pack.words.length)
    ? _pack.words.map(w => ({ w: w.w, zh: w.zh, icon: w.icon || "🔤", _packedDist: Array.isArray(w.dist) ? w.dist : null }))
    : seededShuffle(spellBank, mulberry32(useSeed + 888)).slice(0, 8);

  const restoredScore = isReconnect ? Number((meRec && meRec.score) || (data[role] && data[role].score) || 0) : 0;
  const restoredCorrect = isReconnect ? Number((meRec && meRec.correct) || 0) : 0;
  const restoredDmg = isReconnect ? Number((meRec && meRec.dmgDealt) || 0) : 0;
  const restoredPull = isReconnect ? Number((meRec && meRec.pullTotal) || 0) : 0;
  onlineRoom = {
    _matchKey: roundKey,
    started: true,
    code, role, myUid, data, pool, heroPool, mathPool, matchBoards, spellPool, spellBank,
    localCorrect: restoredCorrect, localDmgDealt: restoredDmg, localPullTotal: restoredPull,
    matchBoardIdx: 0, matchMatched: [], matchSelL: null, matchSelR: null, matchMistakes: 0, matchHintId: null,
    spellIdx: 0, spellChosen: [], spellTiles: [], spellHinted: false, spellQStartTs: Date.now(), spellQTimeLeft: 25, spellWrongWords: [], spellSprintLeft: null,
    _lastSpokenSpellKey: "",
    localIdx: 0, localCombo: 0, localScore: restoredScore, localWrong: 0,
    terrStealStep: 0, _lastTerrTurn: data.turn || "", heartbeatId: null,
    mathInput: "",
    localTimeLeft: (data.mode === "tf_pk" || data.mode === "math_pk") ? 60 : (data.mode === "territory" ? 60 : (data.mode === "bomb" ? getBombTurnFuseInfo(0, pool[0]).total : 12)),
    bombExtinguisherUsed: false,
    localTurnToken: data.turnToken || 1,
    localFuseToken: data.bombPasses || 0,
    localCheerApplied: 0,
    frozen: false, freezeTimer: null,
    activeTile: null, activeTileIsSteal: false, activeQ: null,
    locked: false, finished: false, wrongList: [],
    _lastStickerTs: (data.sticker && data.sticker.ts) || 0,
    es: null, pollId: null, timerId: null, cdTimerId: null
  };

  const hdr = document.getElementById("main-header");
  if (hdr) hdr.classList.add("hidden"); const _tb = document.getElementById("top-brand-bar"); if (_tb) _tb.classList.add("hidden"); const _st = document.getElementById("btn-scroll-top"); if (_st) _st.classList.add("hidden");
  document.getElementById("view-map").classList.add("hidden");
  document.getElementById("view-battle").classList.add("hidden");
  document.getElementById("view-coop").classList.remove("hidden");
  document.getElementById("coop-classic-card").classList.remove("hidden");
  document.getElementById("coop-standard-body").classList.add("hidden");
  document.getElementById("coop-dynamic-arena").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "instant" });

  const _hAv = resolvePartyAvatar(data.host && data.host.hero);
  const _gAv = resolvePartyAvatar(data.guest && data.guest.hero);
  configureCoopStageBanner({
    compact: true,
    showDragon: false,
    hideTimer: (data.mode !== "spell_pk"),
    p1Img: _hAv.img,
    p2Img: _gAv.img
  });
  syncCoopFontBtnLabel();
  document.getElementById("coop-mode-badge").innerHTML = _olWcTxt(`${isVipRoomCode(code) ? "👑 專屬 VIP" : `🌐 ${code}`}｜${getPartyGradeMetaSafe(_roomGrade).short}・${formatPartyScopeText(_roomScope, _roomCustom)}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5");
  document.getElementById("coop-title").innerHTML = _olWcTxt(`${ONLINE_MODE_MAP[data.mode] || "連線對戰"}`, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5");

  // LOCAL RELATIVE TIMERS (Zero phone clock skew!)
  if (data.mode === "tf_pk" || data.mode === "math_pk") {
    onlineRoom.timerId = setInterval(() => {
      if (!onlineRoom || onlineRoom.finished) return;
      onlineRoom.localTimeLeft -= 1;
      if (onlineRoom.localTimeLeft <= 5 && onlineRoom.localTimeLeft > 0) SFX.click();
      const tb = document.getElementById("coop-timer-box");
      if (tb) tb.textContent = `⏱️ ${onlineRoom.localTimeLeft}s`;
      const big = document.getElementById("ol-big-timer");
      if (big) {
        big.innerHTML = _olWcTxt(`⏱️ ${onlineRoom.localTimeLeft} 秒`, "w-4 h-4 inline-block object-contain align-[-2px]");
        if (onlineRoom.localTimeLeft <= 10) big.className = "px-3.5 py-0.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-lg shadow animate-pulse border border-[#EA9AA8]";
      }
      if (data.mode === "tf_pk") {
        const dblPill = document.getElementById("ol-tf-double-pill");
        const tfCard = document.getElementById("ol-tf-card");
        const remDbl = onlineRoom.tfDoubleUntil ? Math.ceil((onlineRoom.tfDoubleUntil - Date.now()) / 1000) : 0;
        if (dblPill) {
          if (remDbl > 0) {
            dblPill.innerHTML = _olWcTxt(`🌟 星光雙倍 ×2｜剩 ${remDbl} 秒`, "w-3.5 h-3.5 inline-block object-contain align-[-2px]");
          } else {
            dblPill.innerHTML = _olWcTxt(`🔥 連對 ${onlineRoom.localCombo}（滿 5 連對開啟 5 秒雙倍！）`, "w-3.5 h-3.5 inline-block object-contain align-[-2px]");
            if (tfCard) { tfCard.classList.remove("tf-double-ring"); tfCard.classList.add("border-rose-200"); }
          }
        }
      }
      if (onlineRoom.localTimeLeft <= 0) {
        fbReq("PATCH", `rooms/${code}`, { status: "finished" }).catch(() => {});
        finishOnlineMatch("timeup");
      }
    }, 1000);
  } else if (data.mode === "territory") {
    // 60s Per-Turn Local Countdown (resets on turnToken change including Extra Turn!)
    onlineRoom.timerId = setInterval(() => {
      if (!onlineRoom || onlineRoom.finished) return;
      onlineRoom.localTimeLeft = Math.max(0, onlineRoom.localTimeLeft - 1);
      const tb = document.getElementById("coop-timer-box");
      if (tb) tb.textContent = `⏱️ 回合 ${onlineRoom.localTimeLeft}s`;
      const tEl = document.getElementById("ol-terr-timer");
      if (tEl) tEl.textContent = `⏱️ ${onlineRoom.localTimeLeft}s`;
      const _isMyTerrNow = isMyOnlineTurn(onlineRoom.data, onlineRoom.myUid, role);
      if (onlineRoom.localTimeLeft <= 5 && onlineRoom.localTimeLeft > 0 && _isMyTerrNow) SFX.click();
      if (onlineRoom.localTimeLeft <= 0 && _isMyTerrNow) {
        onlineRoom.activeTile = null; onlineRoom.activeQ = null;
        const nextP = getNextTurnPlayer(onlineRoom.data, onlineRoom.myUid);
        const meNow = getMyRoomPlayer(onlineRoom.data, onlineRoom.myUid) || { name: "玩家" };
        const nextTok = (onlineRoom.data.turnToken || 1) + 1;
        onlineRoom.localTurnToken = nextTok;
        onlineRoom.localTimeLeft = 60;
        const patch = { turn: nextP ? nextP.uid : (role === "host" ? "guest" : "host"), turnToken: nextTok, activeTile: -1, lastMsg: `⏰ ${meNow.name} 思考逾時，換 ${nextP ? nextP.name : "下一位"}！` };
        onlineRoom.data = applyFlatPatchLocal(onlineRoom.data, patch);
        fbReq("PATCH", `rooms/${code}`, patch).catch(() => {});
        renderOnlineArena();
      }
    }, 1000);
  } else if (data.mode === "bomb") {
    // Local-Arrival Bomb Fuse (starts counting ONLY when bomb arrives!)
    onlineRoom.timerId = setInterval(() => {
      if (!onlineRoom || onlineRoom.finished) return;
      onlineRoom.localTimeLeft = Math.max(0, onlineRoom.localTimeLeft - 1);
      if (onlineRoom.localTimeLeft <= 4 && onlineRoom.localTimeLeft > 0) SFX.click();
      const tb = document.getElementById("coop-timer-box");
      if (tb) tb.textContent = `💣 ${onlineRoom.localTimeLeft} 秒`;
      const fEl = document.getElementById("ol-bomb-fuse");
      if (fEl) fEl.textContent = `💣 ${onlineRoom.localTimeLeft} 秒`;
      const _olCheerBtn = document.getElementById("btn-ol-cheer");
      if (_olCheerBtn && onlineRoom.data && !isMyOnlineTurn(onlineRoom.data, onlineRoom.myUid, role)) {
        const _d = onlineRoom.data;
        const _tok = (_d.bombPasses || 0) + 1;
        const _cnt = (_d.cheerUsedToken === _tok) ? (_d.cheerUsedCount || 1) : 0;
        if (_cnt === 1 && onlineRoom.localTimeLeft <= 5 && _olCheerBtn.disabled) {
          _olCheerBtn.disabled = false;
          _olCheerBtn.className = "sanrio-btn w-full py-2 rounded-xl text-xs font-black bg-rose-100 border-2 border-rose-400 text-rose-900 shadow animate-pulse";
          _olCheerBtn.textContent = "🚨 危急救援！再幫隊友加油（高機率 +2～3 秒）！";
        }
      }
      if (onlineRoom.localTimeLeft <= 0 && isMyOnlineTurn(onlineRoom.data, onlineRoom.myUid, role)) {
        if (!onlineRoom.bombExtinguisherUsed && !(onlineRoom.data && onlineRoom.data.bombExtinguisherUsed)) {
          onlineRoom.bombExtinguisherUsed = true;
          onlineRoom.localTimeLeft = 8;
          SFX.win();
          fbReq("PATCH", `rooms/${code}`, { bombExtinguisherUsed: true, lastMsg: "🧯 緊急滅火救援成功！引信重燃 +8 秒！" }).catch(() => {});
          renderOnlineArena();
          return;
        }
        SFX.hit();
        fbReq("PATCH", `rooms/${code}`, { status: "finished", lastMsg: "💥 炸彈引爆了！" }).catch(() => {});
        finishOnlineMatch("bomb_boom");
      }
    }, 1000);
  } else if (data.mode === "spell_pk") {
    onlineRoom.timerId = setInterval(() => {
      if (!onlineRoom || onlineRoom.finished) return;
      if (!onlineRoom.mySpellDone) {
        onlineRoom.spellQTimeLeft = Math.max(0, onlineRoom.spellQTimeLeft - 1);
      }
      if (onlineRoom.spellSprintLeft !== null) {
        onlineRoom.spellSprintLeft = Math.max(0, onlineRoom.spellSprintLeft - 1);
        if (onlineRoom.spellSprintLeft <= 0) {
          fbReq("PATCH", `rooms/${code}`, { status: "finished" }).catch(() => {});
          finishOnlineMatch("sprint_done");
          return;
        }
      }
      const tb = document.getElementById("coop-timer-box");
      if (tb) tb.textContent = onlineRoom.spellSprintLeft !== null ? `⚡ 衝刺 ${onlineRoom.spellSprintLeft}s` : `⏱️ 本題 ${onlineRoom.spellQTimeLeft}s`;
      if (!onlineRoom.mySpellDone && onlineRoom.spellQTimeLeft <= 0 && !onlineRoom.locked) {
        const curW = onlineRoom.spellPool[onlineRoom.spellIdx];
        if (curW && !onlineRoom.spellWrongWords.some(x => x.w === curW.w)) onlineRoom.spellWrongWords.push(curW);
        onlineRoom.spellIdx += 1;
        onlineRoom.spellChosen = []; onlineRoom.spellTiles = []; onlineRoom.spellHinted = false;
        onlineRoom.spellQTimeLeft = 25; onlineRoom.spellQStartTs = Date.now();
        if (onlineRoom.spellIdx >= onlineRoom.spellPool.length) {
          _finishMySpellRun();
        } else {
          renderOnlineArena();
        }
      }
    }, 1000);
  } else {
    document.getElementById("coop-timer-box").textContent = isVipRoomCode(code) ? "👑 VIP" : `🌐 #${code}`;
  }

  subscribeOnlineRoom(code, (snap) => {
    if (!onlineRoom || onlineRoom.finished) return;
    if (!snap || snap.status === "closed") {
      onlineRoom.finished = true;
      showOnlineRoomClosedModal("房主已離開房間，這場先結束囉！");
      return;
    }
    if (role === "host" && snap.guestLeftInMatch) {
      onlineRoom.finished = true;
      showOnlineGuestLeftModal(code, snap.guestLeftName || (snap.guest && snap.guest.name) || "好友");
      return;
    }
    // Detect new sticker reaction
    if (snap.sticker && snap.sticker.ts && snap.sticker.ts > (onlineRoom._lastStickerTs || 0)) {
      onlineRoom._lastStickerTs = snap.sticker.ts;
      SFX.click();
      showOnlineStickerToast(snap.sticker);
    }
    // Reset 60s territory timer when turnToken advances (including Extra Turn!)
    if (snap.mode === "territory" && (snap.turnToken || 1) !== onlineRoom.localTurnToken) {
      onlineRoom.localTurnToken = snap.turnToken || 1;
      onlineRoom.localTimeLeft = 60;
    }
    // Reset bomb fuse when bomb passes, or add +1s when partner cheers!
    if (snap.mode === "bomb") {
      if ((snap.bombPasses || 0) !== onlineRoom.localFuseToken) {
        onlineRoom.localFuseToken = snap.bombPasses || 0;
        const _bq = onlineRoom.pool[(snap.qIdx || 0) % onlineRoom.pool.length];
        onlineRoom.localTimeLeft = getBombTurnFuseInfo(onlineRoom.localFuseToken, _bq).total;
        onlineRoom.localCheerApplied = snap.cheerBonus || 0;
      } else if ((snap.cheerBonus || 0) > onlineRoom.localCheerApplied) {
        onlineRoom.localTimeLeft += (snap.cheerBonus - onlineRoom.localCheerApplied);
        onlineRoom.localCheerApplied = snap.cheerBonus;
        SFX.win();
      }
    }
    onlineRoom.data = snap;
    updateOnlineScoreBanner(snap);
    if (snap.mode === "spell_pk" && snap.spellSprintStartTs && onlineRoom.spellSprintLeft === null) {
      onlineRoom.spellSprintLeft = 10;
    }
    if (snap.mode === "spell_pk" && snap.status !== "finished" && (() => { const ps = getRoomPlayersArray(snap); const alive = ps.filter(p => p.uid === onlineRoom.myUid || isPartyPlayerAlive(p)); return alive.length >= 1 && alive.every(p => !!p.done); })()) {
      fbReq("PATCH", `rooms/${code}`, { status: "finished" }).catch(() => {});
      finishOnlineMatch("spell_done");
      return;
    }
    if (snap.status === "finished") { finishOnlineMatch("remote_finish"); return; }
    if (snap.mode === "territory" || snap.mode === "tug" || snap.mode === "boss" || snap.mode === "bomb") {
      renderOnlineArena();
    }
  });

  startOnlineHeartbeat(code, role, myUid);
  try { history.pushState({ inOnlineMatch: true }, ""); } catch (e) {}
  updateOnlineScoreBanner(data);
  renderOnlineArena();
}

function updateOnlineScoreBanner(d) {
  const pArr = getRoomPlayersArray(d);
  const myUid = (onlineRoom && onlineRoom.myUid) || getOnlineClientId();
  const me = pArr.find(p => p.uid === myUid) || d.host || { name: "你", score: 0, hero: "purin" };
  const p1 = pArr[0] || d.host || { name: "房主", score: 0, hero: "purin" };
  const p2 = pArr[1] || d.guest || { name: "好朋友", score: 0, hero: "pochacco" };
  const p1N = document.getElementById("coop-p1-name");
  const p2N = document.getElementById("coop-p2-name");
  const p1S = document.getElementById("coop-p1-score");
  const p2S = document.getElementById("coop-p2-score");
  const img1 = document.getElementById("coop-p1-img");
  const img2 = document.getElementById("coop-p2-img");

  if (d.mode === "tug" && pArr.length >= 3) {
    const ti = getRoomTugInfo(d);
    const lHero = ti.leftPlayers[0] ? ti.leftPlayers[0].hero : "purin";
    const rHero = ti.rightPlayers[0] ? ti.rightPlayers[0].hero : "pochacco";
    if (img1) img1.src = resolvePartyAvatar(lHero).img;
    if (img2) img2.src = resolvePartyAvatar(rHero).img;
    if (p1N) p1N.innerHTML = _olWcTxt(`${ti.teamLabelLeft}（${ti.leftPlayers.length}人）`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0");
    if (p2N) p2N.innerHTML = _olWcTxt(`${ti.teamLabelRight}（${ti.rightPlayers.length}人）`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0");
    if (p1S) p1S.textContent = `拉 ${ti.leftPullSum} 格`;
    if (p2S) p2S.textContent = `拉 ${ti.rightPullSum} 格`;
  } else if (pArr.length >= 3) {
    const sorted = [...pArr].sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0));
    const myRank = Math.max(1, sorted.findIndex(p => p.uid === myUid) + 1);
    const leader = sorted[0] || p1;
    if (img1) img1.src = resolvePartyAvatar(me.hero).img;
    if (img2) img2.src = resolvePartyAvatar(leader.hero).img;
    if (p1N) p1N.innerHTML = _olWcTxt(`${me.name || "你"} (第${myRank}名)`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0");
    if (p2N) p2N.innerHTML = _olWcTxt(`👑 ${leader.name || "領先"} (${pArr.length}人)`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0");
    if (p1S) p1S.textContent = `${Number(me.score) || 0} 分`;
    if (p2S) p2S.textContent = `${Number(leader.score) || 0} 分`;
  } else {
    const nowTs = Date.now();
    const hDot = p1.uid === myUid ? "" : (isPartyPlayerAlive(p1, nowTs, 16000) ? " 🟢" : " 🟡斷線");
    const gDot = p2.uid === myUid ? "" : (isPartyPlayerAlive(p2, nowTs, 16000) ? " 🟢" : " 🟡斷線");
    if (img1) img1.src = resolvePartyAvatar(p1.hero).img;
    if (img2) img2.src = resolvePartyAvatar(p2.hero).img;
    if (p1N) p1N.innerHTML = _olWcTxt(`${p1.name || "房主"}${p1.uid === myUid ? " (你)" : hDot}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0");
    if (p2N) p2N.innerHTML = _olWcTxt(`${p2.name || "好朋友"}${p2.uid === myUid ? " (你)" : gDot}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0");
    if (p1S) p1S.textContent = `${Number(p1.score) || 0} 分`;
    if (p2S) p2S.textContent = `${Number(p2.score) || 0} 分`;
  }

  const _olCenterEl = document.getElementById("coop-center-label");
  if (d.mode === "boss") {
    const bMax = d.bossMaxHp || 2000;
    const _remBossHp = getRoomBossRemainingHp(d);
    const totalHits = getRoomBossTotalHits(d);
    if (_olCenterEl) _olCenterEl.innerHTML = _olWcTxt(d.shieldActive ? `🛡️ 水晶護盾啟動！聯手破盾` : `🐉 魔王 ${_remBossHp.toLocaleString()}/${bMax.toLocaleString()}（合擊 ${totalHits % 4}/4）`);
    document.getElementById("coop-boss-bar").style.width = `${Math.max(0, Math.round((_remBossHp / bMax) * 100))}%`;
  } else if (d.mode === "tug") {
    const ti = getRoomTugInfo(d);
    const pct = Math.max(6, Math.min(94, 50 + (ti.ropePos / Math.max(1, ti.maxSteps)) * 44));
    if (_olCenterEl) _olCenterEl.innerHTML = _olWcTxt(`🪢 拔河拉鋸 (${ti.ropePos}/${ti.maxSteps})`);
    document.getElementById("coop-boss-bar").style.width = `${pct}%`;
  } else if (d.mode === "bomb") {
    if (_olCenterEl) _olCenterEl.innerHTML = _olWcTxt(`💣 接力 ${d.bombPasses || 0}/${d.bombGoal || 12}`);
    document.getElementById("coop-boss-bar").style.width = `${Math.min(100, Math.round(((d.bombPasses || 0) / (d.bombGoal || 12)) * 100))}%`;
  } else {
    if (_olCenterEl) _olCenterEl.innerHTML = _olWcTxt(d.lastMsg || "連線派對中");
  }
}

function renderOnlineArena() {
  if (!onlineRoom || onlineRoom.finished) return;
  const d = onlineRoom.data;
  const dyn = document.getElementById("coop-dynamic-arena");
  if (!dyn) return;
  try {
  const fc = getCoopFontClasses();
  const myRole = onlineRoom.role;
  const myUid = onlineRoom.myUid || getOnlineClientId();
  const oppRole = myRole === "host" ? "guest" : "host";
  const roomPlayers = getRoomPlayersArray(d);
  const isMulti = roomPlayers.length >= 3;
  const mePlayer = getMyRoomPlayer(d, myUid) || { uid: myUid, role: myRole, slot: myRole === "host" ? 1 : 2, name: (d[myRole] && d[myRole].name) || "你", hero: state.coopOnlineHero || state.hero || "purin", score: onlineRoom.localScore || 0, stealsLeft: 2 };
  const oppPlayer = roomPlayers.find(p => p.uid !== myUid) || d[oppRole] || { name: "對手", hero: "pochacco", score: 0, slot: myRole === "host" ? 2 : 1 };
  const myName = mePlayer.name || "你";
  const oppName = oppPlayer.name || "對手";
  const oppScore = Number(oppPlayer.score) || 0;
  const curTurnPlayer = getCurrentTurnPlayer(d);
  const curTurnName = (curTurnPlayer && curTurnPlayer.name) || oppName;
  const isMyTurn = isMyOnlineTurn(d, myUid, myRole);
  const labels = ["A", "B", "C", "D"];
  const writeMyScorePatch = (extraFields = {}) => {
    const p = {
      [`players/${myUid}/score`]: onlineRoom.localScore,
      [`players/${myUid}/correct`]: onlineRoom.localCorrect || 0,
      ...extraFields
    };
    if (myRole === "host" && d.host) p.host = { ...d.host, score: onlineRoom.localScore };
    else if (d.guestUid === myUid && d.guest) p.guest = { ...d.guest, score: onlineRoom.localScore };
    return p;
  };

  // --- ONLINE MODE 1: 3x3 TERRITORY (2-4P・4色馬卡龍・比格數＋連線直勝) ---
  if (d.mode === "territory") {
    const board = Array.isArray(d.board) ? d.board : [0,0,0,0,0,0,0,0,0];
    const locks = Array.isArray(d.locks) ? d.locks : Array(9).fill(false);
    const bonusTiles = d.bonusTiles || {};
    const mySlot = Number(mePlayer.slot) || (myRole === "host" ? 1 : 2);
    const mySteals = mePlayer.stealsLeft != null
      ? Number(mePlayer.stealsLeft)
      : (myRole === "host" ? (d.stealsHost ?? 2) : (d.stealsGuest ?? 2));
    const urgent = onlineRoom.localTimeLeft <= 10;

    if (isMyTurn && onlineRoom._lastTerrTurn !== myUid) {
      onlineRoom._lastTerrTurn = myUid;
      SFX.win();
    } else if (!isMyTurn) {
      onlineRoom._lastTerrTurn = (curTurnPlayer && curTurnPlayer.uid) || oppRole;
    }
    let qBoxHtml = "";
    if (onlineRoom.activeTile !== null && onlineRoom.activeQ) {
      const q = onlineRoom.activeQ;
      const stepLbl = onlineRoom.activeTileIsSteal
        ? (onlineRoom.terrStealStep === 2 ? "⚔️ 搶地攻防（第 2/2 題：答對奪地並上鎖！答錯則打回空地）" : "⚔️ 搶地攻防（第 1/2 題：先答對破防，補 +15 秒！）")
        : "🏁 佔領空地（答對 1 題即佔領）";
      qBoxHtml = `
        <div class="p-3.5 rounded-2xl bg-white border-2 ${onlineRoom.activeTileIsSteal ? "border-rose-400" : "border-emerald-400"} space-y-2.5 shadow-sm">
          <div class="flex items-center justify-between gap-2 text-xs font-black">
            <span class="${onlineRoom.activeTileIsSteal ? "text-rose-600" : "text-emerald-700"}">${stepLbl}</span>
            ${renderPartySpeakerBtnHtml("btn-ol-terr-tts")}
          </div>
          <div class="${fc.q} font-black text-stone-800">${renderPartyQuestionHtml(q.q)}</div>
          <div class="grid grid-cols-2 gap-2">
            ${q.shuffledOpts.map((opt, i) => `<button data-ol-terr-ans="${i}" class="sanrio-btn px-2.5 ${fc.opt} rounded-xl bg-white border-2 border-indigo-200 hover:bg-indigo-50 text-left font-black">${labels[i]}. ${escapeHtmlSafe(opt)}</button>`).join("")}
          </div>
        </div>`;
    }

    const oppTileTip = (!isMyTurn && d.activeTile >= 0) ? `🎯 ${escapeHtmlSafe(curTurnName)} 正在攻打第 ${d.activeTile + 1} 格！` : `🔒 現在是「${escapeHtmlSafe(curTurnName)}」的回合，請稍候...`;
    const ruleBanner = isMulti
      ? "連線直勝！若 9 格全滿就比誰佔最多格（平手比答對數）｜搶敵地連對 2 題"
      : "佔空地答 1 題｜搶敵地連對 2 題（對1錯1變空地）｜❓幸運盲盒隨機驚喜";
    dyn.innerHTML = _olWc(`
      ${isMulti ? buildPartyTurnChipsHtml(d, myUid, "territory") : ""}
      <div class="p-2.5 rounded-2xl border-2 ${isMyTurn ? (urgent ? "bg-rose-100 border-rose-500 animate-pulse text-rose-900" : "bg-[#D6F3E6] border-[#79C7A6] text-[#16543E] shadow") : "bg-amber-100 border-amber-400 text-amber-950"} space-y-1">
        <div class="flex items-center justify-between gap-2 text-xs sm:text-sm font-black">
          <span class="min-w-0 leading-snug">${isMyTurn ? `✨ 輪到你出招！（搶地券×${mySteals}）` : oppTileTip}</span>
          <span id="ol-terr-timer" class="shrink-0 px-2.5 py-0.5 rounded-full tabular-nums whitespace-nowrap ${urgent ? "bg-[#FDE2E6] text-[#8E2D3D]" : "bg-white text-indigo-800"}">⏱️ ${onlineRoom.localTimeLeft}s</span>
        </div>
        <div class="text-[11px] font-bold ${isMyTurn ? "text-[#16543E]" : "text-amber-900"}">${isMyTurn ? ruleBanner : "等待目前玩家完成後就輪到下一位喔！"}</div>
      </div>
      <div class="relative max-w-xs mx-auto">
        <div class="grid grid-cols-3 gap-2.5 ${!isMyTurn ? "opacity-85" : ""}">
          ${board.map((owner, idx) => {
            const ownerSlot = Number(owner) || 0;
            const ownerP = ownerSlot > 0 ? roomPlayers.find(p => Number(p.slot) === ownerSlot) : null;
            const ownerCol = ownerSlot > 0 ? getPlayerColorBySlot(ownerSlot) : null;
            const locked = !!locks[idx];
            const bonus = bonusTiles[idx];
            const isMystery = bonus === "mystery" || bonus === "extra";
            const oppTargeting = !isMyTurn && d.activeTile === idx;
            const canEmpty = isMyTurn && ownerSlot === 0 && onlineRoom.activeTile === null;
            const canSteal = isMyTurn && ownerSlot !== 0 && ownerSlot !== mySlot && !locked && mySteals > 0 && onlineRoom.activeTile === null;
            const cls = ownerCol ? `${ownerCol.bg} ${ownerCol.border} ${ownerCol.text}` : (canEmpty ? "bg-white border-emerald-400 hover:bg-emerald-50 text-stone-700 shadow-xs" : "bg-white border-stone-300 text-stone-500");
            const olThreats = getTerritoryThreatSet(board);
            const isThreat = olThreats.has(idx) && !locked;
            const badgeHtml = oppTargeting
              ? `<span class="text-2xl">🎯</span>`
              : (ownerP
                ? `<img src="${resolvePartyAvatar(ownerP.hero).img}" decoding="sync" class="w-8 h-8 object-contain sprite-cutout" alt="${ownerCol.tag}" />`
                : `<span class="text-2xl">${bonus === "shield" ? "🛡️" : (isMystery ? "❓" : `${idx + 1}`)}</span>`);
            const sub = oppTargeting ? "攻打中" : (ownerSlot === 0 ? (bonus === "shield" ? "守護盾" : (isMystery ? "幸運盲盒" : "空地(1題)")) : (locked ? "🔒 鎖定" : (canSteal ? "⚔️ 搶(2題)" : (ownerP ? `${ownerCol.tag} ${escapeHtmlSafe(ownerP.name).slice(0, 4)}` : "已佔領"))));
            return `<button data-ol-tile="${idx}" ${(!canEmpty && !canSteal) ? "disabled" : ""} class="relative sanrio-btn h-20 rounded-2xl border-2 flex flex-col items-center justify-center ${cls} ${onlineRoom.activeTile === idx ? "ring-4 ring-pink-400" : ""} ${oppTargeting ? "ring-4 ring-rose-500 animate-pulse bg-rose-50" : ""} ${isThreat ? "terr-listen-glow" : ""}">${isThreat ? '<span class="absolute -top-2 right-1 px-1.5 py-0.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-[9px] font-black shadow border border-[#EA9AA8]">⚡快連線</span>' : ""}${badgeHtml}<span class="text-[10px] font-black truncate max-w-[78px]">${sub}</span></button>`;
          }).join("")}
        </div>
      </div>
      ${qBoxHtml}
      ${buildQuickStickersHtml()}`);

    const olTerrTts = document.getElementById("btn-ol-terr-tts");
    if (olTerrTts && onlineRoom.activeQ) olTerrTts.addEventListener("click", () => speakText(cleanMiniPrompt(resolvePartyTextForViewer(onlineRoom.activeQ.q))));
    bindQuickStickers(onlineRoom.code, myRole);
    dyn.querySelectorAll("button[data-ol-tile]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!onlineRoom || onlineRoom.activeTile !== null) return;
        SFX.click();
        const tidx = Number(btn.dataset.olTile);
        const isSteal = (d.board[tidx] || 0) !== 0;
        onlineRoom.activeTile = tidx; onlineRoom.activeTileIsSteal = isSteal;
        onlineRoom.terrStealStep = isSteal ? 1 : 0;
        onlineRoom.activeQ = isSteal ? onlineRoom.heroPool[(d.heroIdx || 0) % onlineRoom.heroPool.length] : onlineRoom.pool[(d.qIdx || 0) % onlineRoom.pool.length];
        fbReq("PATCH", `rooms/${onlineRoom.code}`, { activeTile: tidx }).catch(() => {});
        renderOnlineArena();
      });
    });

    dyn.querySelectorAll("button[data-ol-terr-ans]").forEach(btn => {
      btn.addEventListener("click", async () => {
        if (!onlineRoom || onlineRoom.activeTile === null || !onlineRoom.activeQ) return;
        const choice = Number(btn.dataset.olTerrAns);
        const q = onlineRoom.activeQ; const tidx = onlineRoom.activeTile; const isSteal = onlineRoom.activeTileIsSteal;

        if (isSteal && onlineRoom.terrStealStep === 1 && choice === q.correctIdx) {
          SFX.attack();
          onlineRoom.localCorrect = (onlineRoom.localCorrect || 0) + 1;
          onlineRoom.terrStealStep = 2;
          onlineRoom.localTimeLeft = Math.min(60, (onlineRoom.localTimeLeft || 30) + 15);
          onlineRoom.activeQ = onlineRoom.heroPool[((d.heroIdx || 0) + 1) % onlineRoom.heroPool.length];
          fbReq("PATCH", `rooms/${onlineRoom.code}`, {
            [`players/${myUid}/correct`]: onlineRoom.localCorrect,
            lastMsg: `💥 ${myName} 搶地破防（1/2）！再對 1 題奪下！`
          }).catch(() => {});
          renderOnlineArena();
          return;
        }

        const wasStep2 = isSteal && onlineRoom.terrStealStep === 2;
        onlineRoom.activeTile = null; onlineRoom.activeQ = null; onlineRoom.terrStealStep = 0;

        const nextBoard = (d.board || [0,0,0,0,0,0,0,0,0]).slice();
        const nextLocks = (d.locks || Array(9).fill(false)).slice();
        const nextBonus = { ...(d.bonusTiles || {}) };
        const nextPlayerObj = getNextTurnPlayer(d, myUid);
        let nextTurn = nextPlayerObj ? nextPlayerObj.uid : oppRole;
        let msg = "";
        let nextSteals = mySteals;
        let stealsHost = d.stealsHost ?? 2;
        let stealsGuest = d.stealsGuest ?? 2;
        if (isSteal) {
          nextSteals = Math.max(0, nextSteals - 1);
          if (myRole === "host") stealsHost = nextSteals;
          else if (d.guestUid === myUid) stealsGuest = nextSteals;
        }

        if (choice === q.correctIdx) {
          SFX.attack();
          onlineRoom.localScore += 1;
          onlineRoom.localCorrect = (onlineRoom.localCorrect || 0) + 1;
          nextBoard[tidx] = mySlot;
          if (isSteal || nextBonus[tidx] === "shield") nextLocks[tidx] = true;
          if ((nextBonus[tidx] === "mystery" || nextBonus[tidx] === "extra") && !isSteal) {
            delete nextBonus[tidx];
            const canExtra = (d.turnToken || 1) >= 3;
            const myUnl = nextBoard.map((v, i) => (v === mySlot && !nextLocks[i] && i !== tidx) ? i : -1).filter(i => i >= 0);
            const oppUnl = nextBoard.map((v, i) => (v !== 0 && v !== mySlot && !nextLocks[i]) ? i : -1).filter(i => i >= 0);
            const rollPool = ["shield", "ticket"];
            if (canExtra) rollPool.push("extra");
            if (myUnl.length && oppUnl.length) rollPool.push("swap");
            const picked = rollPool[Math.floor(Math.random() * rollPool.length)];
            SFX.win();
            if (picked === "extra") {
              nextTurn = myUid;
              msg = `❓ 幸運盲盒開出「⚡ 再動一次」！${myName} 繼續出招！`;
            } else if (picked === "shield") {
              nextLocks[tidx] = true;
              msg = `❓ 幸運盲盒開出「🛡️ 免費守護盾」！第 ${tidx + 1} 格直接上鎖！`;
            } else if (picked === "swap") {
              const a = myUnl[Math.floor(Math.random() * myUnl.length)];
              const b = oppUnl[Math.floor(Math.random() * oppUnl.length)];
              const tmp = nextBoard[a]; nextBoard[a] = nextBoard[b]; nextBoard[b] = tmp;
              msg = `❓ 幸運盲盒開出「🔄 隨機交換」！第 ${a + 1} 格與第 ${b + 1} 格互換主人！`;
            } else {
              nextSteals += 1;
              if (myRole === "host") stealsHost = nextSteals;
              else if (d.guestUid === myUid) stealsGuest = nextSteals;
              msg = `❓ 幸運盲盒開出「⚔️ 搶地券 +1」！${myName} 戰力升級！`;
            }
          } else {
            msg = isSteal ? `⚔️ ${myName} 連對 2 題搶地成功並上鎖！` : `🎉 ${myName} 佔領第 ${tidx + 1} 格！`;
          }
        } else {
          SFX.hit(); recordCoopWrong(onlineRoom.wrongList, q);
          if (wasStep2) {
            nextBoard[tidx] = 0; nextLocks[tidx] = false;
            msg = `💥 ${myName} 搶地對 1 錯 1，第 ${tidx + 1} 格被打回空地！`;
          } else if (isSteal) {
            nextLocks[tidx] = true;
            msg = `🛡️ ${myName} 搶地失敗，該格鎖定！`;
          } else {
            msg = `❌ ${myName} 答錯了，換下一位！`;
          }
        }

        const updatedPlayers = roomPlayers.map(p => p.uid === myUid ? { ...p, correct: onlineRoom.localCorrect, score: onlineRoom.localScore } : p);
        const terrRes = evaluateTerritoryResult(nextBoard, updatedPlayers);
        if (terrRes) {
          if (terrRes.type === "line") {
            const wP = updatedPlayers.find(p => Number(p.slot) === terrRes.winnerSlot);
            msg = `👑 ${wP ? wP.name : "贏家"} 連線成功直接獲勝！`;
          } else if (terrRes.type === "count") {
            const wP = updatedPlayers.find(p => Number(p.slot) === terrRes.winnerSlot);
            msg = `🏆 9 格佔滿！${wP ? wP.name : "贏家"} 以 ${terrRes.counts[terrRes.winnerSlot]} 格奪冠${terrRes.usedTieBreak ? "（答對數決勝）" : ""}！`;
          } else {
            msg = `🤝 勢均力敵！大家平手共享星光榮耀！`;
          }
        }
        const nextTok = (d.turnToken || 1) + 1;
        onlineRoom.localTurnToken = nextTok;
        onlineRoom.localTimeLeft = 60;
        const patch = {
          board: nextBoard, locks: nextLocks, bonusTiles: nextBonus,
          stealsHost, stealsGuest,
          turn: nextTurn, turnToken: nextTok, activeTile: -1,
          qIdx: (d.qIdx || 0) + (isSteal ? 0 : 1),
          heroIdx: (d.heroIdx || 0) + (wasStep2 ? 2 : (isSteal ? 1 : 0)),
          lastMsg: msg,
          status: terrRes ? "finished" : "playing",
          ...writeMyScorePatch({ [`players/${myUid}/stealsLeft`]: nextSteals })
        };
        onlineRoom.data = applyFlatPatchLocal(d, patch);
        await fbReq("PATCH", `rooms/${onlineRoom.code}`, patch).catch(() => {});
        if (terrRes) finishOnlineMatch("territory_done");
        else renderOnlineArena();
      });
    });
    return;
  }

  // --- ONLINE MODE 2: GIANT TUG OF WAR (2-4P・支援 1v1 / 1v2 / 2v2・pullTotal 零互蓋) ---
  if (d.mode === "tug") {
    const q = onlineRoom.pool[onlineRoom.localIdx % onlineRoom.pool.length];
    const ti = getRoomTugInfo(d);
    const myTeam = ti.getTeamOf(myUid);
    const isSoloBoosted = ti.is1v2 && ti.soloBoost && myTeam === ti.soloTeam;
    const myMult = isSoloBoosted ? 2 : 1;
    const nextPullPreview = (onlineRoom.localCombo >= 2 ? 2 : 1) * myMult;
    const burstLabel = onlineRoom.localCombo >= 2
      ? (isSoloBoosted ? "🔥 超強力拉 ×4！" : "🔥 大力拉 ×2！")
      : (isSoloBoosted ? "⚡ 單人隊 ×2" : "");
    const teamAvs = ti.isMulti ? {
      left: ti.leftPlayers.map(p => ({ name: p.name, img: resolvePartyAvatar(p.hero).img })),
      right: ti.rightPlayers.map(p => ({ name: p.name, img: resolvePartyAvatar(p.hero).img }))
    } : null;
    const tugTeamHeader = ti.isMulti ? `
      <div class="grid grid-cols-2 gap-1.5 text-[11px]">
        <div class="px-2 py-1 rounded-xl border-2 ${myTeam === "left" ? "bg-[#FFF0C8] border-[#E5B05A] ring-2 ring-[#F5C572]" : "bg-amber-50 border-amber-200"} flex items-center justify-between gap-1 min-w-0">
          <span class="font-black text-amber-950 truncate">${ti.teamLabelLeft}${myTeam === "left" ? "(我隊)" : ""}：${ti.leftPlayers.map(p => escapeHtmlSafe(p.name)).join("、")}</span>
          <span class="shrink-0 tabular-nums font-black text-amber-800">${ti.leftPullSum}</span>
        </div>
        <div class="px-2 py-1 rounded-xl border-2 ${myTeam === "right" ? "bg-[#D7EFFA] border-[#7DBBE0] ring-2 ring-[#9CD0EE]" : "bg-sky-50 border-sky-200"} flex items-center justify-between gap-1 min-w-0">
          <span class="font-black text-sky-950 truncate">${ti.teamLabelRight}${myTeam === "right" ? "(我隊)" : ""}：${ti.rightPlayers.map(p => escapeHtmlSafe(p.name)).join("、")}</span>
          <span class="shrink-0 tabular-nums font-black text-sky-800">${ti.rightPullSum}</span>
        </div>
      </div>` : "";
    const tugBadgeLine = ti.isMulti
      ? `<div class="text-center text-[10.5px] font-black text-stone-600">${ti.is2v2 ? "2v2 雙人組隊" : (ti.soloBoost ? "1v2 公平對決（單人隊力氣×2）" : "1v2 親子讓分（單人隊力氣×1）")}｜繩長 ${ti.maxSteps} 格｜你下次答對拉 <b>${nextPullPreview}</b> 格</div>`
      : "";
    dyn.innerHTML = `
      <div class="space-y-2.5">
        ${tugTeamHeader}
        ${renderGiantTugBarHtml(ti.ropePos, ti.teamLabelLeft, ti.teamLabelRight, burstLabel, false, ti.maxSteps, onlineRoom.lastPullDir || 0, teamAvs)}
        ${tugBadgeLine}
        <div id="ol-tug-freeze-msg" class="text-center text-xs font-black ${onlineRoom.frozen ? ((onlineRoom.wrongStreak || 1) >= 3 ? "text-indigo-700 animate-pulse" : "text-blue-700") : "text-pink-700"}">${onlineRoom.frozen ? `${formatFreezeBadgeText(onlineRoom.wrongStreak || 1, onlineRoom.freezeLeftMs || 0)}（請看清楚題目喔！）` : escapeHtmlSafe(d.lastMsg || "快答題把巨無霸布丁狗拉向我方終點！")}</div>
        <div class="p-3.5 rounded-2xl bg-white border-2 border-pink-200 space-y-2.5 text-center min-h-[135px] flex flex-col justify-center">
          <div class="text-xs font-bold text-pink-600">${escapeHtmlSafe(q.subject || "")}｜${escapeHtmlSafe(q.tag || "")}</div>
          <div class="${fc.q} font-black text-stone-800">${renderPartyQuestionHtml(q.q)}</div>
          <div class="grid grid-cols-2 gap-2">
            ${q.shuffledOpts.map((opt, i) => `<button data-ol-tug="${i}" ${onlineRoom.frozen ? "disabled" : ""} class="sanrio-btn px-2.5 ${fc.opt} rounded-xl bg-white border-2 border-pink-200 hover:bg-pink-50 text-left font-black ${onlineRoom.frozen ? "opacity-45" : ""}">${labels[i]}. ${escapeHtmlSafe(opt)}</button>`).join("")}
          </div>
        </div>
        ${buildQuickStickersHtml()}
      </div>`;
    bindQuickStickers(onlineRoom.code, myRole);
    dyn.querySelectorAll("button[data-ol-tug]").forEach(btn => {
      btn.addEventListener("click", async () => {
        if (!onlineRoom || onlineRoom.locked || onlineRoom.frozen) return;
        onlineRoom.locked = true;
        const choice = Number(btn.dataset.olTug);
        if (choice === q.correctIdx) {
          onlineRoom.localScore += 1;
          onlineRoom.localCorrect = (onlineRoom.localCorrect || 0) + 1;
          onlineRoom.localCombo += 1;
          onlineRoom.wrongStreak = 0;
          const liveTi = getRoomTugInfo(onlineRoom.data);
          const mySide = liveTi.getTeamOf(myUid);
          const basePull = onlineRoom.localCombo >= 2 ? 2 : 1;
          const soloM = (liveTi.is1v2 && liveTi.soloBoost && mySide === liveTi.soloTeam) ? 2 : 1;
          const pull = basePull * soloM;
          SFX.tugPull(pull >= 2);
          onlineRoom.lastPullDir = mySide === "left" ? -1 : 1;
          onlineRoom.localPullTotal = (onlineRoom.localPullTotal || 0) + pull;

          const basePatch = writeMyScorePatch({ [`players/${myUid}/pullTotal`]: onlineRoom.localPullTotal });
          const simTi = getRoomTugInfo(applyFlatPatchLocal(onlineRoom.data, basePatch));
          const nextPos = simTi.ropePos;
          const finished = Math.abs(nextPos) >= simTi.maxSteps;
          if (finished) spawnPartyConfetti(28);
          const sideLbl = mySide === "left" ? liveTi.teamLabelLeft : liveTi.teamLabelRight;
          const patch = {
            ...basePatch,
            ropePos: nextPos,
            tugMaxSteps: simTi.maxSteps,
            status: finished ? "finished" : "playing",
            lastMsg: pull >= 4 ? `🔥 ${sideLbl}・${myName} 發動 ×4 超強力拉！` : (pull >= 2 ? `🔥 ${sideLbl}・${myName} 大力拉 +${pull} 格！` : `🪢 ${sideLbl}・${myName} 拉近 1 格！`)
          };
          onlineRoom.data = applyFlatPatchLocal(onlineRoom.data, patch);
          await fbReq("PATCH", `rooms/${onlineRoom.code}`, patch).catch(() => {});
          if (finished) { finishOnlineMatch("tug_done"); return; }
          onlineRoom.localIdx += 1;
          setTimeout(() => { if (onlineRoom) { onlineRoom.locked = false; renderOnlineArena(); } }, 280);
        } else {
          SFX.hit(); onlineRoom.localCombo = 0; recordCoopWrong(onlineRoom.wrongList, q);
          onlineRoom.wrongStreak = (onlineRoom.wrongStreak || 0) + 1;
          const olMs = getEscalatingFreezeMs(onlineRoom.wrongStreak);
          onlineRoom.frozen = true; onlineRoom.freezeLeftMs = olMs; onlineRoom.localIdx += 1; renderOnlineArena();
          if (onlineRoom.freezeTimer) clearInterval(onlineRoom.freezeTimer);
          const _tugIv = setInterval(() => {
            if (!onlineRoom) { clearInterval(_tugIv); return; }
            onlineRoom.freezeLeftMs = Math.max(0, (onlineRoom.freezeLeftMs || 0) - 100);
            if (onlineRoom.freezeLeftMs <= 0) {
              clearInterval(onlineRoom.freezeTimer);
              onlineRoom.freezeTimer = null;
              onlineRoom.frozen = false; onlineRoom.locked = false;
              renderOnlineArena();
            } else {
              const el = document.getElementById("ol-tug-freeze-msg");
              if (el) el.textContent = `${formatFreezeBadgeText(onlineRoom.wrongStreak || 1, onlineRoom.freezeLeftMs)}（請看清楚題目喔！）`;
            }
          }, 100);
          onlineRoom.freezeTimer = _tugIv;
        }
      });
    });
    return;
  }

  // --- ONLINE MODE 3: 60s TF PK (Live Score Tug Bar + FEVER Broadcast) ---
  if (d.mode === "tf_pk") {
    const q = onlineRoom.pool[onlineRoom.localIdx % onlineRoom.pool.length];
    const rng = mulberry32((d.seed || 123) + onlineRoom.localIdx * 31);
    const corrText = q.opts[q.ans];
    const wrongOpts = q.opts.filter((_, i) => i !== q.ans);
    const isTrue = rng() < 0.5;
    const shownAns = isTrue ? corrText : wrongOpts[Math.floor(rng() * wrongOpts.length)];
    const fmt = formatTfPromptHtml(q.q, shownAns);

    const _dblRem = (onlineRoom.tfDoubleUntil && Date.now() < onlineRoom.tfDoubleUntil) ? Math.ceil((onlineRoom.tfDoubleUntil - Date.now()) / 1000) : 0;
    dyn.innerHTML = _olWc(`
      <div class="space-y-2.5">
        ${isMulti ? `<div class="space-y-1.5"><div class="text-center"><span id="ol-big-timer" class="inline-block px-4 py-0.5 rounded-full ${onlineRoom.localTimeLeft <= 10 ? "bg-[#FDE2E6] text-[#8E2D3D] text-lg animate-pulse" : "bg-[#E2E7FF] text-[#28357A] text-base"} font-black shadow">⏱️ ${onlineRoom.localTimeLeft} 秒</span></div>${buildPartyMultiScoreStripHtml(d, myUid)}</div>` : buildLiveScoreTugHtml(myName, onlineRoom.localScore, oppName, oppScore, onlineRoom.localTimeLeft)}
        <div id="ol-tf-card" class="p-4 rounded-2xl bg-white border-2 ${_dblRem > 0 ? 'tf-double-ring' : 'border-rose-200'} space-y-2.5 text-center min-h-[145px] flex flex-col justify-center">
          <div class="flex items-center justify-center gap-1.5 flex-wrap text-xs font-black">
            <span class="text-rose-600">${escapeHtmlSafe(q.subject || '')}</span>
            <span id="ol-tf-double-pill" class="px-2.5 py-0.5 rounded-full ${_dblRem > 0 ? 'bg-amber-100 border border-amber-400 text-amber-900 animate-pulse' : 'bg-rose-50 border border-rose-200 text-rose-700'}">
              ${_dblRem > 0 ? `🌟 星光雙倍 ×2｜剩 ${_dblRem} 秒` : `🔥 連對 ${onlineRoom.localCombo}（滿 5 連對開啟 5 秒雙倍！）`}
            </span>
          </div>
          <div class="${fc.q} font-black text-stone-800">${fmt.qHtml}</div>
          ${!fmt.inline ? `<div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-base font-black text-amber-900">👉 答案：<span class="text-pink-600">${fmt.ansHtml}</span></div>` : ""}
        </div>
        <div id="ol-tf-fb" class="text-center text-xs font-black min-h-[20px]"></div>
        <div class="grid grid-cols-2 gap-3">
          <button id="btn-ol-tf-t" class="sanrio-btn py-4 rounded-2xl bg-[#D9F3E6] hover:bg-[#C6EBDA] border-2 border-[#8CCFB0] text-[#1A593F] font-black text-xl">⭕ 正確</button>
          <button id="btn-ol-tf-f" class="sanrio-btn py-4 rounded-2xl bg-[#FCE2E8] hover:bg-[#F9CED8] border-2 border-[#E69AB0] text-[#7A2346] font-black text-xl">❌ 錯誤</button>
        </div>
        ${buildQuickStickersHtml()}
      </div>`);
    bindQuickStickers(onlineRoom.code, myRole);

    const handleTfPick = async (pick) => {
      if (!onlineRoom || onlineRoom.locked || onlineRoom.finished) return;
      onlineRoom.locked = true;
      const ok = (pick === isTrue);
      const fb = document.getElementById("ol-tf-fb");
      if (ok) {
        const isDoubleNow = !!(onlineRoom.tfDoubleUntil && Date.now() < onlineRoom.tfDoubleUntil);
        const pts = isDoubleNow ? 2 : 1;
        SFX.attack(); onlineRoom.localScore += pts; onlineRoom.localCombo += 1;
        let extra = isDoubleNow ? " ✨星光雙倍 +2分！" : "";
        onlineRoom.localCorrect = (onlineRoom.localCorrect || 0) + 1;
        const patch = writeMyScorePatch();
        if (onlineRoom.localCombo % 5 === 0) {
          onlineRoom.tfDoubleUntil = Date.now() + 5000;
          extra = " ✨ 5連對！開啟 5 秒星光雙倍！";
          SFX.win();
          patch.sticker = { from: myName, text: "✨ 5連對！開啟 5 秒星光雙倍得分！", ts: Date.now() };
        }
        if (fb) { fb.className = "text-center text-xs font-black text-emerald-600"; fb.textContent = `🎉 答對 +${pts}分！${extra}`; }
        fbReq("PATCH", `rooms/${onlineRoom.code}`, patch).catch(() => {});
      } else {
        SFX.hit(); onlineRoom.localWrong += 1; onlineRoom.localCombo = 0; recordCoopWrong(onlineRoom.wrongList, q);
        if (fb) { fb.className = "text-center text-xs font-black text-rose-600"; fb.textContent = `❌ 正解是「${corrText}」`; }
      }
      onlineRoom.localIdx += 1;
      setTimeout(() => { if (onlineRoom && !onlineRoom.finished) { onlineRoom.locked = false; renderOnlineArena(); } }, ok ? 300 : 720);
    };
    document.getElementById("btn-ol-tf-t").addEventListener("click", () => handleTfPick(true));
    document.getElementById("btn-ol-tf-f").addEventListener("click", () => handleTfPick(false));
    return;
  }

  // --- ONLINE MODE 4: 60s MENTAL MATH PK (Live Score Tug Bar + 5-Combo Bonus) ---
  if (d.mode === "math_pk") {
    const prob = onlineRoom.mathPool[onlineRoom.localIdx % onlineRoom.mathPool.length];
    dyn.innerHTML = `
      <div class="space-y-2.5 max-w-sm mx-auto">
        ${isMulti ? `<div class="space-y-1.5"><div class="text-center"><span id="ol-big-timer" class="inline-block px-4 py-0.5 rounded-full ${onlineRoom.localTimeLeft <= 10 ? "bg-[#FDE2E6] text-[#8E2D3D] text-lg animate-pulse" : "bg-[#E2E7FF] text-[#28357A] text-base"} font-black shadow">⏱️ ${onlineRoom.localTimeLeft} 秒</span></div>${buildPartyMultiScoreStripHtml(d, myUid)}</div>` : buildLiveScoreTugHtml(myName, onlineRoom.localScore, oppName, oppScore, onlineRoom.localTimeLeft)}
        <div class="p-3.5 rounded-2xl bg-sky-50 border-2 ${onlineRoom.localCombo >= 5 ? 'fever-rainbow-ring' : 'border-sky-300'} text-center space-y-1.5">
          <div class="flex items-center justify-between gap-2 text-xs font-black text-sky-700">
            <span>🧮 第 ${onlineRoom.localIdx + 1} 題（🔥 連對 ${onlineRoom.localCombo}）</span>
            <button id="btn-ol-math-auto" type="button" class="px-2 py-0.5 rounded-full border text-[11px] font-black ${getCoopPrefs().mathAutoSubmit ? 'bg-emerald-100 border-emerald-400 text-emerald-900' : 'bg-white border-stone-300 text-stone-600'}">⚡ 自動送出：${getCoopPrefs().mathAutoSubmit ? '開' : '關'}</button>
          </div>
          <div class="text-3xl font-black text-stone-800">${prob.expr} = <span id="ol-math-val" class="text-pink-600">${onlineRoom.mathInput || "?"}</span></div>
          <div id="ol-math-fb" class="text-xs font-black min-h-[18px]"></div>
        </div>
        <div class="grid grid-cols-3 gap-2">
          ${[1,2,3,4,5,6,7,8,9].map(n => `<button data-ol-k="${n}" class="sanrio-btn py-3 rounded-xl bg-white border-2 border-sky-200 text-xl font-black text-stone-800">${n}</button>`).join("")}
          <button data-ol-k="del" class="sanrio-btn py-3 rounded-xl bg-amber-100 border-2 border-amber-300 text-sm font-black text-amber-900">⌫ 刪除</button>
          <button data-ol-k="0" class="sanrio-btn py-3 rounded-xl bg-white border-2 border-sky-200 text-xl font-black text-stone-800">0</button>
          <button data-ol-k="ok" class="sanrio-btn py-3 rounded-xl bg-[#D9F3E6] hover:bg-[#C6EBDA] border-2 border-[#8CCFB0] text-[#1A593F] text-sm font-black">✅ 送出</button>
        </div>
        ${buildQuickStickersHtml()}
      </div>`;
    bindQuickStickers(onlineRoom.code, myRole);

    const autoBtn = document.getElementById("btn-ol-math-auto");
    if (autoBtn) autoBtn.addEventListener("click", () => {
      SFX.click();
      const pr = getCoopPrefs();
      pr.mathAutoSubmit = !pr.mathAutoSubmit;
      saveState();
      autoBtn.className = `px-2 py-0.5 rounded-full border text-[11px] font-black ${pr.mathAutoSubmit ? 'bg-emerald-100 border-emerald-400 text-emerald-900' : 'bg-white border-stone-300 text-stone-600'}`;
      autoBtn.textContent = `⚡ 自動送出：${pr.mathAutoSubmit ? '開' : '關'}`;
    });
    dyn.querySelectorAll("button[data-ol-k]").forEach(btn => {
      btn.addEventListener("click", async () => {
        if (!onlineRoom || onlineRoom.locked || onlineRoom.finished) return;
        const k = btn.dataset.olK;
        if (k === "del") { SFX.click(); onlineRoom.mathInput = onlineRoom.mathInput.slice(0, -1); const vEl = document.getElementById("ol-math-val"); if (vEl) vEl.textContent = onlineRoom.mathInput || "?"; return; }
        if (k === "ok") {
          if (!onlineRoom.mathInput) return;
          onlineRoom.locked = true;
          const ok = Number(onlineRoom.mathInput) === prob.ans;
          const fb = document.getElementById("ol-math-fb");
          if (ok) {
            SFX.attack(); onlineRoom.localScore += 1; onlineRoom.localCombo += 1;
            onlineRoom.localCorrect = (onlineRoom.localCorrect || 0) + 1;
        const patch = writeMyScorePatch();
            if (onlineRoom.localCombo % 5 === 0) {
              onlineRoom.localScore += 1;
              patch[`players/${myUid}/score`] = onlineRoom.localScore;
              if (patch[myRole]) patch[myRole].score = onlineRoom.localScore;
              patch.sticker = { from: myName, text: "🧮 5連對神算獎勵 +1分！", ts: Date.now() };
              SFX.win();
            }
            if (fb) { fb.className = "text-xs font-black text-emerald-600"; fb.textContent = "✅ 答對！"; }
            fbReq("PATCH", `rooms/${onlineRoom.code}`, patch).catch(() => {});
          } else {
            SFX.hit(); onlineRoom.localCombo = 0;
            if (fb) { fb.className = "text-xs font-black text-rose-600"; fb.textContent = `❌ 正解是 ${prob.ans}`; }
          }
          onlineRoom.mathInput = ""; onlineRoom.localIdx += 1;
          setTimeout(() => { if (onlineRoom && !onlineRoom.finished) { onlineRoom.locked = false; renderOnlineArena(); } }, ok ? 240 : 620);
          return;
        }
        if (onlineRoom.mathInput.length < 5) {
          SFX.click();
          onlineRoom.mathInput += k;
          const vEl = document.getElementById("ol-math-val");
          if (vEl) vEl.textContent = onlineRoom.mathInput;
          if (getCoopPrefs().mathAutoSubmit && Number(onlineRoom.mathInput) === prob.ans) {
            const okBtn = dyn.querySelector('button[data-ol-k="ok"]');
            if (okBtn) okBtn.click();
          }
        }
      });
    });
    return;
  }

  // --- ONLINE MODE 5: CO-OP SUPER BOSS (2-4P・totalDmg 倒推血量防互蓋) ---
  if (d.mode === "boss") {
    const q = onlineRoom.pool[onlineRoom.localIdx % onlineRoom.pool.length];
    const bossMax = d.bossMaxHp || getRoomBossScaledMaxHp(roomPlayers.length);
    const remHpNow = getRoomBossRemainingHp(d);
    const totalHitsNow = getRoomBossTotalHits(d);
    const hNm = (roomPlayers[0] && roomPlayers[0].name) || "房主";
    const gNm = (roomPlayers[1] && roomPlayers[1].name) || "隊友";
    const multiShieldHtml = isMulti
      ? roomPlayers.map(p => `${getPlayerColorBySlot(p.slot).tag} ${escapeHtmlSafe(p.name)}:${p.shieldHit ? "✅" : "⚔️"}`).join(" ｜ ")
      : "";
    const p1HitNow = isMulti ? !!(roomPlayers[0] && roomPlayers[0].shieldHit) : (!!d.shieldHostHit || !!(roomPlayers[0] && roomPlayers[0].shieldHit));
    const p2HitNow = isMulti ? !!(roomPlayers[1] && roomPlayers[1].shieldHit) : (!!d.shieldGuestHit || !!(roomPlayers[1] && roomPlayers[1].shieldHit));
    dyn.innerHTML = `
      <div class="space-y-2.5">
        ${isMulti ? buildPartyTurnChipsHtml(d, myUid, "boss") : ""}
        ${renderCoopBossStageHtml(remHpNow, bossMax, totalHitsNow, !!d.shieldActive, p1HitNow, p2HitNow, `🍮 ${hNm}`, `🐾 ${gNm}`, onlineRoom.bossLastHit, isMulti, multiShieldHtml)}
        <div class="text-center text-xs font-black text-purple-700 bg-purple-50 border border-purple-200 rounded-xl py-1.5 px-2">
          ${escapeHtmlSafe(d.lastMsg || `🤝 ${roomPlayers.length} 人協力擊敗 ${bossMax.toLocaleString()} 體力彩虹水晶龍！`)}
        </div>
        <div class="p-3.5 rounded-2xl bg-white border-2 border-purple-200 space-y-2.5 text-center min-h-[135px] flex flex-col justify-center">
          <div class="flex items-center justify-between gap-2 text-xs font-bold text-purple-600">
            <span>${escapeHtmlSafe(q.subject || "")}｜${escapeHtmlSafe(q.tag || "")}</span>
            ${renderPartySpeakerBtnHtml("btn-ol-boss-tts")}
          </div>
          <div class="${fc.q} font-black text-stone-800">${renderPartyQuestionHtml(q.q)}</div>
          <div class="grid grid-cols-2 gap-2">
            ${q.shuffledOpts.map((opt, i) => `<button data-ol-boss="${i}" class="sanrio-btn px-2.5 ${fc.opt} rounded-xl bg-white border-2 border-purple-200 hover:bg-purple-50 text-left font-black">${labels[i]}. ${escapeHtmlSafe(opt)}</button>`).join("")}
          </div>
        </div>
        ${buildQuickStickersHtml()}
      </div>`;
    dyn.innerHTML = _olWc(dyn.innerHTML);
    const olBossTts = document.getElementById("btn-ol-boss-tts");
    if (olBossTts) olBossTts.addEventListener("click", () => speakText(cleanMiniPrompt(resolvePartyTextForViewer(q.q))));
    bindQuickStickers(onlineRoom.code, myRole);

    dyn.querySelectorAll("button[data-ol-boss]").forEach(btn => {
      btn.addEventListener("click", async () => {
        if (!onlineRoom || onlineRoom.locked) return;
        onlineRoom.locked = true;
        const choice = Number(btn.dataset.olBoss);
        if (choice === q.correctIdx) {
          SFX.attack();
          onlineRoom.localScore += 1;
          onlineRoom.localCorrect = (onlineRoom.localCorrect || 0) + 1;
          const curD = onlineRoom.data;
          const curPlayers = getRoomPlayersArray(curD);
          const bMaxNow = curD.bossMaxHp || getRoomBossScaledMaxHp(curPlayers.length);
          const halfHp = Math.round(bMaxNow / 2);
          let patch = {};

          if (curD.shieldActive && !curD.shieldDone) {
            const simPlayers = curPlayers.map(p => p.uid === myUid ? { ...p, shieldHit: true } : p);
            const aliveCnt = simPlayers.filter(p => p.uid === myUid || isPartyPlayerAlive(p)).length;
            const needBreak = Math.min(simPlayers.length, Math.max(2, aliveCnt));
            const hitCnt = simPlayers.filter(p => !!p.shieldHit).length;
            patch = writeMyScorePatch({ [`players/${myUid}/shieldHit`]: true });
            if (myRole === "host") patch.shieldHostHit = true;
            else if (curD.guestUid === myUid) patch.shieldGuestHit = true;

            if (hitCnt >= needBreak) {
              SFX.bossCrit();
              patch.shieldActive = false;
              patch.shieldDone = true;
              patch.lastMsg = `💥 ${curPlayers.length} 人聯手擊碎水晶護盾！重擊 -350 體力！`;
              onlineRoom.bossLastHit = { dmg: 350, isBreak: true, label: "🛡️ 破盾 -350!!", ts: Date.now() };
            } else {
              patch.lastMsg = `🛡️ ${myName} 已擊裂護盾（${hitCnt}/${needBreak}），等隊友補上一擊！`;
              onlineRoom.bossLastHit = { dmg: 0, label: `✨ 裂盾 ${hitCnt}/${needBreak}!`, ts: Date.now() };
            }
          } else {
            const nextTotalHits = getRoomBossTotalHits(curD) + 1;
            const isUlt = nextTotalHits % 4 === 0;
            const dmg = isUlt ? 450 : 200;
            onlineRoom.localDmgDealt = (onlineRoom.localDmgDealt || 0) + dmg;
            patch = writeMyScorePatch({ [`players/${myUid}/dmgDealt`]: onlineRoom.localDmgDealt });
            patch.teamCombo = nextTotalHits;
            const simD = applyFlatPatchLocal(curD, patch);
            const simRem = getRoomBossRemainingHp(simD);
            if (!curD.shieldDone && simRem <= halfHp && simRem > 0) {
              patch.shieldActive = true;
              patch.bossHp = halfHp;
              patch.lastMsg = "🛡️ 魔王半血張開水晶護盾！大家各答對 1 題聯手破盾！";
              SFX.bossCrit();
              onlineRoom.bossLastHit = { dmg, isUlt: true, label: `-${dmg} 🛡️護盾!`, ts: Date.now() };
            } else {
              patch.bossHp = simRem;
              if (isUlt) SFX.bossCrit();
              patch.lastMsg = isUlt ? `🌟 合體大絕招！${myName} 重擊 -450 體力！` : `⚔️ ${myName} 造成 -200 體力！`;
              onlineRoom.bossLastHit = { dmg, isUlt, label: isUlt ? `💥 -${dmg}!!` : `-${dmg}!`, ts: Date.now() };
            }
          }
          const finalD = applyFlatPatchLocal(curD, patch);
          const finalRem = getRoomBossRemainingHp(finalD);
          patch.bossHp = finalRem;
          if (finalRem <= 0) {
            spawnPartyConfetti(28);
            patch.status = "finished";
          }
          onlineRoom.data = applyFlatPatchLocal(curD, patch);
          await fbReq("PATCH", `rooms/${onlineRoom.code}`, patch).catch(() => {});
          if (patch.status === "finished") { finishOnlineMatch("boss_clear"); return; }
        } else {
          SFX.hit(); recordCoopWrong(onlineRoom.wrongList, q);
        }
        onlineRoom.localIdx += 1;
        setTimeout(() => { if (onlineRoom) { onlineRoom.locked = false; renderOnlineArena(); } }, choice === q.correctIdx ? 300 : 720);
      });
    });
    return;
  }

  // --- ONLINE MODE 6: BOMB RELAY (Local-Arrival Fuse + Partner Cheer +1s) ---
  if (d.mode === "bomb") {
    if (!Array.isArray(onlineRoom.pool) || !onlineRoom.pool.length) {
      onlineRoom.pool = buildCoopPool(d.subject || "全五科", { grade: d.grade || CLOUD_GRADE, scopeMode: d.scopeMode || "all", customStages: d.customStages, rng: mulberry32((d.seed || 1234) + 1) });
    }
    const q = onlineRoom.pool[(d.qIdx || 0) % Math.max(1, onlineRoom.pool.length)];
    if (!q) return;
    const rem = onlineRoom.localTimeLeft;
    const urgent = rem <= 4;
    const curTokNow = (d.bombPasses || 0) + 1;
    const cheerCount = (d.cheerUsedToken === curTokNow) ? (d.cheerUsedCount || 1) : 0;
    const isClutchReady = !isMyTurn && cheerCount === 1 && rem <= 5;
    const canCheer = !isMyTurn && (cheerCount === 0 || isClutchReady);
    const bFuseInfo = getBombTurnFuseInfo(d.bombPasses || 0, q);
    const cheerLabel = cheerCount === 0
      ? "📣 幫隊友加油！（隨機 +1～3 秒）"
      : (isClutchReady ? "🚨 危急救援！再幫隊友加油（高機率 +2～3 秒）！" : (cheerCount === 1 ? "⏳ 剩 5 秒內可發動第 2 次危急救援！" : "✅ 本輪 2 次加油都用完囉！"));
    dyn.innerHTML = `
      <div class="space-y-2.5">
        ${isMulti ? buildPartyTurnChipsHtml(d, myUid, "bomb") : ""}
        <div class="p-3 rounded-2xl border-2 ${isMyTurn ? (urgent ? 'bg-rose-100 border-rose-400 animate-pulse' : 'bg-orange-100 border-orange-400') : 'bg-amber-50 border-amber-200'} space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 text-sm font-black ${isMyTurn ? 'text-rose-800' : 'text-amber-900'} min-w-0">
              <span class="text-xl ${rem <= 3 ? 'bomb-beat-panic' : (rem <= 6 ? 'bomb-beat-mid' : 'bomb-beat-slow')}">${rem <= 3 ? '💥' : '💣'}</span>
              <span class="truncate">${isMyTurn ? '炸彈在你手上！快答對傳給下一位！' : `炸彈在 ${escapeHtmlSafe(curTurnName)} 手上！`}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${!(d.bombExtinguisherUsed || onlineRoom.bombExtinguisherUsed) ? `<span class="px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-[10px] font-black">🧯 救援×1</span>` : ""}
              <span id="ol-bomb-fuse" class="px-3 py-1 rounded-full bg-[#FDE2E6] border border-[#EA9AA8] text-[#8E2D3D] text-lg font-black">💣 ${rem} 秒</span>
            </div>
          </div>
          ${!isMyTurn ? `<button id="btn-ol-cheer" ${!canCheer ? "disabled" : ""} class="sanrio-btn w-full py-2 rounded-xl text-xs font-black ${isClutchReady ? 'bg-rose-100 border-2 border-rose-400 text-rose-900 shadow animate-pulse' : (canCheer ? 'bg-[#D6F3E6] text-[#16543E] shadow' : 'bg-stone-200 text-stone-500')}">${cheerLabel}</button>` : ""}
        </div>
        <div class="p-3.5 rounded-2xl bg-white border-2 border-orange-200 space-y-2.5 text-center">
          <div class="flex items-center justify-between gap-1.5 flex-wrap text-xs font-bold text-orange-600">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span>${escapeHtmlSafe(q.subject || '')}｜${escapeHtmlSafe(q.tag || '連線拆彈')}</span>
              ${bFuseInfo.bonusTag ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black">${bFuseInfo.bonusTag}</span>` : ""}
            </div>
            ${renderPartySpeakerBtnHtml("btn-ol-bomb-tts")}
          </div>
          <div class="${fc.q} font-black text-stone-800">${renderPartyQuestionHtml(q.q)}</div>
          <div class="grid grid-cols-2 gap-2">
            ${q.shuffledOpts.map((opt, i) => `<button data-ol-bomb="${i}" ${!isMyTurn ? "disabled" : ""} class="sanrio-btn px-2.5 ${fc.opt} rounded-xl border-2 text-left font-black ${isMyTurn ? 'bg-amber-50 border-amber-300 hover:bg-amber-100' : 'bg-stone-100 border-stone-200 opacity-50'}">${labels[i]}. ${escapeHtmlSafe(opt)}</button>`).join("")}
          </div>
        </div>
        ${buildQuickStickersHtml()}
      </div>`;
    dyn.innerHTML = _olWc(dyn.innerHTML);
    const olBombTts = document.getElementById("btn-ol-bomb-tts");
    if (olBombTts) olBombTts.addEventListener("click", () => speakText(cleanMiniPrompt(resolvePartyTextForViewer(q.q))));
    bindQuickStickers(onlineRoom.code, myRole);

    const cheerBtn = document.getElementById("btn-ol-cheer");
    if (cheerBtn) cheerBtn.addEventListener("click", async () => {
      if (cheerBtn.disabled) return;
      cheerBtn.disabled = true;
      const liveD = onlineRoom.data || d;
      const curTok = (liveD.bombPasses || 0) + 1;
      const curCnt = (liveD.cheerUsedToken === curTok) ? (liveD.cheerUsedCount || 1) : 0;
      const clutch = curCnt === 1 && onlineRoom.localTimeLeft <= 5;
      if (curCnt >= 2 || (curCnt === 1 && !clutch)) return;
      const addSec = rollBombCheerSec(clutch);
      SFX.win();
      const patch = {
        cheerBonus: (liveD.cheerBonus || 0) + addSec,
        cheerUsedToken: curTok,
        cheerUsedCount: curCnt + 1,
        sticker: { from: myName, text: clutch ? `🚨 危急救援！引信 +${addSec} 秒！` : (addSec === 3 ? "🌟 奇蹟大加油！引信 +3 秒！" : `📣 幫你加油！引信 +${addSec} 秒！`), ts: Date.now() }
      };
      onlineRoom.data = { ...liveD, ...patch };
      await fbReq("PATCH", `rooms/${onlineRoom.code}`, patch).catch(() => {});
      renderOnlineArena();
    });

    dyn.querySelectorAll("button[data-ol-bomb]").forEach(btn => {
      btn.addEventListener("click", async () => {
        if (!onlineRoom || !isMyTurn || onlineRoom.locked) return;
        onlineRoom.locked = true;
        const choice = Number(btn.dataset.olBomb);
        if (choice === q.correctIdx) {
          SFX.attack();
          onlineRoom.localScore += 1;
          onlineRoom.localCorrect = (onlineRoom.localCorrect || 0) + 1;
          const nextPasses = (d.bombPasses || 0) + 1;
          const cleared = nextPasses >= (d.bombGoal || 12);
          const nextP = getNextTurnPlayer(d, myUid);
          const nextQ = onlineRoom.pool[((d.qIdx || 0) + 1) % onlineRoom.pool.length];
          onlineRoom.localFuseToken = nextPasses;
          onlineRoom.localTimeLeft = getBombTurnFuseInfo(nextPasses, nextQ).total;
          const patch = {
            bombPasses: nextPasses,
            turn: nextP ? nextP.uid : oppRole,
            qIdx: (d.qIdx || 0) + 1,
            status: cleared ? "finished" : "playing",
            lastMsg: cleared ? "🎉 派對接力拆彈成功！" : `✨ ${myName} 傳給 ${nextP ? nextP.name : "下一位"}！`,
            ...writeMyScorePatch()
          };
          onlineRoom.data = applyFlatPatchLocal(d, patch);
          await fbReq("PATCH", `rooms/${onlineRoom.code}`, patch).catch(() => {});
          if (cleared) { finishOnlineMatch("bomb_clear"); return; }
        } else {
          SFX.hit(); recordCoopWrong(onlineRoom.wrongList, q);
          onlineRoom.localTimeLeft = Math.max(3, onlineRoom.localTimeLeft - 1);
          const wrongPatch = { qIdx: (d.qIdx || 0) + 1, lastMsg: `❌ ${myName} 答錯扣 1 秒換題！` };
          onlineRoom.data = applyFlatPatchLocal(d, wrongPatch);
          await fbReq("PATCH", `rooms/${onlineRoom.code}`, wrongPatch).catch(() => {});
        }
        setTimeout(() => { if (onlineRoom) { onlineRoom.locked = false; renderOnlineArena(); } }, 320);
      });
    });
    return;
  }

  // --- ONLINE MODE 7: KNOWLEDGE MATCH RACE (3 Boards = 15 Clean Pairs) ---
  if (d.mode === "match_race") {
    const bIdx = Math.min(2, onlineRoom.matchBoardIdx || 0);
    const boardObj = onlineRoom.matchBoards[bIdx];
    const pairs = boardObj.pairs;
    const rightOrder = boardObj.rightOrder;
    const matchedSet = new Set(onlineRoom.matchMatched || []);
    const totalDone = bIdx * 5 + matchedSet.size;
    const oppDone = (d[oppRole] && d[oppRole].score) || 0;
    const canHint = onlineRoom.matchMistakes >= 3 && onlineRoom.matchHintId === null;

    const _mMyImg = resolvePartyAvatar(d[myRole] && d[myRole].hero).img;
    const _mOppImg = resolvePartyAvatar(d[oppRole] && d[oppRole].hero).img;
    dyn.innerHTML = _olWc(`
      <div class="space-y-2.5">
        ${isMulti ? `<div class="text-center text-[11px] font-black text-pink-700">第 ${bIdx + 1} / 3 盤進行中</div>${buildPartyMultiRaceBarsHtml(d, myUid, 15, "/15")}` : buildMiniRaceTrackHtml(`第${bIdx + 1}/3盤・${myName}`, totalDone, oppName, oppDone, 15, "/15", _mMyImg, _mOppImg)}
        ${canHint ? `<button id="btn-ol-match-hint" class="sanrio-btn w-full py-1.5 rounded-xl bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black">💡 卡住了？點此亮出一組提示</button>` : ""}
        <div id="ol-match-msg" class="text-center text-xs font-black ${onlineRoom.frozen ? 'text-rose-600' : 'text-pink-700'} min-h-[18px]">
          ${onlineRoom.frozen ? '❄️ 配錯冷卻 1.2 秒中...' : '👆 先點左邊再點右邊配對消除！'}
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div class="space-y-2">
            ${pairs.map(p => {
              const done = matchedSet.has(p.id);
              const active = onlineRoom.matchSelL === p.id;
              const hinted = onlineRoom.matchHintId === p.id;
              return `<button data-om-l="${p.id}" ${(done || onlineRoom.frozen) ? "disabled" : ""} class="w-full min-h-[56px] p-2 rounded-xl border-2 text-left ${fc.opt} font-black leading-snug ${done ? 'bg-emerald-100 border-emerald-300 text-emerald-700 opacity-50 line-through' : (hinted ? 'bg-yellow-100 border-amber-500 ring-2 ring-amber-400 animate-pulse' : (active ? 'bg-pink-100 border-pink-500 ring-2 ring-pink-300' : 'bg-white border-pink-200 hover:bg-pink-50'))}">${done ? '✅ ' : ''}${escapeHtmlSafe(p.left)}</button>`;
            }).join("")}
          </div>
          <div class="space-y-2">
            ${rightOrder.map(p => {
              const done = matchedSet.has(p.id);
              const active = onlineRoom.matchSelR === p.id;
              const hinted = onlineRoom.matchHintId === p.id;
              return `<button data-om-r="${p.id}" ${(done || onlineRoom.frozen) ? "disabled" : ""} class="w-full min-h-[56px] p-2 rounded-xl border-2 text-center ${fc.opt} font-black leading-snug ${done ? 'bg-emerald-100 border-emerald-300 text-emerald-700 opacity-50' : (hinted ? 'bg-yellow-100 border-amber-500 ring-2 ring-amber-400 animate-pulse' : (active ? 'bg-sky-100 border-sky-500 ring-2 ring-sky-300' : 'bg-amber-50/70 border-amber-200 hover:bg-amber-100'))}">${done ? '✅ ' : ''}${escapeHtmlSafe(p.right)}</button>`;
            }).join("")}
          </div>
        </div>
        ${buildQuickStickersHtml()}
      </div>`);
    bindQuickStickers(onlineRoom.code, myRole);

    const hBtn = document.getElementById("btn-ol-match-hint");
    if (hBtn) hBtn.addEventListener("click", () => {
      SFX.click();
      const remPair = pairs.find(p => !matchedSet.has(p.id));
      if (remPair) { onlineRoom.matchHintId = remPair.id; renderOnlineArena(); }
    });

    const tryCheckMatch = async () => {
      if (onlineRoom.matchSelL === null || onlineRoom.matchSelR === null) return;
      if (onlineRoom.matchSelL === onlineRoom.matchSelR) {
        SFX.attack();
        onlineRoom.matchMatched.push(onlineRoom.matchSelL);
        if (onlineRoom.matchHintId === onlineRoom.matchSelL) onlineRoom.matchHintId = null;
        onlineRoom.matchSelL = null; onlineRoom.matchSelR = null;
        onlineRoom.localScore += 1;
        onlineRoom.localCorrect = (onlineRoom.localCorrect || 0) + 1;
        const patch = writeMyScorePatch();
        if (onlineRoom.matchMatched.length >= pairs.length) {
          if (onlineRoom.matchBoardIdx >= 2) {
            patch.status = "finished";
            patch.lastMsg = `🏆 ${myName} 率先清空全部 3 盤！`;
            onlineRoom.data = applyFlatPatchLocal(onlineRoom.data, patch);
            await fbReq("PATCH", `rooms/${onlineRoom.code}`, patch).catch(() => {});
            finishOnlineMatch("match_win");
            return;
          } else {
            SFX.win();
            onlineRoom.matchBoardIdx += 1;
            onlineRoom.matchMatched = []; onlineRoom.matchMistakes = 0; onlineRoom.matchHintId = null;
            patch.sticker = { from: myName, text: `🔥 已清空第 ${onlineRoom.matchBoardIdx} 盤！`, ts: Date.now() };
          }
        }
        fbReq("PATCH", `rooms/${onlineRoom.code}`, patch).catch(() => {});
        renderOnlineArena();
      } else {
        SFX.hit();
        onlineRoom.matchMistakes += 1;
        onlineRoom.matchSelL = null; onlineRoom.matchSelR = null;
        onlineRoom.frozen = true;
        renderOnlineArena();
        onlineRoom.freezeTimer = setTimeout(() => { if (onlineRoom) { onlineRoom.frozen = false; renderOnlineArena(); } }, 1200);
      }
    };

    dyn.querySelectorAll("button[data-om-l]").forEach(b => b.addEventListener("click", () => {
      if (onlineRoom.frozen) return;
      SFX.click(); onlineRoom.matchSelL = Number(b.dataset.omL);
      const p = pairs.find(x => x.id === onlineRoom.matchSelL);
      if (p && /^[A-Za-z][A-Za-z\s'?!.-]{1,28}$/.test(p.left.replace(/^💬\s*/, ""))) speakText(p.left.replace(/^💬\s*/, ""));
      if (onlineRoom.matchSelR !== null) tryCheckMatch(); else renderOnlineArena();
    }));
    dyn.querySelectorAll("button[data-om-r]").forEach(b => b.addEventListener("click", () => {
      if (onlineRoom.frozen) return;
      SFX.click(); onlineRoom.matchSelR = Number(b.dataset.omR);
      if (onlineRoom.matchSelL !== null) tryCheckMatch(); else renderOnlineArena();
    }));
    return;
  }

  // --- ONLINE MODE 8: ENGLISH LISTEN & SPELL PK (8 Words + 3-Layer Anti-Stuck + Phonics) ---
  if (d.mode === "spell_pk") {
    const item = onlineRoom.spellPool[onlineRoom.spellIdx];
    if (!item) { finishOnlineMatch("spell_done"); return; }
    const isListenQ = (onlineRoom.spellIdx % 2 === 0); // Alternate Listen & Spell for max fun!
    const ph = getPhonicsInfo(item.w);
    if (!isListenQ && (!onlineRoom.spellTiles || onlineRoom.spellTiles.length !== item.w.length)) {
      onlineRoom.spellTiles = shuffle(item.w.split(""));
      onlineRoom.spellChosen = [];
    }

    const _sMyImg = resolvePartyAvatar(d[myRole] && d[myRole].hero).img;
    const _sOppImg = resolvePartyAvatar(d[oppRole] && d[oppRole].hero).img;
    const headerStrip = `
      ${isMulti ? `<div class="text-center text-[11px] font-black text-sky-800">第 ${onlineRoom.spellIdx + 1} / 8 題</div>${buildPartyMultiRaceBarsHtml(d, myUid, 14, "分")}` : buildMiniRaceTrackHtml(`第${onlineRoom.spellIdx + 1}/8題・${myName}`, onlineRoom.localScore, oppName, oppScore, 14, "分", _sMyImg, _sOppImg)}`;

    if (onlineRoom.mySpellDone) {
      dyn.innerHTML = `
        <div class="space-y-3 text-center py-6">
          ${headerStrip}
          <div class="p-5 rounded-3xl bg-sky-50 border-2 border-sky-200 space-y-2">
            <div class="text-lg font-black text-sky-950">🎉 你已經寫完 8 題囉！</div>
            <div class="text-sm font-bold text-stone-600">等待對手完成最後衝刺（最多 ${onlineRoom.spellSprintLeft ?? 10} 秒）就會一起結算！</div>
          </div>
          ${buildQuickStickersHtml()}
        </div>`;
      bindQuickStickers(onlineRoom.code, myRole);
      return;
    }

    if (isListenQ) {
      const spKey = `${d.roundId || 1}_${onlineRoom.spellIdx}`;
      const heardThis = onlineRoom._heardSpellKey === spKey;
      const distractors = (Array.isArray(item._packedDist) && item._packedDist.length >= 3) ? item._packedDist.slice(0, 3) : seededShuffle(onlineRoom.spellBank.filter(x => x.w !== item.w), mulberry32((d.seed||1) + onlineRoom.spellIdx * 19)).slice(0, 3);
      const opts = seededShuffle([item, ...distractors], mulberry32((d.seed||1) + onlineRoom.spellIdx * 37));
      dyn.innerHTML = `
        <div class="space-y-2.5">
          ${headerStrip}
          <div class="p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-200 text-center space-y-2">
            <div class="text-xs font-black text-sky-800">👂 先聽發音再選答案！（聽完 5 秒內答對 +2 分，一般 +1 分）</div>
            <div class="flex justify-center gap-2">
              <button id="ol-sp-play" class="sanrio-btn px-4 py-2 rounded-full bg-[#D7EFFA] hover:bg-[#C4E6F7] border-2 border-[#7DBBE0] text-[#1A5478] font-black text-sm shadow-2xs ${!heardThis ? 'animate-pulse' : ''}">🔊 正常念</button>
              <button id="ol-sp-slow" class="sanrio-btn px-4 py-2 rounded-full bg-[#D9F3E6] hover:bg-[#C6EBDA] border-2 border-[#8CCFB0] text-[#1A593F] font-black text-sm shadow-2xs">🐢 慢速念</button>
            </div>
          </div>
          <div id="ol-sp-fb" class="text-center text-xs font-black min-h-[24px]">${!heardThis ? '<span class="text-sky-700">👆 請先點上方「🔊 正常念」或「🐢 慢速念」解鎖選項！</span>' : ''}</div>
          <div id="ol-sp-opts-grid" class="grid grid-cols-2 gap-2 transition-opacity ${!heardThis ? 'opacity-45 pointer-events-none' : ''}">
            ${opts.map(o => `<button data-ol-lw="${escapeHtmlSafe(o.w)}" class="sanrio-btn p-3 rounded-2xl bg-white border-2 border-violet-200 hover:bg-violet-50 flex flex-col items-center gap-1"><span class="text-2xl">${escapeHtmlSafe(o.icon)}</span><span class="text-sm sm:text-base font-black text-stone-800">${escapeHtmlSafe(o.zh)}</span></button>`).join("")}
          </div>
          ${buildQuickStickersHtml()}
        </div>`;
      bindQuickStickers(onlineRoom.code, myRole);
      const unlockSpellListenOpts = () => {
        if (onlineRoom._heardSpellKey !== spKey) {
          onlineRoom._heardSpellKey = spKey;
          onlineRoom.spellQStartTs = Date.now();
          const g = document.getElementById("ol-sp-opts-grid");
          if (g) g.classList.remove("opacity-45", "pointer-events-none");
          const pBtn = document.getElementById("ol-sp-play");
          if (pBtn) pBtn.classList.remove("animate-pulse");
          const fbEl = document.getElementById("ol-sp-fb");
          if (fbEl) fbEl.innerHTML = '<span class="text-emerald-700">✨ 已解鎖！快選出聽到的單字！</span>';
        }
      };
      document.getElementById("ol-sp-play").addEventListener("click", () => { unlockSpellListenOpts(); speakText(item.w.toLowerCase()); });
      document.getElementById("ol-sp-slow").addEventListener("click", () => { unlockSpellListenOpts(); speakSlow(item.w.toLowerCase()); });

      dyn.querySelectorAll("button[data-ol-lw]").forEach(btn => btn.addEventListener("click", async () => {
        if (!onlineRoom || onlineRoom.locked || onlineRoom._heardSpellKey !== spKey) return;
        onlineRoom.locked = true;
        const ok = btn.dataset.olLw === item.w;
        const fb = document.getElementById("ol-sp-fb");
        if (ok) {
          SFX.attack();
          const fast = (Date.now() - onlineRoom.spellQStartTs) <= 5000;
          const pts = fast ? 2 : 1;
          onlineRoom.localScore += pts;
          if (fb) fb.innerHTML = `<span class="text-emerald-600">✅ 答對 +${pts}分！${escapeHtmlSafe(item.w)}（${escapeHtmlSafe(ph.syl)}）</span>`;
          onlineRoom.localCorrect = (onlineRoom.localCorrect || 0) + 1;
          fbReq("PATCH", `rooms/${onlineRoom.code}`, writeMyScorePatch()).catch(() => {});
        } else {
          SFX.hit();
          if (!onlineRoom.spellWrongWords.some(x => x.w === item.w)) onlineRoom.spellWrongWords.push(item);
          if (fb) fb.innerHTML = `<span class="text-rose-600">❌ 正解：${escapeHtmlSafe(item.w)}（${escapeHtmlSafe(item.zh)}）｜${escapeHtmlSafe(ph.syl)}（聽一次正確發音）</span>`;
          try { speakSlow(item.w.toLowerCase()); } catch (e) {}
        }
        setTimeout(() => {
          if (!onlineRoom) return;
          onlineRoom.locked = false; onlineRoom.spellIdx += 1;
          onlineRoom.spellQTimeLeft = 25; onlineRoom.spellQStartTs = Date.now();
          if (onlineRoom.spellIdx >= onlineRoom.spellPool.length) {
            _finishMySpellRun();
          } else renderOnlineArena();
        }, ok ? 700 : 2200);
      }));
    } else {
      // Spell Block PK with 3-Layer Anti-Stuck: Hint (syllables) + Skip (0 pts + Phonics) + 25s cap
      const hintMask = item.w[0] + " " + "_ ".repeat(Math.max(0, item.w.length - 2)) + (item.w.length > 1 ? item.w[item.w.length - 1] : "");
      dyn.innerHTML = `
        <div class="space-y-2.5 text-center">
          ${headerStrip}
          <div class="p-3 rounded-2xl bg-violet-50 border-2 border-violet-200 space-y-1.5">
            <div class="text-3xl leading-none">${escapeHtmlSafe(item.icon)}</div>
            <div class="text-base font-black text-violet-900">${escapeHtmlSafe(item.zh)}（${item.w.length} 字母）</div>
            <div class="flex justify-center gap-2">
              <button id="ol-sp-play" class="sanrio-btn px-3 py-1 rounded-full bg-[#D7EFFA] hover:bg-[#C4E6F7] border border-[#7DBBE0] text-[#1A5478] text-xs font-black">🔊 正常念</button>
              <button id="ol-sp-slow" class="sanrio-btn px-3 py-1 rounded-full bg-[#D9F3E6] hover:bg-[#C6EBDA] border border-[#8CCFB0] text-[#1A593F] text-xs font-black">🐢 慢速念</button>
            </div>
            ${onlineRoom.spellHinted ? `<div class="text-xs font-black text-amber-800 bg-amber-100 rounded-xl px-2 py-1">💡 ${escapeHtmlSafe(hintMask)}｜音節：${escapeHtmlSafe(ph.syl)}</div>` : ""}
          </div>
          <div class="flex flex-wrap justify-center gap-1.5">
            ${item.w.split("").map((_, i) => {
              const chosenTi = onlineRoom.spellChosen[i];
              const ch = chosenTi !== undefined ? onlineRoom.spellTiles[chosenTi] : "";
              return `<button data-osp-slot="${i}" class="w-10 h-11 rounded-xl border-2 text-lg font-black ${ch ? 'bg-pink-100 border-pink-400 text-pink-800' : 'bg-stone-50 border-dashed border-stone-300 text-stone-400'}">${ch ? escapeHtmlSafe(ch) : "_"}</button>`;
            }).join("")}
          </div>
          <div id="ol-sp-fb" class="text-xs font-black min-h-[22px]"></div>
          <div class="flex flex-wrap justify-center gap-1.5">
            ${onlineRoom.spellTiles.map((ch, i) => {
              const used = onlineRoom.spellChosen.includes(i);
              return `<button data-osp-tile="${i}" ${used ? "disabled" : ""} class="sanrio-btn w-11 h-11 rounded-xl border-2 text-lg font-black ${used ? 'bg-stone-100 border-stone-200 text-stone-300 opacity-40' : 'bg-white border-violet-300 text-violet-900 shadow-sm'}">${escapeHtmlSafe(ch)}</button>`;
            }).join("")}
          </div>
          <div class="grid grid-cols-3 gap-1.5 pt-1">
            <button id="ol-sp-hint" class="sanrio-btn py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black">💡 發音提示</button>
            <button id="ol-sp-clear" class="sanrio-btn py-1.5 rounded-xl bg-stone-100 border border-stone-300 text-stone-700 text-xs font-black">🔄 重拼</button>
            <button id="ol-sp-skip" class="sanrio-btn py-1.5 rounded-xl bg-rose-100 border border-rose-300 text-rose-700 text-xs font-black">⏭️ 略過看正解</button>
          </div>
        </div>`;
      document.getElementById("ol-sp-play").addEventListener("click", () => speakText(item.w.toLowerCase()));
      document.getElementById("ol-sp-slow").addEventListener("click", () => speakSlow(item.w.toLowerCase()));
      document.getElementById("ol-sp-hint").addEventListener("click", () => { SFX.click(); onlineRoom.spellHinted = true; speakSlow(item.w.toLowerCase()); renderOnlineArena(); });
      document.getElementById("ol-sp-clear").addEventListener("click", () => { SFX.click(); onlineRoom.spellChosen = []; renderOnlineArena(); });
      document.getElementById("ol-sp-skip").addEventListener("click", () => {
        if (onlineRoom.locked) return;
        onlineRoom.locked = true; SFX.hit();
        if (!onlineRoom.spellWrongWords.some(x => x.w === item.w)) onlineRoom.spellWrongWords.push(item);
        speakSlow(item.w.toLowerCase());
        const fb = document.getElementById("ol-sp-fb");
        if (fb) fb.innerHTML = `<span class="text-rose-600">📖 正解：<b>${escapeHtmlSafe(item.w)}</b>（${escapeHtmlSafe(ph.syl)}）｜${escapeHtmlSafe(ph.tip)}</span>`;
        setTimeout(() => {
          if (!onlineRoom) return;
          onlineRoom.locked = false; onlineRoom.spellIdx += 1; onlineRoom.spellTiles = []; onlineRoom.spellChosen = []; onlineRoom.spellHinted = false;
          onlineRoom.spellQTimeLeft = 25; onlineRoom.spellQStartTs = Date.now();
          if (onlineRoom.spellIdx >= onlineRoom.spellPool.length) {
            _finishMySpellRun();
          } else renderOnlineArena();
        }, 1500);
      });
      dyn.querySelectorAll("button[data-osp-slot]").forEach(b => b.addEventListener("click", () => {
        const si = Number(b.dataset.ospSlot);
        if (si < onlineRoom.spellChosen.length) { SFX.click(); onlineRoom.spellChosen.splice(si, 1); renderOnlineArena(); }
      }));
      dyn.querySelectorAll("button[data-osp-tile]").forEach(b => b.addEventListener("click", async () => {
        if (onlineRoom.locked) return;
        const ti = Number(b.dataset.ospTile);
        if (onlineRoom.spellChosen.includes(ti) || onlineRoom.spellChosen.length >= item.w.length) return;
        SFX.click(); onlineRoom.spellChosen.push(ti);
        if (onlineRoom.spellChosen.length === item.w.length) {
          const built = onlineRoom.spellChosen.map(k => onlineRoom.spellTiles[k]).join("");
          if (built === item.w) {
            onlineRoom.locked = true; SFX.attack(); speakText(item.w.toLowerCase());
            const fast = !onlineRoom.spellHinted && (Date.now() - onlineRoom.spellQStartTs) <= 6000;
            const pts = fast ? 2 : 1;
            onlineRoom.localScore += pts;
            onlineRoom.localCorrect = (onlineRoom.localCorrect || 0) + 1;
          fbReq("PATCH", `rooms/${onlineRoom.code}`, writeMyScorePatch()).catch(() => {});
            renderOnlineArena();
            const fb = document.getElementById("ol-sp-fb");
            if (fb) fb.innerHTML = `<span class="text-emerald-600">✅ 拼對 +${pts}分！${escapeHtmlSafe(ph.syl)}（${escapeHtmlSafe(ph.tip)}）</span>`;
            setTimeout(() => {
              if (!onlineRoom) return;
              onlineRoom.locked = false; onlineRoom.spellIdx += 1; onlineRoom.spellTiles = []; onlineRoom.spellChosen = []; onlineRoom.spellHinted = false;
              onlineRoom.spellQTimeLeft = 25; onlineRoom.spellQStartTs = Date.now();
              if (onlineRoom.spellIdx >= onlineRoom.spellPool.length) {
                _finishMySpellRun();
              } else renderOnlineArena();
            }, 900);
          } else {
            SFX.hit(); renderOnlineArena();
            const fb = document.getElementById("ol-sp-fb");
            if (fb) fb.innerHTML = `<span class="text-rose-600">❌ 拼成 ${escapeHtmlSafe(built)}，點方格或重拼，也可按「💡 發音提示」！</span>`;
          }
        } else renderOnlineArena();
      }));
    }
  }
  } catch (err) {
    console.error("[OnlineArena] render error:", err);
    if (dyn && !dyn.innerHTML.trim()) {
      dyn.innerHTML = `<div class="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-center space-y-2"><div class="text-sm font-black text-amber-900">題目載入中，請點下方重新整理！</div><button type="button" onclick="renderOnlineArena()" class="sanrio-btn px-4 py-2 rounded-xl bg-white border-2 border-amber-400 text-amber-900 text-xs font-black">重新載入畫面</button></div>`;
    }
  } finally {
    _olWatercolorizeEl(dyn);
  }
}

function finishOnlineMatch(reason = "") {
  if (!onlineRoom || onlineRoom.finished) return;
  onlineRoom.finished = true;
  const roomCode = onlineRoom.code;
  const snap = onlineRoom.data || {};
  const myRole = onlineRoom.role;
  const myUid = onlineRoom.myUid || getOnlineClientId();
  const roomPlayers = getRoomPlayersArray(snap);
  const isMulti = roomPlayers.length >= 3;
  const wrongs = (snap.mode === "spell_pk" && Array.isArray(onlineRoom.spellWrongWords) && onlineRoom.spellWrongWords.length)
    ? onlineRoom.spellWrongWords.map(w => {
        const wordTxt = w.w || w.word || "";
        const phInfo = (typeof getPhonicsInfo === "function" && wordTxt) ? getPhonicsInfo(wordTxt) : null;
        const sylTxt = (phInfo && phInfo.syl) ? `${phInfo.syl}${phInfo.tip ? `｜${phInfo.tip}` : ""}` : (w.phonics || "");
        const distWords = (Array.isArray(w._packedDist) && w._packedDist.length >= 3)
          ? w._packedDist.slice(0, 3).map(x => x && (x.w || x.word)).filter(Boolean)
          : (Array.isArray(onlineRoom.spellBank) ? onlineRoom.spellBank.filter(x => x && x.w && x.w !== wordTxt).slice(0, 3).map(x => x.w) : []);
        const opts = distWords.length >= 1 ? [wordTxt, ...distWords] : null;
        return {
          subject: "英文",
          tag: "聽力大對決",
          q: `英文拼字：${w.zh || wordTxt}`,
          ...(opts ? { opts, ans: 0 } : { ans: wordTxt }),
          explain: sylTxt,
          exp: sylTxt
        };
      })
    : (onlineRoom.wrongList || []);
  const savedChat = Array.isArray(snap.chat) ? snap.chat : [];

  const meP = roomPlayers.find(p => p.uid === myUid) || { uid: myUid, slot: myRole === "host" ? 1 : 2, score: onlineRoom.localScore || 0, correct: onlineRoom.localCorrect || 0, dmgDealt: onlineRoom.localDmgDealt || 0, pullTotal: onlineRoom.localPullTotal || 0, name: "你" };
  const myScore = Math.max(Number(meP.score) || 0, Number(onlineRoom.localScore) || 0);
  const terrCounts = snap.mode === "territory" ? getPlayerTileCounts(snap.board) : null;
  const terrRes = snap.mode === "territory" ? evaluateTerritoryResult(snap.board, roomPlayers) : null;
  const bossRemHp = snap.mode === "boss" ? getRoomBossRemainingHp(snap) : 0;
  const tugInfo = snap.mode === "tug" ? getRoomTugInfo(snap) : null;
  const tugWinSide = tugInfo ? (tugInfo.ropePos < 0 ? "left" : (tugInfo.ropePos > 0 ? "right" : "")) : "";

  const rankedPlayers = roomPlayers.map(p => ({
    ...p,
    tiles: terrCounts ? (terrCounts[p.slot] || 0) : 0,
    team: tugInfo ? tugInfo.getTeamOf(p.uid) : "",
    pullTotal: p.uid === myUid ? Math.max(Number(p.pullTotal) || 0, Number(onlineRoom.localPullTotal) || 0) : (Number(p.pullTotal) || 0),
    score: p.uid === myUid ? myScore : (Number(p.score) || 0),
    correct: p.uid === myUid ? Math.max(Number(p.correct) || 0, Number(onlineRoom.localCorrect) || 0) : (Number(p.correct) || 0),
    dmgDealt: p.uid === myUid ? Math.max(Number(p.dmgDealt) || 0, Number(onlineRoom.localDmgDealt) || 0) : (Number(p.dmgDealt) || 0)
  })).sort((a, b) => {
    if (snap.mode === "territory") return b.tiles - a.tiles || b.correct - a.correct || b.score - a.score;
    if (snap.mode === "boss") return b.dmgDealt - a.dmgDealt || b.score - a.score;
    if (snap.mode === "tug") return b.pullTotal - a.pullTotal || b.score - a.score;
    return b.score - a.score || b.correct - a.correct;
  });

  _lastOnlineRoomCode = roomCode;
  if (onlineRoom.timerId) { clearInterval(onlineRoom.timerId); onlineRoom.timerId = null; }
  if (onlineRoom.freezeTimer) { clearTimeout(onlineRoom.freezeTimer); onlineRoom.freezeTimer = null; }
  if (onlineRoom.heartbeatId) { clearInterval(onlineRoom.heartbeatId); onlineRoom.heartbeatId = null; }
  if (onlineRoom.restTickId) { clearInterval(onlineRoom.restTickId); onlineRoom.restTickId = null; }
  SFX.win();

  let isWin = false;
  let headline = "🌐 連線對戰完成！";
  if (snap.mode === "boss") {
    isWin = bossRemHp <= 0;
    headline = isWin ? `🏆 ${roomPlayers.length} 人協力擊敗超級魔王！` : "⚔️ 協力作戰結束！";
  } else if (snap.mode === "bomb") {
    isWin = (snap.bombPasses || 0) >= (snap.bombGoal || 12);
    headline = isWin ? "🎉 派對接力拆彈大成功！" : `💥 炸彈引爆！合力接力 ${snap.bombPasses || 0} 次`;
  } else if (snap.mode === "tug" && tugInfo) {
    const mySide = tugInfo.getTeamOf(myUid);
    if (!tugWinSide) {
      headline = "🤝 拔河勢均力敵，平手！";
    } else {
      isWin = mySide === tugWinSide;
      if (isMulti) {
        const wLbl = escapeHtmlSafe(tugWinSide === "left" ? tugInfo.teamLabelLeft : tugInfo.teamLabelRight);
        headline = isWin ? `🏆 恭喜「${wLbl}」${tugInfo.is2v2 ? "(2v2)" : "(1v2)"} 拔河獲勝！` : `🪢 「${wLbl}」拔河勝出，再來一局！`;
      } else {
        headline = isWin ? "🪢 恭喜你拔河獲勝！" : "🪢 對方略勝一籌，再來一局！";
      }
    }
  } else if (snap.mode === "territory" && terrRes) {
    if (terrRes.type === "tie") {
      headline = "🤝 勢均力敵，平手同樂！";
    } else {
      isWin = terrRes.winnerSlot === meP.slot;
      const wObj = rankedPlayers.find(p => Number(p.slot) === terrRes.winnerSlot);
      const safeWinnerName = escapeHtmlSafe((wObj && wObj.name) || "贏家");
      headline = terrRes.type === "line"
        ? `👑 ${safeWinnerName} 連線直勝奪冠！`
        : `🏆 ${safeWinnerName} 以 ${terrRes.counts[terrRes.winnerSlot]} 格奪冠${terrRes.usedTieBreak ? "（答對數決勝）" : ""}！`;
    }
  } else {
    const topScore = rankedPlayers[0] ? rankedPlayers[0].score : 0;
    const secondScore = rankedPlayers[1] ? rankedPlayers[1].score : 0;
    if (topScore === secondScore && topScore === myScore) headline = "🤝 旗鼓相當，並列第一！";
    else if (myScore === topScore && topScore > 0) { isWin = true; headline = "👑 恭喜你獲得派對冠軍！"; }
    else headline = "🌟 精彩派對對決！再來一局！";
  }

  const isHighTier = (snap.mode === "territory" || snap.mode === "boss");
  const isSpellTier = (snap.mode === "spell_pk");
  const effectivePlay = myScore > 0 || (snap.mode === "boss" && bossRemHp < (snap.bossMaxHp || 2000));
  let rew, baseExp;
  if (!effectivePlay) {
    baseExp = 10;
    rew = { stars: 5, wasFullQuota: true, leftAfter: getCoopDailyQuotaLeft(), consolation: true };
  } else {
    const baseStars = (isHighTier ? 40 : (isSpellTier ? 35 : 30)) + (isWin ? 10 : 0);
    baseExp = isHighTier ? 60 : (isSpellTier ? 55 : 45);
    const _olEffectiveGrade = (snap.sameQ !== false) ? (snap.grade || CLOUD_GRADE) : CLOUD_GRADE;
    rew = consumeCoopDailyReward(baseStars, _olEffectiveGrade);
    if (typeof addPetEggProgress === "function") addPetEggProgress(2);
    if (snap.mode === "match_race") state.matchClears = (state.matchClears || 0) + 1;
    if (snap.mode === "spell_pk") state.spellClears = (state.spellClears || 0) + 1;
    state.totalCorrect = (state.totalCorrect || 0) + Math.min(15, myScore);
  }
  state.stars += rew.stars;
  const coopExp = grantExp(baseExp);
  const actualBond = effectivePlay ? 5 : 1;
  state.bondExp = (state.bondExp || 0) + actualBond;
  state.coopPlays = (state.coopPlays || 0) + 1;
  const _olSubj = (snap.mode === "spell_pk") ? "英文" : (snap.subject || "");
  let _olGentleRes = null;
  if (effectivePlay && _olSubj && typeof claimGentleSubjectInviteBonus === "function") {
    _olGentleRes = claimGentleSubjectInviteBonus(_olSubj);
  }
  if (effectivePlay && _olSubj && typeof recordRecentSubjectPlay === "function") {
    recordRecentSubjectPlay(_olSubj, 1);
  }
  saveState();
  renderHUD();

  const _medals = ["🥇", "🥈", "🥉", "4️⃣"];
  const _cardsHtml = rankedPlayers.map((p, idx) => {
    const col = getPlayerColorBySlot(p.slot);
    const isMe = p.uid === myUid;
    const isCoop = snap.mode === "boss" || snap.mode === "bomb";
    const metricTxt = snap.mode === "territory"
      ? `${p.tiles} 格（答對 ${p.correct}）`
      : (snap.mode === "boss"
          ? `${(p.dmgDealt || 0).toLocaleString()} 攻擊力`
          : (snap.mode === "tug" && isMulti ? `拉 ${p.pullTotal} 格（答對 ${p.score}）` : `${p.score} 分`));
    let badge = isCoop ? (idx === 0 && (p.dmgDealt > 0 || p.score > 0) ? "🌟 最佳夥伴" : col.tag) : (_medals[idx] || col.tag);
    if (snap.mode === "tug" && isMulti && tugInfo) {
      const sideTag = p.team === "left" ? "左隊" : "右隊";
      badge = (tugWinSide && p.team === tugWinSide) ? `🏆 ${sideTag}` : sideTag;
    }
    return `
      <div class="relative p-2 rounded-2xl ${col.bg} border-2 ${col.border} space-y-0.5 min-w-0 ${isMe ? "ring-2 ring-indigo-400" : ""}">
        <span class="absolute top-1 left-1.5 text-[10.5px] font-black">${badge}</span>
        <img src="${resolvePartyAvatar(p.hero).img}" decoding="sync" class="w-10 h-10 mx-auto object-contain sprite-cutout mt-2" alt="${col.tag}" />
        <div class="text-xs font-black text-stone-800 truncate">${escapeHtmlSafe(p.name || "玩家")}${isMe ? " (你)" : ""}</div>
        ${p.title ? `<div class="truncate px-1.5 py-0.5 rounded-full bg-white/90 border border-amber-200 text-[10px] font-black text-amber-800">👑 ${escapeHtmlSafe(p.title)}</div>` : ""}
        <div class="text-xs sm:text-sm font-black ${col.text} tabular-nums">${metricTxt}</div>
      </div>`;
  }).join("");

  const _initRestTxt = formatLiveRestNotice(snap);
  const _olEffectiveG = (snap.sameQ !== false) ? getPartyGradeMetaSafe(snap.grade || CLOUD_GRADE).code : getPartyGradeMetaSafe(CLOUD_GRADE).code;
  const _olCrossGrade = _olEffectiveG !== getPartyMajorGradeCode();
  showModal(`${isVipRoomCode(roomCode) ? "👑 專屬 VIP 結算" : `🌐 派對結算｜房號 ${roomCode}`}`, _olWc(`
    <div class="text-center space-y-2.5 py-0.5">
      <button id="ol-partner-back-banner" type="button" class="hidden sanrio-btn w-full py-2 px-3 rounded-2xl bg-gradient-to-r from-[#D9F3E6] to-[#E6E3FA] border-2 border-[#79C7A6] text-[#16543E] text-xs sm:text-sm font-black shadow-xs animate-pulse">✨ 有人回到準備室等你囉！點我直接跟上 ➜</button>
      <div class="text-xl sm:text-2xl font-black text-indigo-600">${headline}</div>
      <div class="grid grid-cols-2 gap-2 text-center">${_cardsHtml}</div>
      <div id="ol-rest-notice-banner" class="${_initRestTxt ? "" : "hidden"} p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-black text-emerald-800">${escapeHtmlSafe(_initRestTxt)}</div>
      <div class="inline-block px-4 py-2 rounded-2xl bg-amber-100 border-2 border-amber-300 text-xs sm:text-sm font-black text-amber-900">
        獲得 +${rew.stars} ⭐ ｜ +${baseExp} 經驗 ｜ +${actualBond} 星光友誼
        ${rew.isLowerReview ? `<div class="text-[10px] text-sky-700 mt-0.5">（本場為${getPartyGradeMetaSafe(_olEffectiveG).full}溫故知新，星星依重溫倍率發放）</div>` : ""}
        ${!rew.wasFullQuota ? '<div class="text-[10px] text-emerald-700 mt-0.5">（今日 5 場滿星已領滿 ✨ 繼續同樂依然可拿完整經驗、孵蛋與星光友誼，外加暖心練習星！）</div>' : `<div class="text-[10px] text-amber-700 mt-0.5">今日剩餘滿星雙人次數：${rew.leftAfter} / ${COOP_DAILY_REWARD_CAP} 場</div>`}
      </div>
      ${_olGentleRes ? `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-black text-emerald-800">${_olGentleRes.text}</div>` : ""}
      ${coopExp.levelsGained > 0 ? `<div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-black text-amber-900">🎉 勇者升級至 ${coopExp.newLevel} 級！賀禮 +${coopExp.giftStars} ⭐</div>` : ""}
      <button id="btn-ol-same-room" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#E6E3FA] hover:bg-[#D8D3F7] border-2 border-[#ABA3DF] text-[#3B3078] font-black text-sm shadow-2xs">🔄 再玩一局（回準備室・可換遊戲）</button>
      ${buildWrongReviewHtml(wrongs, { crossGrade: _olCrossGrade, roomGradeLabel: getPartyGradeMetaSafe(_olEffectiveG).full })}
      ${buildMiniChatBoxHtml()}
      <div class="grid grid-cols-2 gap-2 pt-1">
        <button id="btn-ol-party" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-[#E8F4FA] hover:bg-[#D5EAF5] border-2 border-[#A6CEE3] text-[#1A5276] font-black text-xs sm:text-sm">🌐 返回連線大廳</button>
        <button id="btn-ol-map" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-[#F5F2EE] hover:bg-[#EAE5DF] border-2 border-[#DCD5CC] text-stone-700 font-black text-xs sm:text-sm">🗺️ 返回冒險地圖</button>
      </div>
    </div>
  `), false, { lockClose: true, gameMode: true });

  bindSaveWrongsBtn(wrongs, _olCrossGrade);
  bindMiniChatBox(roomCode, myRole, savedChat);
  startOnlineRestCountdownTick();

  let _goingBackSameRoom = false;
  const goBackSameRoom = async () => {
    if (_goingBackSameRoom) return;
    _goingBackSameRoom = true;
    const sameBtn = document.getElementById("btn-ol-same-room");
    const pBackBtnEl = document.getElementById("ol-partner-back-banner");
    if (sameBtn) sameBtn.disabled = true;
    if (pBackBtnEl) pBackBtnEl.disabled = true;
    SFX.click();
    if (onlineRoom) {
      if (onlineRoom.es) { try { onlineRoom.es.close(); } catch (e) {} onlineRoom.es = null; }
      if (onlineRoom.pollId) { clearInterval(onlineRoom.pollId); onlineRoom.pollId = null; }
      if (onlineRoom.restTickId) { clearInterval(onlineRoom.restTickId); onlineRoom.restTickId = null; }
    }
    if (typeof maybeTriggerPendingEyeRest === "function" && maybeTriggerPendingEyeRest(roomCode)) return;
    try {
      const latest = await fbReq("GET", `rooms/${roomCode}`);
      if (!latest || latest.status === "closed") { showOnlineRoomClosedModal("房主已離開並關閉房間囉！"); return; }
      if (latest.status === "finished") {
        const latestPlayers = getRoomPlayersArray(latest);
        const nextRound = (latest.roundId || 1) + 1;
        const fresh = buildFreshRoundFields(nextRound, latestPlayers, latest.tugSoloBoost !== false);
        const resetPatch = {
          status: "readying",
          host: { ...(latest.host || {}), score: 0, ready: false },
          ...(latest.guest ? { guest: { ...latest.guest, score: 0, ready: false } } : {}),
          ...resetAllPlayersForRoundPatch(latestPlayers, fresh.turn, latest.mode),
          lastMsg: `🔄 第 ${nextRound} 局準備室！房主可切換遊戲～`,
          ...fresh
        };
        await fbReq("PATCH", `rooms/${roomCode}`, resetPatch).catch(() => {});
        enterOnlineReadyRoom(roomCode, myRole, applyFlatPatchLocal(latest, resetPatch));
      } else {
        enterOnlineReadyRoom(roomCode, myRole, latest);
      }
    } catch (err) {
      cleanupCoopAndOnline(); closeModal(true); openCoopLauncher("online");
    }
  };

  subscribeOnlineRoom(roomCode, (liveSnap) => {
    if (!liveSnap || liveSnap.status === "closed") {
      const sameBtn = document.getElementById("btn-ol-same-room");
      if (sameBtn) {
        sameBtn.disabled = true;
        sameBtn.className = "w-full py-2.5 rounded-2xl bg-stone-200 border-2 border-stone-300 text-stone-500 font-black text-sm";
        sameBtn.textContent = "🚪 房主已關閉房間（請返回連線大廳）";
      }
      const pBanner = document.getElementById("ol-partner-back-banner");
      if (pBanner) pBanner.classList.add("hidden");
      return;
    }
    if (Array.isArray(liveSnap.chat)) updateChatListDom(liveSnap.chat, myRole);
    syncOnlineRestNoticeBannerDom(liveSnap);
    const pBanner = document.getElementById("ol-partner-back-banner");
    if (pBanner) pBanner.classList.toggle("hidden", liveSnap.status !== "readying");
  });

  document.getElementById("btn-ol-same-room").addEventListener("click", goBackSameRoom);
  const pBackBtn = document.getElementById("ol-partner-back-banner");
  if (pBackBtn) pBackBtn.addEventListener("click", goBackSameRoom);

  document.getElementById("btn-ol-party").addEventListener("click", () => {
    SFX.click();
    leaveOnlineRoomCleanly(roomCode, myRole, myUid, snap, false);
    cleanupCoopAndOnline(); closeModal(true); backToMap();
    if (typeof maybeTriggerPendingEyeRest === "function" && maybeTriggerPendingEyeRest(roomCode)) return;
    openCoopLauncher("online");
  });
  document.getElementById("btn-ol-map").addEventListener("click", () => {
    SFX.click();
    leaveOnlineRoomCleanly(roomCode, myRole, myUid, snap, false);
    cleanupCoopAndOnline(); closeModal(true); backToMap();
    if (typeof maybeTriggerPendingEyeRest === "function") maybeTriggerPendingEyeRest(roomCode);
  });
}
