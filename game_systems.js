// 布丁狗＆帕恰狗的知識大冒險｜模組：game_systems.js
// 此檔案由 split_phase2.py 自動自 index.html 拆出，請依序於 index.html 載入。

// ====== 7. INIT ======


// ====== CUSTOM AI PHOTO DUNGEON HUB (📜 專屬副本館：拍照直出 + 免費貼上 JSON 雙軌) ======
const AI_DUNGEON_PROMPT_TEMPLATE = `請仔細閱讀我上傳的課本或練習卷照片，幫我轉換成國小學習 RPG 用的四選一題庫 JSON。
規則：
1. 請只輸出純 JSON 陣列（不要加多餘解說文字）。
2. 每題格式：{"tag":"單元標籤","q":"題目文字","opts":["選項A","選項B","選項C","選項D"],"ans":0,"hint":"小提示","explain":"詳細解析"}
3. ans 為正確答案的索引（0代表第一個選項，1代表第二個，依此類推），且 4 個選項不可重複。
4. 若遇到高度依賴圖片的幾何題，請改寫成純文字給定邊長／角度條件，或略過該題。
5. 請使用繁體中文，語氣親切適合國小學生，共出 8～10 題。`;

function compressImageToBase64(file, maxDim = 1200, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        const ctx2 = cv.getContext("2d");
        ctx2.drawImage(img, 0, 0, w, h);
        const dataUrl = cv.toDataURL("image/jpeg", quality);
        resolve(dataUrl.split(",")[1]);
      };
      img.onerror = () => reject(new Error("圖片讀取失敗"));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error("檔案讀取失敗"));
    reader.readAsDataURL(file);
  });
}

function parseDungeonQuestionsJson(rawText) {
  let cleaned = String(rawText || "").trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const firstArr = cleaned.indexOf("[");
  const lastArr = cleaned.lastIndexOf("]");
  if (firstArr >= 0 && lastArr > firstArr) cleaned = cleaned.slice(firstArr, lastArr + 1);
  const arr = JSON.parse(cleaned);
  if (!Array.isArray(arr) || arr.length === 0) throw new Error("JSON 必須是非空的題目陣列");
  const out = [];
  const seen = new Set();
  for (const item of arr) {
    if (!item || !item.q || !Array.isArray(item.opts) || item.opts.length !== 4) continue;
    const ans = Number(item.ans);
    if (isNaN(ans) || ans < 0 || ans > 3) continue;
    const qtxt = String(item.q).trim();
    if (seen.has(qtxt)) continue;
    seen.add(qtxt);
    out.push({
      tag: String(item.tag || "練習特訓"),
      q: qtxt,
      opts: item.opts.map(x => String(x).trim()),
      ans,
      hint: String(item.hint || "仔細看題目條件喔！"),
      explain: String(item.explain || `正確答案是「${item.opts[ans]}」。`)
    });
  }
  if (out.length === 0) throw new Error("沒有解析到合法的四選一題目，請檢查格式");
  return out;
}

function inferDungeonSubject(d) {
  if (d && d.subject && ["國語","數學","自然","社會","英文","綜合"].includes(d.subject)) return d.subject;
  const txt = String((d && d.title) || "") + " " + ((d && d.questions && d.questions[0] && d.questions[0].tag) || "");
  if (/數|算|幾何|分數|小數|乘法|除法|角度/.test(txt)) return "數學";
  if (/英|單字|文法|phonics|english/i.test(txt)) return "英文";
  if (/自|科學|植物|動物|電|磁|水|天/.test(txt)) return "自然";
  if (/社|歷史|地理|台灣|臺灣|家鄉|縣市/.test(txt)) return "社會";
  if (/國|成語|國字|注音|修辭|閱讀/.test(txt)) return "國語";
  return "綜合";
}

async function fetchCloudDungeonListRaw() {
  if (typeof cloudSession === "object" && cloudSession && cloudSession.aiAllowed === false) return { ok: false, dungeons: [] };
  const apiUrl = getActiveCloudUrl();
  if (!apiUrl) return { ok: false, dungeons: [] };
  try {
    const sep = apiUrl.includes("?") ? "&" : "?";
    const resp = await fetch(`${apiUrl}${sep}action=getDungeons&grade=${encodeURIComponent(CLOUD_GRADE)}&familyKey=${encodeURIComponent((cloudSession.familyKey || "").trim())}`);
    const data = await resp.json();
    if (data && data.ok && Array.isArray(data.dungeons)) {
      return { ok: true, dungeons: data.dungeons.filter(cd => cd && cd.id && Array.isArray(cd.questions) && cd.questions.length > 0) };
    }
    return { ok: false, dungeons: [] };
  } catch (e) {
    return { ok: false, dungeons: [] };
  }
}

async function syncCloudDungeons(silent = false) {
  const r = await fetchCloudDungeonListRaw();
  if (!r.ok) return { ok: false, count: 0 };
  if (!Array.isArray(state.dungeons)) state.dungeons = [];
  const byId = new Map(state.dungeons.map(d => [d.id, d]));
  r.dungeons.forEach(cd => {
    const local = byId.get(cd.id);
    byId.set(cd.id, {
      ...cd,
      subject: cd.subject || (local && local.subject) || inferDungeonSubject(cd),
      cleared: local ? !!local.cleared : false,
      perfect: local ? !!local.perfect : false,
      plays: local ? (local.plays || 0) : 0,
      archived: local ? !!local.archived : false
    });
  });
  state.dungeons = Array.from(byId.values());
  saveState();
  return { ok: true, count: r.dungeons.length };
}

async function openCloudDungeonPicker() {
  showModal("☁️ 挑選雲端副本匯入", `
    <div class="text-center py-8 space-y-2">
      <img src="${ASSETS.iconModalCloud}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout animate-bounce" />
      <div class="text-sm font-black text-sky-900">正在讀取雲端副本清單...</div>
    </div>
  `, false, { backTo: "dungeon" });
  const res = await fetchCloudDungeonListRaw();
  if (!res.ok || res.dungeons.length === 0) {
    showModal("☁️ 挑選雲端副本匯入", `
      <div class="text-center py-6 space-y-2.5">
        <img src="${ASSETS.iconModalMail}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" />
        <div class="text-sm font-black text-stone-700">目前雲端沒有這個年級的副本喔！</div>
        <p class="text-xs font-bold text-stone-500">可以先用「📷 拍照建副本」建立並上傳至雲端。</p>
      </div>
    `, false, { backTo: "dungeon" });
    return;
  }

  const localMap = new Map((state.dungeons || []).map(d => [d.id, d]));
  const nowMs = Date.now();
  const sorted = [...res.dungeons].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  const pickedIds = new Set();
  sorted.forEach(cd => {
    const loc = localMap.get(cd.id);
    const dt = Date.parse(cd.createdAt || "");
    const isRecent = !isNaN(dt) ? ((nowMs - dt) <= 7 * 86400000) : true;
    if (!loc && isRecent) pickedIds.add(cd.id);
  });
  let previewOpenId = "";

  const renderPicker = () => {
    const rowsHtml = sorted.map(cd => {
      const loc = localMap.get(cd.id);
      const isArch = !!(loc && loc.archived);
      const isLocal = !!(loc && !loc.archived);
      const checked = pickedIds.has(cd.id);
      const subj = inferDungeonSubject(cd);
      const stBadge = isArch
        ? `<span class="px-1.5 py-0.5 rounded-full bg-stone-200 text-stone-600 text-[10px] font-black">📦 本機已封存</span>`
        : (isLocal ? `<span class="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">✅ 本機已有</span>`
          : `<span class="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black">🆕 新副本</span>`);
      const pvHtml = previewOpenId === cd.id ? `
        <div class="mt-2 p-2 rounded-xl bg-sky-50 border border-sky-200 text-[11px] font-bold text-stone-700 space-y-1">
          ${cd.questions.slice(0, 3).map((q, qi) => `<div>${qi + 1}. ${escapeHtmlSafe(String(q.q || "").slice(0, 48))}</div>`).join("")}
          ${cd.questions.length > 3 ? `<div class="text-stone-400">...共 ${cd.questions.length} 題</div>` : ""}
        </div>` : "";
      return `
        <div class="p-2.5 rounded-2xl border-2 ${checked ? "border-sky-400 bg-sky-50/40" : "border-stone-200 bg-white"}">
          <div class="flex items-start gap-2">
            <input type="checkbox" data-cp-chk="${escapeHtmlSafe(cd.id)}" class="cp-chk w-4 h-4 mt-1 accent-sky-500 shrink-0" ${checked ? "checked" : ""} />
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-xs sm:text-sm font-black text-stone-800">${escapeHtmlSafe(cd.title)}</span>
                <span class="px-1.5 py-0.5 rounded-full bg-fuchsia-100 text-fuchsia-800 text-[10px] font-black">${escapeHtmlSafe(subj)}・${cd.questions.length}題</span>
                ${stBadge}
              </div>
              <div class="flex items-center justify-between gap-2 mt-1">
                <span class="text-[11px] font-bold text-stone-500">建立於 ${escapeHtmlSafe(cd.createdAt || "雲端")}</span>
                <button type="button" data-cp-pv="${escapeHtmlSafe(cd.id)}" class="cp-pv px-2 py-0.5 rounded-lg bg-white border border-sky-200 text-sky-700 text-[10px] font-black">${previewOpenId === cd.id ? "收合預覽" : "👁️ 預覽前3題"}</button>
              </div>
              ${pvHtml}
            </div>
          </div>
        </div>`;
    }).join("");

    showModal("☁️ 挑選雲端副本匯入", `
      <div class="space-y-2.5">
        <div class="flex items-center justify-between gap-1.5 text-[11px] font-black">
          <span class="text-stone-600">預設只勾選近 7 天新副本（已封存不復活）</span>
          <div class="flex gap-1 shrink-0">
            <button id="cp-all-new" class="px-2 py-1 rounded-lg bg-sky-100 text-sky-800">全選新副本</button>
            <button id="cp-none" class="px-2 py-1 rounded-lg bg-stone-100 text-stone-600">全取消</button>
          </div>
        </div>
        <div class="space-y-2">${rowsHtml}</div>
        <button id="cp-import-btn" ${pickedIds.size === 0 ? "disabled" : ""} class="sanrio-btn w-full py-3 rounded-2xl ${pickedIds.size > 0 ? "bg-gradient-to-r from-[#D7EFFA] to-[#EAE0FA] text-[#1A5478]" : "bg-stone-200 text-stone-400 cursor-not-allowed"} font-black text-sm">
          📥 匯入已勾選的 ${pickedIds.size} 座副本
        </button>
      </div>
    `, false, { backTo: "dungeon" });

    document.querySelectorAll(".cp-chk").forEach(el => {
      el.addEventListener("change", () => {
        const id = el.dataset.cpChk;
        if (el.checked) pickedIds.add(id); else pickedIds.delete(id);
        renderPicker();
      });
    });
    document.querySelectorAll(".cp-pv").forEach(el => {
      el.addEventListener("click", () => {
        SFX.click();
        const id = el.dataset.cpPv;
        previewOpenId = (previewOpenId === id) ? "" : id;
        renderPicker();
      });
    });
    document.getElementById("cp-all-new").addEventListener("click", () => {
      SFX.click();
      sorted.forEach(cd => { if (!localMap.get(cd.id)) pickedIds.add(cd.id); });
      renderPicker();
    });
    document.getElementById("cp-none").addEventListener("click", () => { SFX.click(); pickedIds.clear(); renderPicker(); });
    document.getElementById("cp-import-btn").addEventListener("click", () => {
      if (pickedIds.size === 0) return;
      if (!Array.isArray(state.dungeons)) state.dungeons = [];
      const byId = new Map(state.dungeons.map(d => [d.id, d]));
      sorted.forEach(cd => {
        if (!pickedIds.has(cd.id)) return;
        const local = byId.get(cd.id);
        byId.set(cd.id, {
          ...cd,
          subject: cd.subject || inferDungeonSubject(cd),
          cleared: local ? !!local.cleared : false,
          perfect: local ? !!local.perfect : false,
          plays: local ? (local.plays || 0) : 0,
          archived: false
        });
      });
      state.dungeons = Array.from(byId.values());
      saveState();
      SFX.win();
      openDungeonHub("active", "全部", false);
    });
  };
  renderPicker();
}

function openDungeonHub(dgTab = "active", dgSubj = "全部", showAllGrades = false) {
  const allDgs = (state.dungeons || []).map(d => ({ ...d, subject: inferDungeonSubject(d) }));
  const gradeFiltered = showAllGrades ? allDgs : allDgs.filter(d => !d.grade || d.grade === CLOUD_GRADE);
  const activeCount = gradeFiltered.filter(d => !d.archived).length;
  const archCount = gradeFiltered.filter(d => d.archived).length;
  let list = gradeFiltered.filter(d => dgTab === "archived" ? !!d.archived : !d.archived);
  if (dgSubj !== "全部") list = list.filter(d => d.subject === dgSubj);

  const subjTabs = ["全部", "國語", "數學", "自然", "社會", "英文", "綜合"];
  const listHtml = list.length === 0
    ? `<div class="p-5 rounded-2xl bg-stone-50 border-2 border-dashed border-stone-200 text-center text-xs font-bold text-stone-500 space-y-1.5">
         <img src="${dgTab === "archived" ? "./assets/images/icons/icon_cot_bag.webp" : ASSETS.iconModalBook}" alt="副本列表" decoding="sync" class="w-16 h-16 mx-auto object-contain drop-shadow-sm" />
         <div>${dgTab === "archived" ? "目前沒有已封存的副本喔！" : "這個分類還沒有專屬副本！點上方「📷 拍照建副本」或「☁️ 挑選雲端」吧！"}</div>
       </div>`
    : list.map(d => `
        <div class="p-3 rounded-2xl border-2 ${dgTab === "archived" ? "border-stone-200 bg-stone-50/70" : "border-fuchsia-200 bg-white"} shadow-xs flex items-center justify-between gap-2">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">${escapeHtmlSafe(d.subject)}</span>
              <span class="text-sm font-black text-fuchsia-900">${escapeHtmlSafe(d.title)}</span>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-100 text-pink-700">${escapeHtmlSafe(d.grade || CLOUD_GRADE)}・${d.questions.length}題</span>
              ${d.perfect ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FDECC8] border border-[#E5B85B] text-[#7A4A0A]">⭐ 滿分</span>` : (d.cleared ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3]">✓ 已通關</span>` : `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D] border border-[#EA9AA8]">🔥 首通+40⭐</span>`)}
            </div>
            <div class="text-[11px] font-bold text-stone-500 mt-1">建立於 ${escapeHtmlSafe(d.createdAt || "本機")} ｜ 已挑戰 ${d.plays || 0} 次</div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${dgTab === "archived" ? `
              <button data-rest-dg="${escapeHtmlSafe(d.id)}" class="dg-rest-btn sanrio-btn px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 font-black text-xs whitespace-nowrap">📤 還原</button>
              <button data-del-dg="${escapeHtmlSafe(d.id)}" class="dg-del-btn sanrio-btn px-2 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 font-black text-xs" title="永久刪除">🗑️</button>
            ` : `
              <button data-play-dg="${escapeHtmlSafe(d.id)}" class="dg-play-btn sanrio-btn px-3 py-1.5 rounded-xl bg-[#F7DCF8] hover:bg-[#F7DCF8] text-[#6D2275] font-black text-xs whitespace-nowrap border border-[#DC9EE0]">⚔️ 開戰</button>
              <button data-del-dg="${escapeHtmlSafe(d.id)}" class="dg-del-btn sanrio-btn px-2 py-1.5 rounded-xl bg-stone-100 hover:bg-rose-100 text-stone-500 hover:text-rose-600 font-black text-xs" title="管理刪除">🗑️</button>
            `}
          </div>
        </div>
      `).join("");

  showModal("📜 AI 拍照專屬副本館", `
    <div class="space-y-2.5">
      <div class="grid grid-cols-2 gap-2">
        <button id="btn-dg-new" class="sanrio-btn py-2.5 px-2.5 rounded-2xl bg-gradient-to-r from-[#F7DCF8] to-[#F5C5D9] text-[#6D2275] font-black text-xs sm:text-sm shadow-sm border border-[#DC9EE0]">📷 拍照建副本</button>
        <button id="btn-dg-sync" class="sanrio-btn py-2.5 px-2.5 rounded-2xl border-2 border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-900 font-black text-xs sm:text-sm">☁️ 挑選雲端副本</button>
      </div>
      <div class="flex items-center justify-between gap-1.5">
        <div class="grid grid-cols-2 gap-1.5 flex-1">
          <button id="dg-tab-act" class="py-1.5 rounded-xl text-xs font-black border-2 ${dgTab === "active" ? "bg-[#F7DCF8] text-[#6D2275] border-[#DC9EE0]" : "bg-white text-stone-600 border-stone-200"}">📜 進行中 (${activeCount})</button>
          <button id="dg-tab-arc" class="py-1.5 rounded-xl text-xs font-black border-2 ${dgTab === "archived" ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-white text-stone-600 border-stone-200"}">📦 已封存 (${archCount})</button>
        </div>
        <button id="dg-grade-tog" class="shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-black border-2 ${showAllGrades ? "bg-[#E2E7FF] text-[#28357A] border-[#96A2EA]" : "bg-indigo-50 text-indigo-800 border-indigo-200"}">${showAllGrades ? "全部年級" : getGradeMeta(CLOUD_GRADE).short}</button>
      </div>
      <div class="flex flex-wrap gap-1">
        ${subjTabs.map(s => `<button data-dg-s="${s}" class="dg-subj-btn px-2.5 py-1 rounded-full text-[11px] font-black border ${dgSubj === s ? "bg-[#FCE1EC] text-[#7D2B4C] border-[#E5A7BE]" : "bg-white text-stone-600 border-stone-200 hover:bg-pink-50"}">${s}</button>`).join("")}
      </div>
      <div class="space-y-2">${listHtml}</div>
    </div>
  `, false, { backTo: "special" });

  document.getElementById("btn-dg-new").addEventListener("click", () => { SFX.click(); openDungeonCreator(); });
  document.getElementById("btn-dg-sync").addEventListener("click", () => { SFX.click(); openCloudDungeonPicker(); });
  document.getElementById("dg-tab-act").addEventListener("click", () => { SFX.click(); openDungeonHub("active", dgSubj, showAllGrades); });
  document.getElementById("dg-tab-arc").addEventListener("click", () => { SFX.click(); openDungeonHub("archived", dgSubj, showAllGrades); });
  document.getElementById("dg-grade-tog").addEventListener("click", () => { SFX.click(); openDungeonHub(dgTab, dgSubj, !showAllGrades); });
  document.querySelectorAll(".dg-subj-btn").forEach(b => b.addEventListener("click", () => { SFX.click(); openDungeonHub(dgTab, b.dataset.dgS, showAllGrades); }));
  document.querySelectorAll(".dg-play-btn").forEach(btn => {
    btn.addEventListener("click", () => { SFX.click(); closeModal(true); startDungeonBattle(btn.dataset.playDg); });
  });
  document.querySelectorAll(".dg-rest-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const dg = (state.dungeons || []).find(x => x.id === btn.dataset.restDg);
      if (dg) { dg.archived = false; saveState(); openDungeonHub(dgTab, dgSubj, showAllGrades); }
    });
  });
  document.querySelectorAll(".dg-del-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const id = btn.dataset.delDg;
      const dg = (state.dungeons || []).find(x => x.id === id);
      if (!dg) return;
      const openDelConfirm = () => {
        showModal("🗑️ 管理副本", `
          <div class="text-center space-y-3 py-1">
            <div class="text-sm font-black text-stone-800">要如何處理「${escapeHtmlSafe(dg.title)}」？</div>
            <div class="space-y-2">
              ${!dg.archived ? `<button id="dgd-arch" class="sanrio-btn w-full py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-900 font-black text-sm">📦 暫時封存（隨時可從已封存還原）</button>` : ""}
              <button id="dgd-perm" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#FDE2E6] hover:bg-[#FDE2E6] text-[#8E2D3D] font-black text-sm border border-[#EA9AA8]">🗑️ 永久刪除此本機副本</button>
              <button id="dgd-cancel" class="sanrio-btn w-full py-2 rounded-2xl bg-stone-100 text-stone-600 font-black text-xs">取消返回</button>
            </div>
          </div>
        `, false, { backTo: "dungeon" });
        const aBtn = document.getElementById("dgd-arch");
        if (aBtn) aBtn.addEventListener("click", () => { SFX.click(); dg.archived = true; saveState(); openDungeonHub(dgTab, dgSubj, showAllGrades); });
        document.getElementById("dgd-perm").addEventListener("click", () => {
          SFX.click();
          state.dungeons = (state.dungeons || []).filter(x => x.id !== id);
          saveState();
          openDungeonHub(dgTab, dgSubj, showAllGrades);
        });
        document.getElementById("dgd-cancel").addEventListener("click", () => { SFX.click(); openDungeonHub(dgTab, dgSubj, showAllGrades); });
      };
      if (isParentLocked()) openParentPinPrompt(openDelConfirm, "unlock");
      else openDelConfirm();
    });
  });
}

function openDungeonCreator() {
  showModal("📸 建立課本／練習卷專屬副本", `
    <div class="space-y-3 text-left">
      <div class="space-y-2 p-3 rounded-2xl bg-fuchsia-50/80 border-2 border-fuchsia-200">
        <div class="text-xs font-black text-fuchsia-900">✨ 軌一：直接拍照由 AI 自動生成（需於 Apps Script 設定免費 Gemini API Key）</div>
        <input id="dg-title-input" type="text" placeholder="副本名稱（例：四上第二次月考自然）" class="w-full px-3 py-2 rounded-xl border border-fuchsia-300 bg-white text-xs font-bold" />
        <div class="grid grid-cols-2 gap-2">
          <select id="dg-mode-sel" class="px-2.5 py-2 rounded-xl border border-fuchsia-300 bg-white text-xs font-bold">
            <option value="textbook">📖 課本重點出四選一</option>
            <option value="exam_wrong">📝 專攻練習卷難題重溫</option>
          </select>
          <select id="dg-count-sel" class="px-2.5 py-2 rounded-xl border border-fuchsia-300 bg-white text-xs font-bold">
            <option value="6">出 6 題（快刷）</option>
            <option value="8" selected>出 8 題（標準）</option>
            <option value="12">出 12 題（特訓）</option>
          </select>
        </div>
        <input id="dg-photo-input" type="file" accept="image/*" multiple class="block w-full text-xs text-stone-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:bg-fuchsia-500 file:text-white file:font-black" />
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-stone-50 border border-stone-200 text-[11px] font-black mb-2">
            <span class="text-stone-600 shrink-0">AI 模式：</span>
            <div class="grid grid-cols-2 gap-1.5 flex-1">
              <label class="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white border border-fuchsia-300 text-fuchsia-900 cursor-pointer"><input type="radio" name="dg-ai-q" value="fast" checked class="accent-fuchsia-500" />⚡ 標準(約10秒)</label>
              <label class="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white border border-purple-300 text-purple-900 cursor-pointer"><input type="radio" name="dg-ai-q" value="precise" class="accent-purple-500" />🧠 深度驗算(數學)</label>
            </div>
          </div>
          <button id="btn-dg-ai-gen" class="sanrio-btn w-full py-2.5 rounded-xl bg-[#F7DCF8] hover:bg-[#F7DCF8] text-[#6D2275] font-black text-xs border border-[#DC9EE0]">🤖 拍照送給 AI 自動轉題庫</button>
        <div id="dg-ai-status" class="text-xs font-bold text-fuchsia-800 hidden"></div>
      </div>

      <div class="space-y-2 p-3 rounded-2xl bg-amber-50/80 border-2 border-amber-200">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-black text-amber-900">📋 軌二：免費零 API Key（貼上 Gemini 產生的 JSON）</span>
          <button id="btn-dg-copy-prompt" class="sanrio-btn px-2.5 py-1 rounded-lg bg-[#FDECC8] border border-[#E5B85B] text-[#7A4A0A] font-black text-[11px] whitespace-nowrap">📋 複製出題咒語</button>
        </div>
        <textarea id="dg-json-input" rows="4" placeholder='將 Gemini 產生的 JSON 貼在這裡：[{"q":"...","opts":["A","B","C","D"],"ans":0,"hint":"...","explain":"..."}]' class="w-full p-2.5 rounded-xl border border-amber-300 bg-white text-[11px] font-mono"></textarea>
        <button id="btn-dg-parse-json" class="sanrio-btn w-full py-2 rounded-xl bg-[#FDECC8] hover:bg-[#FDECC8] text-[#7A4A0A] font-black text-xs border border-[#E5B85B]">✅ 解析並進入家長快篩預覽</button>
        <div id="dg-json-status" class="text-xs font-bold text-rose-600 hidden"></div>
      </div>

      <button id="btn-dg-create-back" class="sanrio-btn w-full py-2 rounded-2xl bg-stone-100 text-stone-700 font-black text-xs">返回副本館</button>
    </div>
  `, false, { backTo: "dungeon" });

  document.getElementById("btn-dg-create-back").addEventListener("click", () => { SFX.click(); openDungeonHub(); });
  document.getElementById("btn-dg-copy-prompt").addEventListener("click", () => {
    SFX.click();
    const st = document.getElementById("dg-json-status");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(AI_DUNGEON_PROMPT_TEMPLATE).then(() => {
        st.className = "text-xs font-bold text-emerald-700";
        st.textContent = "✅ 已複製出題咒語！請貼到 Gemini App 並附上課本／練習卷照片。";
      });
    } else {
      st.className = "text-xs font-bold text-amber-800";
      st.textContent = "💡 請手動複製咒語使用。";
    }
  });

  document.getElementById("btn-dg-parse-json").addEventListener("click", () => {
    SFX.click();
    const st = document.getElementById("dg-json-status");
    try {
      const qs = parseDungeonQuestionsJson(document.getElementById("dg-json-input").value);
      const title = (document.getElementById("dg-title-input").value || "").trim() || `${getGradeMeta(CLOUD_GRADE).short}專屬練習副本`;
      openDungeonPreview({ title, grade: CLOUD_GRADE, questions: qs });
    } catch (e) {
      st.className = "text-xs font-bold text-rose-600";
      st.textContent = "❌ 解析失敗：" + e.message;
    }
  });

  document.getElementById("btn-dg-ai-gen").addEventListener("click", async () => {
    SFX.click();
    const st = document.getElementById("dg-ai-status");
    const files = Array.from(document.getElementById("dg-photo-input").files || []).slice(0, 3);
    if (files.length === 0) {
      st.className = "text-xs font-bold text-rose-600";
      st.textContent = "請先拍照或選擇 1～3 張課本／練習卷照片喔！";
      return;
    }
    st.className = "text-xs font-bold text-fuchsia-800";
    const dgQualEl = document.querySelector('input[name="dg-ai-q"]:checked');
    const aiQuality = dgQualEl ? dgQualEl.value : "fast";
    st.textContent = aiQuality === "precise"
      ? `🧠 正在深度思考驗算並出題（適合數學難題，約 15～25 秒）...`
      : `⚡ 正在壓縮 ${files.length} 張照片並請 AI 出題中（約 10～16 秒）...`;
    if (typeof cloudSession === "object" && cloudSession && cloudSession.aiAllowed === false) {
      st.className = "text-xs font-bold text-amber-800";
      st.textContent = "🔒 目前為純存檔通行碼，未開放 AI 拍照出題功能（可使用免費貼上 JSON 匯入喔！）";
      return;
    }
    try {
      const images = [];
      for (const f of files) images.push(await compressImageToBase64(f));
      const title = (document.getElementById("dg-title-input").value || "").trim() || `${getGradeMeta(CLOUD_GRADE).short}拍照特訓副本`;
      const res = await cloudRequest({
        action: "generateDungeon",
        grade: CLOUD_GRADE,
        title,
        mode: document.getElementById("dg-mode-sel").value,
        count: Number(document.getElementById("dg-count-sel").value || 8),
        aiQuality,
        images
      });
      if (!res || !res.ok || !Array.isArray(res.questions) || res.questions.length === 0) {
        throw new Error((res && res.error) ? res.error : "AI 尚未回傳題目，請確認 Apps Script 已設定 GEMINI_API_KEY");
      }
      openDungeonPreview({ title, grade: CLOUD_GRADE, questions: res.questions });
    } catch (e) {
      st.className = "text-xs font-bold text-rose-600";
      st.textContent = "❌ " + e.message;
    }
  });
}

function openDungeonPreview(draft) {
  const renderPrev = () => {
    const rows = draft.questions.map((q, idx) => `
      <div class="p-2.5 rounded-2xl bg-white border border-pink-200 space-y-1.5 text-left">
        <div class="flex items-start justify-between gap-2">
          <span class="text-xs font-black text-stone-800">${idx + 1}. ${escapeHtmlSafe(q.q)}</span>
          <button data-rm-q="${idx}" class="dg-rm-q px-2 py-0.5 rounded-lg bg-rose-100 text-rose-700 font-black text-[11px] shrink-0">刪除</button>
        </div>
        <div class="grid grid-cols-2 gap-1 text-[11px]">
          ${(Array.isArray(q.opts) ? q.opts : []).map((o, oi) => `
            <button data-fix-q="${idx}" data-fix-a="${oi}" class="dg-fix-ans text-left px-2 py-1 rounded-lg border ${oi === q.ans ? "border-emerald-400 bg-emerald-50 text-emerald-800 font-black" : "border-stone-200 bg-stone-50 text-stone-600"}">
              ${["A","B","C","D"][oi]}. ${escapeHtmlSafe(o)} ${oi === q.ans ? "✓" : ""}
            </button>
          `).join("")}
        </div>
      </div>
    `).join("");

    showModal(`✅ 家長快篩預覽（共 ${draft.questions.length} 題）`, `
      <div class="space-y-3">
        <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-bold">
          副本名稱：${escapeHtmlSafe(draft.title)}（點選項可直接切換正解，不適合的題目可按「刪除」）
        </div>
        <div class="space-y-2">${rows}</div>
        <div id="dg-pub-msg" class="text-center text-xs font-bold text-fuchsia-700 hidden"></div>
        <div class="flex gap-2">
          <button id="btn-dg-publish" ${draft.questions.length === 0 ? "disabled" : ""} class="sanrio-btn flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-[#D6F3E6] to-[#D6F3E6] text-[#16543E] font-black text-sm shadow-md border border-[#79C7A6]">🚀 發布到孩子副本館</button>
          <button id="btn-dg-prev-cancel" class="sanrio-btn px-4 py-2.5 rounded-2xl bg-stone-100 text-stone-700 font-black text-xs">返回</button>
        </div>
      </div>
    `, false, { backTo: "dungeon" });

    document.querySelectorAll(".dg-rm-q").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.click();
        draft.questions.splice(Number(btn.dataset.rmQ), 1);
        renderPrev();
      });
    });
    document.querySelectorAll(".dg-fix-ans").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.click();
        const qi = Number(btn.dataset.fixQ), ai = Number(btn.dataset.fixA);
        draft.questions[qi].ans = ai;
        renderPrev();
      });
    });
    document.getElementById("btn-dg-prev-cancel").addEventListener("click", () => { SFX.click(); openDungeonCreator(); });
    document.getElementById("btn-dg-publish").addEventListener("click", async (ev) => {
      const pubBtn = ev.currentTarget;
      if (pubBtn && pubBtn.disabled) return;
      if (pubBtn) pubBtn.disabled = true;
      SFX.click();
      const id = "dg_" + Date.now();
      const nowStr = new Date().toISOString().slice(0, 10);
      const record = {
        id,
        title: draft.title,
        grade: draft.grade || CLOUD_GRADE,
        createdAt: nowStr,
        cleared: false,
        perfect: false,
        plays: 0,
        archived: false,
        questions: draft.questions
      };
      if (!Array.isArray(state.dungeons)) state.dungeons = [];
      state.dungeons.unshift(record);
      saveState();
      const msg = document.getElementById("dg-pub-msg");
      msg.classList.remove("hidden");
      msg.textContent = "☁️ 已儲存本機並嘗試同步至雲端試算表...";
      try {
        await cloudRequest({ action: "saveDungeon", dungeon: record });
      } catch (e) {}
      setTimeout(() => openDungeonHub(), 500);
    });
  };
  renderPrev();
}

function startDungeonBattle(dungeonId) {
  const dg = (state.dungeons || []).find(x => x.id === dungeonId);
  if (!dg || !Array.isArray(dg.questions) || dg.questions.length === 0) return;
  const selectedQs = shuffle([...dg.questions]).map(prepareQuestion);
  const tb = getTreasureBonuses();
  const cb = getCollectionBonuses();
  const initSh = 3 + cb.startShieldBonus;
  const fakeStage = {
    id: dg.id,
    world: 3,
    tier: "elite",
    subject: "專屬副本",
    name: `📜 ${dg.title}`,
    short: dg.title,
    monsterName: "特訓大魔王",
    monsterImg: ASSETS.boss1,
    isBoss: true
  };
  battle = {
    mode: "dungeon",
    dungeonId: dg.id,
    subjectDmgMult: tb.dmgMult || 1,
    stage: fakeStage,
    questions: selectedQs,
    qIndex: 0,
    monsterMaxHp: selectedQs.length * 100,
    monsterHp: selectedQs.length * 100,
    baseMaxShields: initSh,
    shields: initSh,
    wrongCount: 0,
    combo: 0,
    answered: false,
    ultThreshold: tb.ultThreshold || 4,
    usedFiftyThisQ: 0,
    fiftyLeft: tb.fiftyUses,
    healLeft: Math.max(1, tb.healUses) + cb.healSkillBonus,
    hintLeft: 1 + (tb.freeHintUses || 0) + cb.hintBonus + Math.ceil(((state.training && state.training.hintLv) || 0) / 2), hintCountedThisBattle: 0, hintOpenedAt: 0,
    doubleStarActive: false,
    luckyQIdx: selectedQs.length >= 3 ? (1 + Math.floor(Math.random() * (selectedQs.length - 2))) : -1,
    luckyPrizeType: Math.random() < 0.55 ? "stars" : "egg",
    confidentUsed: false,
    confidentActive: false,
    bonusStars: 0,
    bonusEgg: 0,
    bonusBond: 0,
    bonusLogs: []
  };
  const hdr = document.getElementById("main-header");
  if (hdr) hdr.classList.add("hidden"); const _tb = document.getElementById("top-brand-bar"); if (_tb) _tb.classList.add("hidden"); const _st = document.getElementById("btn-scroll-top"); if (_st) _st.classList.add("hidden");
  document.getElementById("view-map").classList.add("hidden");
  document.getElementById("view-battle").classList.remove("hidden");
  openBattleView();
}


// ====== 12-STEP ACADEMIC HONOR PASS & THEME WARDROBE (5 階免費 + 7 階資格訂製 = 11,500 ⭐ + 放大預覽) ======
const HONOR_PASS_TIERS = [
  { step: 1,  req: 10,  cost: 0,    id: "h_academy",  theme: "🎓 學院風",         type: "skin",  skinKey: "academy",  title: "雙犬學院風限定造型",   desc: "首頁、小屋、戰鬥與大富翁同步換上可愛學院風！" },
  { step: 2,  req: 20,  cost: 0,    id: "h_sports",   theme: "🏀 運動風",         type: "art",   imgKey: "honor_art_sports", title: "《雙犬活力運動會》掛畫", desc: "限量小屋掛畫 ＋「活力健將」榮譽稱號！" },
  { step: 3,  req: 30,  cost: 1200, id: "h_beach",    theme: "🏖️ 海灘風",         type: "skin",  skinKey: "beach",    title: "雙犬夏日海灘限定造型", desc: "草帽、星星墨鏡與鳳梨泳圈登場！【持有即生效】星星 +2%（集齊 4 套訂製造型，每日知識 7 折抽 +1 次）！" },
  { step: 4,  req: 42,  cost: 1000, id: "h_dessert",  theme: "🍰 甜點主廚風",     type: "furn",  imgKey: "honor_furn_dessert", title: "焦糖布丁甜點櫃", desc: "非賣品榮譽家具（訂製後可擺小屋，永久 +3% 經驗）！" },
  { step: 5,  req: 55,  cost: 1800, id: "h_space",    theme: "🚀 星際探險風",     type: "skin",  skinKey: "space",    title: "雙犬星際探險限定造型", desc: "太空裝、星光披風與火箭背包出擊！【持有即生效】星星 +2%（集齊 4 套訂製造型，每日知識 7 折抽 +1 次）！" },
  { step: 6,  req: 68,  cost: 0,    id: "h_royal",    theme: "👑 皇家慶典風",     type: "art",   imgKey: "honor_art_royal", title: "《星光城堡加冕典禮》夢幻掛畫", desc: "夢幻限量掛畫 ＋「👑 皇家知識騎士」稱號！" },
  { step: 7,  req: 80,  cost: 2000, id: "h_yukata",   theme: "🏮 日式和風祭典",   type: "skin",  skinKey: "yukata",   title: "雙犬和風祭典法被造型", desc: "和風祭典法被、海浪紋腰帶與鈴鐺頭帶超萌登場！【持有即生效】星星 +2%（集齊 4 套訂製造型，每日知識 7 折抽 +1 次）！" },
  { step: 8,  req: 92,  cost: 2500, id: "h_pajama",   theme: "💤 雲朵睡衣派對",   type: "bg",    imgKey: "honor_bg_pajama", title: "星夜雲朵睡衣小屋背景", desc: "非賣品夜景小屋背景（訂製永久 +5% 經驗）！" },
  { step: 9,  req: 104, cost: 0,    id: "h_detective",theme: "🔍 格紋名偵探",     type: "badge", title: "星光大偵探榮譽徽章",   desc: "永久被動：雙星合體星光威力 +10！" },
  { step: 10, req: 115, cost: 2200, id: "h_camping",  theme: "🏕️ 森林露營探險",   type: "skin",  skinKey: "camping",  title: "雙犬森林露營限定造型", desc: "探險帽、小提燈與望遠鏡整裝出發！【持有即生效】星星 +2%（集齊 4 套訂製造型，每日知識 7 折抽 +1 次）！" },
  { step: 11, req: 125, cost: 800,  id: "h_concert",  theme: "🎸 閃耀偶像音樂祭", type: "art",   imgKey: "honor_art_concert", title: "《雙犬星光演唱會》夢幻掛畫", desc: "夢幻限量掛畫 ＋ 答題連對音符閃耀祝福！" },
  { step: 12, req: 135, cost: 0,    id: "h_festival", theme: "✨🌌 星夜奇蹟披風", type: "skin",  skinKey: "festival", title: "終極星夜奇蹟披風限定造型", desc: "單學年 45 關全三星制霸終極免費榮耀！換上星光漸層披風與星星蝴蝶結！" }
];

(function bustUpdatedHonorSkinCache() {
  if (typeof ASSETS === "undefined" || !ASSETS) return;
  ["skin_festival_purin", "skin_festival_pochacco", "skin_festival_cinnamon",
   "skin_yukata_purin", "skin_yukata_pochacco", "skin_yukata_cinnamon"].forEach(k => {
    const u = ASSETS[k];
    if (typeof u === "string" && u && !u.includes("v=6.13.2")) {
      ASSETS[k] = u + (u.includes("?") ? "&" : "?") + "v=6.13.2";
    }
  });
})();

function getHeroSkinImg(heroId, skinKey) {
  if (!skinKey || skinKey === "default") return HEROES[heroId].img;
  const k = `skin_${skinKey}_${heroId}`;
  return ASSETS[k] || HEROES[heroId].img;
}

function computeEffectiveHonorStars() {
  const majNum = getGradeMeta(state.majorGrade || CLOUD_GRADE).num;
  let totalStars = 0;
  const gd = state.gradeData || {};
  GRADE_CATALOG.forEach(g => {
    if (g.num < majNum) return;
    const b = (g.code === CLOUD_GRADE)
      ? { clearedStages: state.clearedStages || [], stageMastery: state.stageMastery || {} }
      : (gd[g.code] || { clearedStages: [], stageMastery: {} });
    const clearedSet = new Set(b.clearedStages || []);
    const mast = b.stageMastery || {};
    const allIds = new Set([...clearedSet, ...Object.keys(mast)]);
    allIds.forEach(sid => {
      const cnt = Array.isArray(mast[sid]) ? mast[sid].length : 0;
      let stTotal = 40;
      if (g.code === CLOUD_GRADE) {
        const stObj = STAGES.find(x => x.id === sid);
        if (stObj && Array.isArray(stObj.questions) && stObj.questions.length > 0) stTotal = stObj.questions.length;
      }
      const t2 = Math.max(4, Math.min(15, Math.ceil(stTotal * 0.5)));
      const t3 = Math.max(6, Math.min(30, Math.ceil(stTotal * 0.85)));
      const s = cnt >= t3 ? 3 : (cnt >= t2 ? 2 : ((clearedSet.has(sid) || cnt >= 6) ? 1 : 0));
      totalStars += s;
    });
  });
  return totalStars;
}

function syncHonorUnlocks() {
  const eff = computeEffectiveHonorStars();
  if (!Array.isArray(state.unlockedHonorTiers)) state.unlockedHonorTiers = [];
  if (!Array.isArray(state.ownedHonorItems)) state.ownedHonorItems = [];
  let newly = [];
  HONOR_PASS_TIERS.forEach(t => {
    if (eff >= t.req && !state.unlockedHonorTiers.includes(t.id)) {
      state.unlockedHonorTiers.push(t.id);
      newly.push(t);
    }
    if (state.unlockedHonorTiers.includes(t.id) && t.cost === 0 && !state.ownedHonorItems.includes(t.id)) {
      state.ownedHonorItems.push(t.id);
    }
  });
  const nextTier = HONOR_PASS_TIERS.find(t => !state.unlockedHonorTiers.includes(t.id));
  const titleEl = document.getElementById("honor-home-title");
  const barEl = document.getElementById("honor-home-bar");
  const subEl = document.getElementById("honor-home-sub");
  if (titleEl) {
    const rawThemeTxt = nextTier ? `${nextTier.theme}` : `👑 全造型已解鎖`;
    titleEl.innerHTML = (typeof renderWatercolorTextHtml === "function")
      ? renderWatercolorTextHtml(rawThemeTxt, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")
      : rawThemeTxt;
  }
  if (barEl) {
    const pctH = nextTier ? Math.min(100, Math.round((eff / Math.max(1, nextTier.req)) * 100)) : 100;
    barEl.style.width = `${pctH}%`;
  }
  if (subEl) {
    const needS = nextTier ? Math.max(0, nextTier.req - eff) : 0;
    subEl.textContent = nextTier
      ? (needS > 0 ? `差 ${needS} ★` : `可解鎖！`)
      : `自由換裝`;
  }
  return { eff, newly, nextTier };
}

function getSpecialFullQuotaLeft() {
  const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  if (!state.dailySpecialPlays || state.dailySpecialPlays.date !== today) {
    state.dailySpecialPlays = { date: today, count: 0 };
  }
  return Math.max(0, 3 - (state.dailySpecialPlays.count || 0));
}

function applySpecialQuotaStars(rawStars) {
  const left = getSpecialFullQuotaLeft();
  state.dailySpecialPlays.count = (state.dailySpecialPlays.count || 0) + 1;
  if (typeof recordSpecialPlayProgress === "function") recordSpecialPlayProgress("special", 0);
  return left > 0 ? rawStars : Math.max(2, Math.round(rawStars * 0.2));
}

function openHonorPreview(tierId) {
  const t = HONOR_PASS_TIERS.find(x => x.id === tierId);
  if (!t) return;
  let visualHtml = `<div class="py-2 flex justify-center"><img src="${ASSETS.iconModalInspect}" alt="獎勵預覽" loading="lazy" decoding="async" class="w-20 h-20 object-contain drop-shadow-sm" /></div>`;
  if (t.type === "skin") {
    const showCinnPrev = !!(state && state.cinnamonUnlocked);
    visualHtml = `
      <div class="grid ${showCinnPrev ? "grid-cols-3 gap-2 p-3" : "grid-cols-2 gap-3 p-4"} rounded-2xl bg-gradient-to-b from-pink-50 to-amber-50 border-2 border-pink-200">
        <div class="text-center"><img src="${ASSETS["skin_" + t.skinKey + "_purin"]}" class="${showCinnPrev ? "w-24 h-24" : "w-32 h-32"} mx-auto object-contain drop-shadow" /><div class="text-xs font-black text-amber-800 mt-1">🍮 布丁狗</div></div>
        <div class="text-center"><img src="${ASSETS["skin_" + t.skinKey + "_pochacco"]}" class="${showCinnPrev ? "w-24 h-24" : "w-32 h-32"} mx-auto object-contain drop-shadow" /><div class="text-xs font-black text-sky-800 mt-1">🐾 帕恰狗</div></div>
        ${showCinnPrev ? `<div class="text-center"><img src="${ASSETS["skin_" + t.skinKey + "_cinnamon"]}" class="w-24 h-24 mx-auto object-contain drop-shadow" /><div class="text-xs font-black text-cyan-800 mt-1">☁️ 大耳狗</div></div>` : ""}
      </div>`;
  } else if (t.imgKey && ASSETS[t.imgKey]) {
    visualHtml = `<img src="${ASSETS[t.imgKey]}" class="w-full max-h-64 object-contain rounded-2xl border-2 border-pink-200 bg-white shadow-sm" />`;
  }
  showModal(`👁️ 預覽｜${t.theme}`, (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="space-y-3 text-center">
      ${visualHtml}
      <div class="text-base font-black text-pink-800">${formatSquadText(t.title)}</div>
      <p class="text-xs text-stone-600 leading-relaxed">${t.desc}</p>
      <div class="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
        解鎖條件：有效主線星達 ${t.req} ★ ｜ ${t.cost === 0 ? "🎁 達標免費領取" : `✨ 達標後 ${t.cost.toLocaleString()} ⭐ 訂製`}
      </div>
      <div><button id="btn-hprev-back" class="sanrio-btn px-6 py-2 rounded-2xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] font-black text-sm">返回榮譽＆造型衣櫃</button></div>
    </div>
  `), false, { closeLabel: "← 衣櫃", hideFontBtn: true, onClose: () => openHonorPassModal() });
  document.getElementById("btn-hprev-back").addEventListener("click", () => { SFX.click(); openHonorPassModal(); });
}

function openHonorPassModal() {
  const { eff, nextTier } = syncHonorUnlocks();
  const unlocked = new Set(state.unlockedHonorTiers || []);
  const owned = new Set(state.ownedHonorItems || []);
  const activeSk = state.activeSkin || "default";
  const skinTiers = HONOR_PASS_TIERS.filter(t => t.type === "skin");

  const hasCinnHonor = !!(state && state.cinnamonUnlocked);
  const wThumbCls = hasCinnHonor ? "h-9 w-9 object-contain" : "h-11 w-11 object-contain";
  const wardrobeHtml = `
    <div class="p-3 rounded-2xl bg-pink-50/80 border-2 border-pink-200 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-black text-pink-900">👗 ${hasCinnHonor ? "三犬" : "雙犬"}主題造型衣櫃</span>
        <span class="text-[11px] font-black text-amber-800 whitespace-nowrap">目前 ⭐ ${(state.stars || 0).toLocaleString()}</span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button data-pick-skin="default" class="skin-pick-btn sanrio-btn p-2 rounded-xl border-2 text-center ${activeSk === "default" ? "border-pink-500 bg-white ring-2 ring-pink-200" : "border-stone-200 bg-white/80"}">
          <div class="flex justify-center gap-0.5 h-12 items-center">
            <img src="${ASSETS.purin}" class="${wThumbCls}" />
            <img src="${ASSETS.pochacco}" class="${wThumbCls}" />
            ${hasCinnHonor ? `<img src="${ASSETS.cinnamon}" class="${wThumbCls}" />` : ""}
          </div>
          <div class="text-[11px] font-black text-stone-800 mt-1">⭐ 預設冒險裝</div>
        </button>
        ${skinTiers.map(t => {
          const hasItem = owned.has(t.id);
          const isEq = activeSk === t.skinKey;
          return `
            <button data-pick-skin="${t.skinKey}" ${hasItem ? "" : "disabled"} class="skin-pick-btn sanrio-btn p-2 rounded-xl border-2 text-center ${isEq ? "border-pink-500 bg-white ring-2 ring-pink-200" : (hasItem ? "border-amber-300 bg-white hover:bg-amber-50" : "border-stone-200 bg-stone-100/80 opacity-65")}">
              <div class="flex justify-center gap-0.5 h-12 items-center ${hasItem ? "" : "grayscale contrast-50 opacity-55"}">
                <img src="${ASSETS["skin_" + t.skinKey + "_purin"]}" class="${wThumbCls}" />
                <img src="${ASSETS["skin_" + t.skinKey + "_pochacco"]}" class="${wThumbCls}" />
                ${hasCinnHonor ? `<img src="${ASSETS["skin_" + t.skinKey + "_cinnamon"]}" class="${wThumbCls}" />` : ""}
              </div>
              <div class="text-[11px] font-black ${hasItem ? "text-pink-900" : "text-stone-500"} mt-1 truncate">${t.theme}</div>
              <div class="text-[10px] font-bold ${isEq ? "text-pink-600" : (hasItem ? "text-emerald-600" : "text-stone-400")}">${isEq ? "✓ 穿著中" : (hasItem ? "點擊換裝" : (unlocked.has(t.id) ? `待訂製 ${t.cost}⭐` : `需 ${t.req} ★`))}</div>
            </button>
          `;
        }).join("")}
      </div>
    </div>
  `;

  const roadmapHtml = HONOR_PASS_TIERS.map(t => {
    const isQual = unlocked.has(t.id);
    const hasItem = owned.has(t.id);
    let actionBtn = `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-200 text-stone-600 whitespace-nowrap">🔒 ${t.req}★</span>`;
    if (isQual && !hasItem && t.cost > 0) {
      const canBuy = (state.stars || 0) >= t.cost;
      actionBtn = `<button data-craft-honor="${t.id}" class="honor-craft-btn sanrio-btn px-2.5 py-1 rounded-xl ${canBuy ? "bg-[#FDECC8] hover:bg-[#FDECC8] text-[#7A4A0A]" : "bg-stone-200 text-stone-500"} font-black text-[11px] whitespace-nowrap">✨ ${t.cost}⭐ 訂製</button>`;
    } else if (hasItem) {
      if (t.type === "skin") {
        const isEq = activeSk === t.skinKey;
        actionBtn = `<button data-pick-skin="${t.skinKey}" class="skin-pick-btn sanrio-btn px-2.5 py-1 rounded-xl ${isEq ? "bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3]" : "bg-[#FAD9E6] text-[#7A1F42]"} font-black text-[11px] whitespace-nowrap">${isEq ? "✓ 穿著中" : "👗 換裝"}</button>`;
      } else if (t.type === "art") {
        const curHArt = resolveWallArtObj(state.wallArt);
        const isHung = !!(curHArt && (curHArt.id === t.imgKey || curHArt.img === ASSETS[t.imgKey]));
        actionBtn = `<button data-hang-art="${t.imgKey}" class="honor-hang-btn sanrio-btn px-2.5 py-1 rounded-xl ${isHung ? "bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3]" : "bg-[#FDECC8] text-[#7A4A0A]"} font-black text-[11px] whitespace-nowrap">${isHung ? "✓ 已掛小屋" : "🖼️ 掛小屋"}</button>`;
      } else if (t.type === "bg") {
        const isUsed = (state.activeBg || "bg_default") === "bg_pajama";
        actionBtn = `<button id="btn-use-pajama-bg" class="sanrio-btn px-2.5 py-1 rounded-xl ${isUsed ? "bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3]" : "bg-[#EAE0FA] text-[#4C2A78]"} font-black text-[11px] whitespace-nowrap">${isUsed ? "✓ 使用中" : "🏡 套用夜景"}</button>`;
      } else {
        actionBtn = `<span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3] whitespace-nowrap">✓ 已擁有</span>`;
      }
    }
    return `
      <div class="p-2.5 rounded-2xl border-2 ${hasItem ? "border-emerald-300 bg-white" : (isQual ? "border-amber-300 bg-amber-50/40" : "border-stone-200 bg-stone-50/70")} space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0 flex-1">
            <div class="px-2 py-1 rounded-xl ${isQual ? "bg-amber-100 text-amber-800" : "bg-stone-200 text-stone-600"} font-black text-[11px] flex items-center justify-center shrink-0">${t.req}★</div>
            <div class="text-xs font-black ${isQual ? "text-stone-900" : "text-stone-600"} leading-snug">${t.theme}｜${formatSquadText(t.title)}</div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button data-prev-honor="${t.id}" class="honor-prev-btn sanrio-btn px-2 py-1 rounded-xl bg-sky-100 text-sky-800 font-black text-[11px]" title="放大預覽">👁️</button>
            ${actionBtn}
          </div>
        </div>
        <div class="text-[11px] text-stone-600 leading-relaxed pl-1">${t.cost === 0 ? "🎁 達標免費" : `✨ 達標 ${t.cost}⭐ 訂製`}・${t.desc}</div>
      </div>
    `;
  }).join("");

  const pct = Math.min(100, Math.round((eff / 135) * 100));
  showModal("🌟 榮譽＆造型衣櫃", (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="space-y-3">
      <div class="p-3 rounded-2xl bg-gradient-to-r from-amber-50 to-pink-50 border-2 border-amber-300 space-y-1.5">
        <div class="flex items-center justify-between text-xs font-black">
          <span class="text-amber-900">有效主線星（≥ ${getGradeMeta(state.majorGrade || CLOUD_GRADE).short}）：<strong class="text-pink-600 text-sm">${eff} / 135 ★</strong></span>
          <span class="text-pink-700">${pct}%</span>
        </div>
        <div class="w-full h-2.5 rounded-full bg-white border border-amber-200 overflow-hidden">
          <div class="h-full bg-gradient-to-r from-amber-400 via-pink-400 to-[#FAD9E6] transition-all" style="width:${pct}%"></div>
        </div>
        <div id="honor-craft-msg" class="text-[11px] font-bold text-stone-600">${nextTier ? `🎯 還差 ${Math.max(0, nextTier.req - eff)} ★ 解鎖【${nextTier.theme}】` : "👑 已解鎖本學年全部 12 階資格！"}</div>
      </div>
      ${wardrobeHtml}
      <div class="space-y-1.5">${roadmapHtml}</div>
    </div>
  `), false, _cottageSubReturn
    ? { closeLabel: "🏠 回小屋", hideFontBtn: true, onClose: () => { _cottageSubReturn = false; openShopAndCottageModal(); } }
    : { hideFontBtn: true, extraBtn: { label: "🏠 回小屋", onClick: () => { _cottageSubReturn = false; openShopAndCottageModal(); } } });

  document.querySelectorAll(".honor-prev-btn").forEach(btn => {
    btn.addEventListener("click", () => { SFX.click(); openHonorPreview(btn.dataset.prevHonor); });
  });
  document.querySelectorAll(".honor-craft-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      const t = HONOR_PASS_TIERS.find(x => x.id === btn.dataset.craftHonor);
      if (!t) return;
      if (!Array.isArray(state.ownedHonorItems)) state.ownedHonorItems = [];
      if (state.ownedHonorItems.includes(t.id)) return;
      const curStars = Number(state.stars) || 0;
      if (curStars < t.cost) {
        SFX.hit();
        const m = document.getElementById("honor-craft-msg");
        if (m) m.innerHTML = `<span class="text-rose-600">⭐ 星星還差 ${t.cost - curStars} 顆才能訂製【${t.title}】喔！</span>`;
        return;
      }
      btn.disabled = true;
      SFX.win();
      state.stars = curStars - t.cost;
      state.ownedHonorItems.push(t.id);
      if (!Array.isArray(state.ownedItems)) state.ownedItems = [];
      if (t.id === "h_dessert" && !state.ownedItems.includes("honor_dessert")) {
        state.ownedItems.push("honor_dessert");
      }
      if (t.id === "h_pajama") {
        if (!Array.isArray(state.ownedBgs)) state.ownedBgs = ["bg_default"];
        if (!state.ownedBgs.includes("bg_pajama")) state.ownedBgs.push("bg_pajama");
      }
      saveState();
      renderHUD();
      openHonorPassModal();
    });
  });
  const goCottageFromWardrobe = document.getElementById("btn-wardrobe-to-cottage");
  if (goCottageFromWardrobe) {
    goCottageFromWardrobe.addEventListener("click", () => {
      SFX.click();
      openShopAndCottageModal();
    });
  }
  document.querySelectorAll(".skin-pick-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      SFX.click();
      state.activeSkin = btn.dataset.pickSkin;
      saveState();
      renderHUD();
      openHonorPassModal();
    });
  });
  document.querySelectorAll(".honor-hang-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const curHArt = resolveWallArtObj(state.wallArt);
      const key = btn.dataset.hangArt;
      setActiveRoomWallArt((curHArt && curHArt.id === key) ? "" : key);
      openHonorPassModal();
    });
  });
  const pjBtn = document.getElementById("btn-use-pajama-bg");
  if (pjBtn) {
    pjBtn.addEventListener("click", () => {
      SFX.click();
      if (!state.ownedBgs) state.ownedBgs = ["bg_default"]; if (!state.ownedBgs.includes("bg_pajama")) state.ownedBgs.push("bg_pajama"); state.activeBg = "bg_pajama";
      saveState();
      openHonorPassModal();
    });
  }
}

// ====== UNIFIED G1-G6 ENGINE (SCHEME 1: MODULAR BANKS + SHARED ASSETS + ANTI-INFLATION) ======
const GRADE_CATALOG = [
  { code: "G1", num: 1, label: "國小一年級", short: "一年級", ready: true },
  { code: "G2", num: 2, label: "國小二年級", short: "二年級", ready: true  },
  { code: "G3", num: 3, label: "國小三年級", short: "三年級", ready: true  },
  { code: "G4", num: 4, label: "國小四年級", short: "四年級", ready: true  },
  { code: "G5", num: 5, label: "國小五年級", short: "五年級", ready: true },
  { code: "G6", num: 6, label: "國小六年級", short: "六年級", ready: true }
];

function getGradeMeta(code) {
  return GRADE_CATALOG.find(g => g.code === code) || GRADE_CATALOG[2];
}

function isReviewMode() {
  const cur = getGradeMeta(CLOUD_GRADE).num;
  const maj = getGradeMeta(state.majorGrade || CLOUD_GRADE).num;
  return cur < maj;
}

function applyReviewStarRate(baseStars) {
  if (!isReviewMode()) return baseStars;
  return Math.max(1, Math.round(baseStars * 0.3));
}

function ensureGradeBucket(code) {
  if (!state.gradeData || typeof state.gradeData !== "object") state.gradeData = {};
  if (!state.gradeData[code]) {
    state.gradeData[code] = { clearedStages: [], stageMastery: {}, wrongBank: [] };
  }
  return state.gradeData[code];
}

function syncActiveGradeIntoBucket() {
  const b = ensureGradeBucket(CLOUD_GRADE);
  b.clearedStages = state.clearedStages || [];
  b.stageMastery = state.stageMastery || {};
  b.stageBestStars = state.stageBestStars || {};
  b.wrongBank = state.wrongBank || [];
  if (b.clearedStages.length >= 45) {
    if (!state.gradeGradBadges) state.gradeGradBadges = {};
    state.gradeGradBadges[CLOUD_GRADE] = true;
  }
}

function bindBucketToActiveGrade(code) {
  const b = ensureGradeBucket(code);
  state.clearedStages = b.clearedStages || [];
  state.stageMastery = b.stageMastery || {};
  state.stageBestStars = b.stageBestStars || {};
  state.wrongBank = b.wrongBank || [];
  state.activeGrade = code;
}

function migrateLegacyGradesIfNeeded() {
  if (state.legacyMigrated) return;
  const legacyMap = [
    ["G2", "sanrio_g2_rpg_save_v1"],
    ["G4", "sanrio_g4_rpg_save_v2"]
  ];
  let migratedAny = false;
  legacyMap.forEach(([gCode, lKey]) => {
    try {
      const raw = localStorage.getItem(lKey);
      if (!raw) return;
      const old = JSON.parse(raw);
      const b = ensureGradeBucket(gCode);
      if (Array.isArray(old.clearedStages) && old.clearedStages.length > b.clearedStages.length) {
        b.clearedStages = old.clearedStages;
      }
      if (old.stageMastery && typeof old.stageMastery === "object") {
        b.stageMastery = { ...b.stageMastery, ...old.stageMastery };
      }
      if (Array.isArray(old.wrongBank) && old.wrongBank.length > 0) {
        b.wrongBank = old.wrongBank.slice(0, 60);
      }
      state.stars = Math.max(state.stars || 0, old.stars || 0);
      state.level = Math.max(state.level || 1, old.level || 1);
      state.totalCorrect = Math.max(state.totalCorrect || 0, old.totalCorrect || 0);
      if (Array.isArray(old.ownedItems)) {
        state.ownedItems = Array.from(new Set([...(state.ownedItems || []), ...old.ownedItems]));
      }
      if (Array.isArray(old.treasures)) {
        state.treasures = Array.from(new Set([...(state.treasures || []), ...old.treasures]));
      }
      migratedAny = true;
    } catch (e) {}
  });
  if (migratedAny) {
    state.legacyMigrated = true;
    saveState();
  }
}

const MODULAR_GRADES = new Set(["G1", "G2", "G3", "G4", "G5", "G6"]);
const SUBJECT_FILE_MAP = { "國語": "zh", "數學": "math", "社會": "soc", "自然": "sci", "英文": "en" };

function hydrateModularSubjectIntoStages(gradeCode, subj, targetList = null) {
  const bankObj = window.SANRIO_SUBJECT_BANKS && window.SANRIO_SUBJECT_BANKS[gradeCode] && window.SANRIO_SUBJECT_BANKS[gradeCode][subj];
  const list = Array.isArray(targetList) ? targetList : (gradeCode === CLOUD_GRADE ? STAGES : null);
  if (!bankObj || !bankObj.stages || !Array.isArray(list)) return;
  list.forEach(st => {
    if (st && st.subject === subj) {
      if (Array.isArray(bankObj.stages[st.id])) {
        st.questions = bankObj.stages[st.id];
        st.baseQuestionCount = st.questions.length;
      }
      if (bankObj.lessons && bankObj.lessons[st.id]) {
        st.lesson = bankObj.lessons[st.id];
      }
    }
  });
  if (!targetList && subj === "英文") window._allDojoVocabIdxCache = null;
  if (!targetList && typeof resolveAllStageCinPlaceholders === "function") resolveAllStageCinPlaceholders();
}

function ensureSubjectBankLoaded(gradeCode, subj, maxRetries = 3) {
  return new Promise((resolve) => {
    if (!MODULAR_GRADES.has(gradeCode)) { resolve(true); return; }
    const fileKey = SUBJECT_FILE_MAP[subj];
    if (!fileKey) { resolve(true); return; }
    if (window.SANRIO_SUBJECT_BANKS && window.SANRIO_SUBJECT_BANKS[gradeCode] && window.SANRIO_SUBJECT_BANKS[gradeCode][subj]) {
      hydrateModularSubjectIntoStages(gradeCode, subj);
      resolve(true);
      return;
    }
    let attempt = 0;
    const tryOnce = () => {
      attempt += 1;
      const s = document.createElement("script");
      const base = `./banks/${gradeCode.toLowerCase()}/${fileKey}.js`;
      const verTag = (typeof APP_VERSION === "string" && APP_VERSION) ? `?v=${encodeURIComponent(APP_VERSION)}` : "";
      s.src = attempt === 1 ? `${base}${verTag}` : `${base}?r=${Date.now()}_${attempt}`;
      s.onload = () => {
        if (window.SANRIO_SUBJECT_BANKS && window.SANRIO_SUBJECT_BANKS[gradeCode] && window.SANRIO_SUBJECT_BANKS[gradeCode][subj]) {
          hydrateModularSubjectIntoStages(gradeCode, subj);
          resolve(true);
        } else {
          try { s.remove(); } catch (e) {}
          if (attempt < maxRetries) setTimeout(tryOnce, 500 * attempt);
          else resolve(false);
        }
      };
      s.onerror = () => {
        try { s.remove(); } catch (e) {}
        if (attempt < maxRetries) setTimeout(tryOnce, 500 * attempt);
        else resolve(false);
      };
      document.head.appendChild(s);
    };
    tryOnce();
  });
}

function ensureAllSubjectBanksLoaded(gradeCode) {
  if (!MODULAR_GRADES.has(gradeCode)) return Promise.resolve(true);
  return Promise.all(Object.keys(SUBJECT_FILE_MAP).map(sub => ensureSubjectBankLoaded(gradeCode, sub)));
}

function loadZhHelperBank(maxRetries = 3) {
  return new Promise((resolve, reject) => {
    if (window.SANRIO_ZH_HELPER) { resolve(window.SANRIO_ZH_HELPER); return; }
    let attempt = 0;
    const tryOnce = () => {
      attempt += 1;
      const s = document.createElement("script");
      const base = "./banks/zh_helper.js?v=6.50.4";
      s.src = attempt === 1 ? base : `${base}&r=${Date.now()}_${attempt}`;
      s.onload = () => {
        if (window.SANRIO_ZH_HELPER) resolve(window.SANRIO_ZH_HELPER);
        else {
          try { s.remove(); } catch (e) {}
          if (attempt < maxRetries) setTimeout(tryOnce, 500 * attempt);
          else reject(new Error("生字小助手資料格式異常"));
        }
      };
      s.onerror = () => {
        try { s.remove(); } catch (e) {}
        if (attempt < maxRetries) setTimeout(tryOnce, 500 * attempt);
        else reject(new Error("目前網路不穩，無法載入布丁狗生字小助手資料喔！"));
      };
      document.head.appendChild(s);
    };
    tryOnce();
  });
}


function loadZhIdiomsExtBank(maxRetries = 2) {
  return new Promise((resolve) => {
    if (Array.isArray(window.SANRIO_ZH_IDIOMS_EXT)) { resolve(window.SANRIO_ZH_IDIOMS_EXT); return; }
    let attempt = 0;
    const tryOnce = () => {
      attempt += 1;
      const s = document.createElement("script");
      const base = "./banks/zh_idioms_ext.js?v=6.50.4";
      s.src = attempt === 1 ? base : `${base}&r=${Date.now()}_${attempt}`;
      s.onload = () => {
        if (Array.isArray(window.SANRIO_ZH_IDIOMS_EXT)) resolve(window.SANRIO_ZH_IDIOMS_EXT);
        else resolve([]);
      };
      s.onerror = () => {
        try { s.remove(); } catch (e) {}
        if (attempt < maxRetries) setTimeout(tryOnce, 400 * attempt);
        else resolve([]);
      };
      document.head.appendChild(s);
    };
    tryOnce();
  });
}


function loadEnVocab1000Bank(maxRetries = 2) {
  return new Promise((resolve) => {
    if (Array.isArray(window.SANRIO_EN_VOCAB_1000)) { resolve(window.SANRIO_EN_VOCAB_1000); return; }
    let attempt = 0;
    const tryOnce = () => {
      attempt += 1;
      const s = document.createElement("script");
      const base = "./banks/en_vocab_1000.js";
      s.src = attempt === 1 ? base : `${base}?r=${Date.now()}_${attempt}`;
      s.onload = () => {
        if (Array.isArray(window.SANRIO_EN_VOCAB_1000)) {
          window._allDojoVocabIdxCache = null;
          resolve(window.SANRIO_EN_VOCAB_1000);
        } else resolve([]);
      };
      s.onerror = () => {
        try { s.remove(); } catch (e) {}
        if (attempt < maxRetries) setTimeout(tryOnce, 400 * attempt);
        else resolve([]);
      };
      document.head.appendChild(s);
    };
    tryOnce();
  });
}

function loadTaiwanFoodPokedexBank(maxRetries = 2) {
  return new Promise((resolve) => {
    if (Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX)) { resolve(window.SANRIO_TAIWAN_FOOD_POKEDEX); return; }
    let attempt = 0;
    const tryOnce = () => {
      attempt += 1;
      const s = document.createElement("script");
      const base = "./banks/taiwan_food_pokedex.js?v=6.22.0";
      s.src = attempt === 1 ? base : `${base}&r=${Date.now()}_${attempt}`;
      s.onload = () => {
        if (Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX)) resolve(window.SANRIO_TAIWAN_FOOD_POKEDEX);
        else resolve([]);
      };
      s.onerror = () => {
        try { s.remove(); } catch (e) {}
        if (attempt < maxRetries) setTimeout(tryOnce, 400 * attempt);
        else resolve([]);
      };
      document.head.appendChild(s);
    };
    tryOnce();
  });
}

function loadCostumePokedexBank(maxRetries = 2) {
  return new Promise((resolve) => {
    if (Array.isArray(window.SANRIO_COSTUMES_POKEDEX)) { resolve(window.SANRIO_COSTUMES_POKEDEX); return; }
    let attempt = 0;
    const tryOnce = () => {
      attempt += 1;
      const s = document.createElement("script");
      const base = "./banks/costumes_pokedex.js?v=6.19.0";
      s.src = attempt === 1 ? base : `${base}?r=${Date.now()}_${attempt}`;
      s.onload = () => {
        if (Array.isArray(window.SANRIO_COSTUMES_POKEDEX)) resolve(window.SANRIO_COSTUMES_POKEDEX);
        else resolve([]);
      };
      s.onerror = () => {
        try { s.remove(); } catch (e) {}
        if (attempt < maxRetries) setTimeout(tryOnce, 400 * attempt);
        else resolve([]);
      };
      document.head.appendChild(s);
    };
    tryOnce();
  });
}

function loadPlantPokedexBank(maxRetries = 2) {
  return new Promise((resolve) => {
    if (Array.isArray(window.SANRIO_PLANTS_POKEDEX)) { resolve(window.SANRIO_PLANTS_POKEDEX); return; }
    let attempt = 0;
    const tryOnce = () => {
      attempt += 1;
      const s = document.createElement("script");
      const base = "./banks/plants_pokedex.js?v=6.19.0";
      s.src = attempt === 1 ? base : `${base}&r=${Date.now()}_${attempt}`;
      s.onload = () => {
        if (Array.isArray(window.SANRIO_PLANTS_POKEDEX)) resolve(window.SANRIO_PLANTS_POKEDEX);
        else resolve([]);
      };
      s.onerror = () => {
        try { s.remove(); } catch (e) {}
        if (attempt < maxRetries) setTimeout(tryOnce, 400 * attempt);
        else resolve([]);
      };
      document.head.appendChild(s);
    };
    tryOnce();
  });
}

function loadAnimalPokedexBank(maxRetries = 2) {
  return new Promise((resolve) => {
    if (Array.isArray(window.SANRIO_ANIMALS_POKEDEX)) { resolve(window.SANRIO_ANIMALS_POKEDEX); return; }
    let attempt = 0;
    const tryOnce = () => {
      attempt += 1;
      const s = document.createElement("script");
      const base = "./banks/animals_pokedex.js?v=6.19.0";
      s.src = attempt === 1 ? base : `${base}&r=${Date.now()}_${attempt}`;
      s.onload = () => {
        if (Array.isArray(window.SANRIO_ANIMALS_POKEDEX)) resolve(window.SANRIO_ANIMALS_POKEDEX);
        else resolve([]);
      };
      s.onerror = () => {
        try { s.remove(); } catch (e) {}
        if (attempt < maxRetries) setTimeout(tryOnce, 400 * attempt);
        else resolve([]);
      };
      document.head.appendChild(s);
    };
    tryOnce();
  });
}

function loadSkyPokedexBank(maxRetries = 2) {
  return new Promise((resolve) => {
    if (Array.isArray(window.SANRIO_SKY_POKEDEX)) { resolve(window.SANRIO_SKY_POKEDEX); return; }
    let attempt = 0;
    const tryOnce = () => {
      attempt += 1;
      const s = document.createElement("script");
      const base = "./banks/sky_pokedex.js?v=6.19.0";
      s.src = attempt === 1 ? base : `${base}&r=${Date.now()}_${attempt}`;
      s.onload = () => {
        if (Array.isArray(window.SANRIO_SKY_POKEDEX)) resolve(window.SANRIO_SKY_POKEDEX);
        else resolve([]);
      };
      s.onerror = () => {
        try { s.remove(); } catch (e) {}
        if (attempt < maxRetries) setTimeout(tryOnce, 400 * attempt);
        else resolve([]);
      };
      document.head.appendChild(s);
    };
    tryOnce();
  });
}


function loadLandmarksPokedexBank(maxRetries = 2) {
  return new Promise((resolve) => {
    if (Array.isArray(window.SANRIO_LANDMARKS_POKEDEX)) { resolve(window.SANRIO_LANDMARKS_POKEDEX); return; }
    let attempt = 0;
    const tryOnce = () => {
      attempt += 1;
      const s = document.createElement("script");
      const base = "./banks/landmarks_pokedex.js?v=6.19.0";
      s.src = attempt === 1 ? base : `${base}&r=${Date.now()}_${attempt}`;
      s.onload = () => {
        if (Array.isArray(window.SANRIO_LANDMARKS_POKEDEX)) resolve(window.SANRIO_LANDMARKS_POKEDEX);
        else resolve([]);
      };
      s.onerror = () => {
        try { s.remove(); } catch (e) {}
        if (attempt < maxRetries) setTimeout(tryOnce, 400 * attempt);
        else resolve([]);
      };
      document.head.appendChild(s);
    };
    tryOnce();
  });
}
function loadGradeScript(code, maxRetries = 3) {
  return new Promise((resolve, reject) => {
    if (window.SANRIO_BANKS && window.SANRIO_BANKS[code]) {
      resolve(window.SANRIO_BANKS[code]);
      return;
    }
    const isMod = MODULAR_GRADES.has(code);
    let attempt = 0;
    const tryOnce = () => {
      attempt += 1;
      const s = document.createElement("script");
      const base = isMod ? `./banks/${code.toLowerCase()}/index.js` : `./banks/bank_${code.toLowerCase()}.js`;
      const verTag = (typeof APP_VERSION === "string" && APP_VERSION) ? `?v=${encodeURIComponent(APP_VERSION)}` : "";
      s.src = attempt === 1 ? `${base}${verTag}` : `${base}?r=${Date.now()}_${attempt}`;
      s.onload = () => {
        if (window.SANRIO_BANKS && window.SANRIO_BANKS[code]) {
          resolve(window.SANRIO_BANKS[code]);
        } else {
          try { s.remove(); } catch (e) {}
          if (attempt < maxRetries) setTimeout(tryOnce, 650 * attempt);
          else reject(new Error(`題庫 ${code} 格式異常`));
        }
      };
      s.onerror = () => {
        try { s.remove(); } catch (e) {}
        if (attempt < maxRetries) setTimeout(tryOnce, 650 * attempt);
        else reject(new Error(`網路暫時不穩，未能載入 ${code} 題庫檔（${base}）`));
      };
      document.head.appendChild(s);
    };
    tryOnce();
  });
}

let _gradeSwitchSeq = 0;
async function switchActiveGrade(code, silent = false, skipSyncPrev = false) {
  const seq = ++_gradeSwitchSeq;
  try {
    if (!skipSyncPrev && STAGES.length > 0) syncActiveGradeIntoBucket();
    const bank = await loadGradeScript(code);
    if (seq !== _gradeSwitchSeq) return false;
    CLOUD_GRADE = code;
    STAGES = bank.buildStages(ASSETS);
    if (typeof resolveHeroStoryInStages === "function") resolveHeroStoryInStages(STAGES);
    const SUBJECT_MONSTER_MAP = {
      "國語": { baseName: "墨水史萊姆", img: ASSETS.slime, bossName: "花墨・彩虹水晶龍" },
      "數學": { baseName: "時鐘機器人", img: ASSETS.robot, bossName: "星算・彩虹水晶龍" },
      "自然": { baseName: "葉子小精靈", img: ASSETS.nature, bossName: "森靈・彩虹水晶龍" },
      "社會": { baseName: "星光貓頭鷹博士", img: ASSETS.owl, bossName: "星海・彩虹水晶龍" },
      "英文": { baseName: "魔法書小惡魔", img: ASSETS.english, bossName: "魔典・彩虹水晶龍" }
    };
    STAGES.forEach(s => {
      const m = SUBJECT_MONSTER_MAP[s.subject] || SUBJECT_MONSTER_MAP["國語"];
      const isFinalBoss = Number(s.stageNum) === 9 || (s.tier === "hero" && s.isBoss);
      s.isFinalBoss = isFinalBoss;
      if (isFinalBoss) {
        s.monsterName = m.bossName;
        s.monsterImg = ASSETS.dragon;
      } else if (s.tier === "hero") {
        s.monsterName = `英雄・${m.baseName}`;
        s.monsterImg = m.img;
      } else if (s.tier === "elite") {
        s.monsterName = `菁英・${m.baseName}`;
        s.monsterImg = m.img;
      } else {
        s.monsterName = m.baseName;
        s.monsterImg = m.img;
      }
    });
    STAGES.forEach(s => { s.baseQuestionCount = (s.questions || []).length; });
    if (typeof loadCachedCloudQuestions === "function") loadCachedCloudQuestions();
    bindBucketToActiveGrade(code);
    if (!state.majorGrade) state.majorGrade = code;
    const meta = getGradeMeta(code);
    const btn = document.getElementById("btn-grade-switch");
    if (btn) btn.innerHTML = (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(`🎓 ${meta.short} ▾`, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5") : `🎓 ${meta.short} ▾`;
    const sub = document.getElementById("header-grade-subtitle");
    if (sub) {
      sub.textContent = isReviewMode()
        ? "📚 重溫模式（星星 30%）"
        : "國・數・自・社・英";
    }
    saveState();
    renderHUD();
    renderMap();
    if (!silent) {
      SFX.click();
      closeModal();
    }
    return true;
  } catch (err) {
    if (seq !== _gradeSwitchSeq) return false;
    if (!silent) {
      showModal("⚠️ 年級題庫載入提示", `<div class="text-sm text-stone-700 leading-relaxed">${escapeHtmlSafe(err && err.message ? err.message : String(err || ""))}<br/>請檢查網路後點下方按鈕重試。</div>`);
    } else if (STAGES.length === 0) {
      const mapWrap = document.getElementById("map-nodes-layer") || document.getElementById("map-list-view");
      if (mapWrap) {
        const oldBtn = document.getElementById("btn-retry-grade-bank");
        if (oldBtn) oldBtn.remove();
        const wrap = document.createElement("div");
        wrap.id = "btn-retry-grade-bank";
        wrap.className = "absolute inset-0 z-30 flex items-center justify-center bg-white/75 p-4";
        wrap.innerHTML = `<button type="button" class="sanrio-btn px-5 py-3 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#FAD4DC] text-[#7A1F42] font-black text-sm shadow-lg border border-[#E49BB2]">📶 題庫載入中斷，點此立即重試！</button>`;
        wrap.querySelector("button").addEventListener("click", () => {
          wrap.remove();
          switchActiveGrade(code, false, true);
        });
        mapWrap.appendChild(wrap);
      }
    }
    return false;
  }
}


// ====== PARENT 4-DIGIT PIN LOCK (防小孩偷調降主修年級 / 關護眼 / 刪副本) ======
let parentUnlockedSession = false;
let _parentUnlockTimer = null;

function lockParentSession() {
  parentUnlockedSession = false;
  if (_parentUnlockTimer) { clearTimeout(_parentUnlockTimer); _parentUnlockTimer = null; }
}

function setParentTempUnlock(ms = 180000) {
  parentUnlockedSession = true;
  if (_parentUnlockTimer) clearTimeout(_parentUnlockTimer);
  _parentUnlockTimer = setTimeout(() => {
    parentUnlockedSession = false;
    _parentUnlockTimer = null;
  }, ms);
}

function isParentLocked() {
  return !!(state && state.parentPin && !parentUnlockedSession);
}

function openParentPinPrompt(onSuccess, mode = "unlock", onCancel = null) {
  const hasPin = !!(state && state.parentPin);
  const isSetup = mode === "setup" || !hasPin;
  showModal(isSetup ? "🔒 設定 4 碼家長密碼" : "🔓 輸入 4 碼家長密碼", `
    <div class="space-y-3 text-center">
      <img src="${isSetup ? ASSETS.iconModalLock : ASSETS.iconModalKey}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" />
      <p class="text-xs text-stone-600 leading-relaxed">
        ${isSetup
          ? "設定一組 4 碼數字密碼（同步存入雲端存檔），用來保護「🛡️ 家長管理中心」（週報與鼓勵信、主修年級、護眼定時、好友信箱開關與存檔備份）以及「刪除練習副本」。"
          : "請輸入 4 碼家長密碼以解鎖本場家長管理權限。"}
      </p>
      <input id="parent-pin-input" type="password" inputmode="numeric" maxlength="4" placeholder="請輸入 4 位數字" class="w-44 mx-auto block text-center tracking-[0.4em] text-lg font-black px-3 py-2 rounded-2xl border-2 border-sky-300 bg-sky-50/50" />
      <div id="parent-pin-err" class="text-xs font-bold text-rose-600 min-h-[18px]"></div>
      <div class="flex justify-center gap-2">
        <button id="btn-ppin-ok" class="sanrio-btn px-5 py-2.5 rounded-2xl bg-[#D7EFFA] hover:bg-[#D7EFFA] text-[#1A5478] font-black text-sm border border-[#7DBBE0]">${isSetup ? "確認設定並上鎖" : "解鎖"}</button>
        <button id="btn-ppin-cancel" class="sanrio-btn px-4 py-2.5 rounded-2xl bg-stone-100 text-stone-700 font-black text-sm">取消</button>
      </div>
    </div>
  `, false, { hideFontBtn: true });
  document.getElementById("btn-ppin-cancel").addEventListener("click", () => {
    SFX.click();
    if (typeof onCancel === "function") onCancel();
    else closeModal(true);
  });
  document.getElementById("btn-ppin-ok").addEventListener("click", () => {
    const val = String(document.getElementById("parent-pin-input").value || "").trim();
    const errEl = document.getElementById("parent-pin-err");
    if (!/^\d{4}$/.test(val)) {
      errEl.textContent = "請輸入剛好 4 位數字（0～9）！";
      return;
    }
    if (isSetup) {
      state.parentPin = val;
      parentUnlockedSession = false;
      saveState();
      SFX.attack();
      if (typeof onSuccess === "function") onSuccess();
      else if (typeof openParentCenterModal === "function") openParentCenterModal("settings");
      else closeModal(true);
    } else {
      if (val !== String(state.parentPin)) {
        SFX.hit();
        errEl.textContent = "❌ 密碼不正確，請再試一次！";
        return;
      }
      SFX.attack();
      parentUnlockedSession = true;
      if (typeof onSuccess === "function") onSuccess();
      else if (typeof openParentCenterModal === "function") openParentCenterModal("weekly");
      else closeModal(true);
    }
  });
}

function openGradeSwitcherModal() {
  const maj = state.majorGrade || CLOUD_GRADE;
  const grad = state.gradeGradBadges || {};
  const cardsHtml = GRADE_CATALOG.map(g => {
    const active = g.code === CLOUD_GRADE;
    const isMajor = g.code === maj;
    const b = (state.gradeData && state.gradeData[g.code]) ? state.gradeData[g.code] : { clearedStages: [] };
    const cleared = (b.clearedStages || []).length;
    const locked = !g.ready && !(window.SANRIO_BANKS && window.SANRIO_BANKS[g.code]);
    return `
      <button data-pick-grade="${g.code}" ${locked ? "disabled" : ""}
        class="grade-pick-btn sanrio-btn p-3 rounded-2xl border-2 text-left transition-all ${active ? "border-pink-500 bg-pink-50 ring-2 ring-pink-200" : (locked ? "border-stone-200 bg-stone-50 opacity-55" : "border-amber-200 bg-white hover:bg-amber-50")}">
        <div class="flex items-center justify-between gap-1">
          <span class="text-sm font-black ${active ? "text-pink-700" : "text-stone-800"}">${g.label}</span>
          ${grad[g.code] ? `<span title="已畢業通關">🎓</span>` : ""}
        </div>
        <div class="mt-1 flex flex-wrap gap-1">
          ${locked
            ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-200 text-stone-600">即將推出</span>`
            : `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${active ? "bg-[#FAD9E6] text-[#7A1F42]" : "bg-amber-100 text-amber-800"}">通關 ${cleared}/45</span>`
          }
          ${isMajor ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3]">🎯 主修</span>` : ""}
        </div>
      </button>
    `;
  }).join("");

  showModal("🎓 選擇年級", `
    <div class="space-y-3">
      <div class="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-stone-700 leading-relaxed">
        <strong>✨ 跨年級規則：</strong>小屋、家具、裝扮、100 種寶物與星星<strong>全 6 年級共用</strong>；45 關進度與重溫題庫按年級獨立紀錄。切回低於「🎯 主修年級」複習時，星星自動折算為 <strong>30%</strong> 以防溢出！
      </div>
      <div class="grid grid-cols-2 gap-2">${cardsHtml}</div>
      <div class="p-2.5 rounded-xl bg-sky-50/80 border border-sky-200 text-[11px] font-bold text-sky-900 text-center">
        🛡️ 主修年級、護眼定時與家長鎖已整合至「冒險手冊 → 家長管理中心」
      </div>
    </div>
  `);

  document.querySelectorAll(".grade-pick-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      switchActiveGrade(btn.dataset.pickGrade, false);
    });
  });
}

// ====== v4.1.0 SMART EYE-CARE ENGINE (Custom Interval + Forced Lock Countdown + Chime + Never Interrupts Gameplay) ======
let eyeActiveElapsedSec = 0;
let eyeRestPending = false;
let _eyeRestModalOpen = false;
let _eyeRestLockTimer = null;

function isPlayerBusyInGameplay() {
  const battleVis = document.getElementById("view-battle") && !document.getElementById("view-battle").classList.contains("hidden");
  const coopVis = document.getElementById("view-coop") && !document.getElementById("view-coop").classList.contains("hidden");
  const splitVis = document.getElementById("coop-split-overlay") && !document.getElementById("coop-split-overlay").classList.contains("hidden");
  const modalVis = document.getElementById("modal-overlay") && !document.getElementById("modal-overlay").classList.contains("hidden");
  return !!(battleVis || coopVis || splitVis || modalVis || battle || coop || onlineRoom || tfState || (typeof mathState !== "undefined" && mathState));
}

function formatMMSS(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

// iOS-Safe HTML5 WAV Bell Chime (plays through Media channel, bypasses iPhone Silent Switch & AudioContext auto-suspend!)
const EYE_CHIME_URI = "data:audio/wav;base64,UklGRrQaAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZAaAAB/gICAf316e4KHhIB+eHN7io2Ef3twboGTj4N+dWdujJuOgXtrX3aanop/dV9ehaachn1rVGWYrZaCeF1Ndautjn9uTVCNuaeHe2BBXqe+nIJzTT13vruRfmY7RZfMr4h4VDBctcqfgm9CNX3HvpB9YjVHns2shndRMWK4yJuBbUA5g8i6jnxfNUyjzKiFdk4zabvEmIBrPzyJybaMe101UafKpIR0TDVvvsGVf2k9QI/Jsop6WjVXrMihg3NKN3XAvpJ+ZzxFlMiuiHlYNl2vxp2CcUg6e8G6kH1lO0mZyKqGeFU3YrPDmoFvRj2BwraNfWI7Tp7GpoV3UzhotsCXgG5EQIbDs4t8YDpTo8WjhHZROm64vZR/bENEjMOviXteO1inw5+DdE88dLq6kn9qQkiRw6yIelw7XarBnIJzTT55vLePfmhBTJbCqIZ5WTxjrr+ZgXFLQX+9s419ZUBQmsGlhXhXPWixvJaAb0lEhL6wi3xjQFWfwKGEd1U+bbO5k4BuSEeJvq2JfGFAWaO/noN2U0BztbeRf2xHS46+qYh7X0Bepr2bgnRRQni3tI9+akZOk72mhnpdQWOpu5iBc09FfbixjX1oRVKXvaOFeVtCaKy4lYBxTkeCua2LfWZFV5u8oIR4WUNtrraTgHBMSoe5qol8ZERbn7qdg3dXRHKws5B/bktNi7mnh3tiRV+iuZqCdVVGd7Kxjn5sSlGQuaSGe2BFZKW3l4F0U0h7s66MfmpKVJS4oYV6XkZoqLWVgHNSS4C0q4p9aUlYl7eehHlcR22qs5KAcVFNhbWoiX1nSVybtpuDeFtIcaywkH9wT1CJtaWHfGVJYJ61mYJ3WUp2rq6Of25PU421ooZ7Y0lkobOWgXVXTHqvq4x+bU5WkbSghXphSmiksZSBdFZOf7Coin5rTVqUs52EemBLbaavkYBzVVCDsKaJfWlNXpiymoN5XkxxqK2Pf3FTU4exo4d8aE1hm7GYgnhcTXWqq41/cFNWi7GhhnxmTWWesJWBd1tPeaupi35vUliOsJ6Fe2ROaaCuk4F1WVF9rKaKfm1RXJKwm4R6Y05toqyRgHRYU4GspIh9a1Ffla+Zg3lhT3Gkqo+Ac1dVha2hh31qUWKYrpeCeF9RdKaojX9yVliIrZ+GfGhRZpqtlIF4XlJ4p6aLf3BVWoytnIV8Z1FpnauSgXddVHyopIp+b1Vdj6yahHtlUm2fqZCAdVxWgKmiiH5tVWCSrJiDemRTcKGojoB0WliDqZ+HfWxUY5WrloJ5YlR0oqaMf3NaWoepnYZ9a1Rnl6qTgXhhVXikpIt/cllciqmbhXxpVWqaqJGBd2BWe6WiiX5xWF+NqZmEe2hVbZynj4B3X1h+paCIfm9YYpCol4N7ZlZwnqWOgHVeWoKmnod9blhkkqiVgnplV3SfpIx/dF1chaachX1tWGeVp5OBeWRYd6Ciin9zXF6IppqEfGtYapemkYF4Y1l6oqCJf3JbYIummIR8alhtmaSPgHdhWn2inoh+cVtjjqWWg3tpWXCbo42Ad2BcgKOchn5wW2aQpZSCe2dZc5yhi392YF6Do5qFfW5baJKkkoF6Zlp3nqCKf3VfYIajmIR9bVtrlaOQgXllW3qfnol/c15iiaOWhHxsW26Woo6AeGRdfJ+ch35yXmSMo5SDfGtbcZihjYB3Y15/oJuGfnFeZ46ik4J7alxzmp+LgHdiYIKgmYV+cF1pkKGRgXtoXXabnop/dmJihaCXhH1vXWySoY+BemdeeZyciH91YWSHoJWDfW5ebpSgjoB5Zl98nZuHfnRgZoqgk4N8bV5xlp6MgHhmYH6dmYZ+c2BojKCSgnxsXnOXnYuAeGVigZ6XhX5yYGqOn5CBe2tfdpiciX93ZGOEnpaEfXFgbJCejoF6amB5mZqIgHdjZIKdmod9bFZsnaSNfGtkcIablHR2iHJog4aGmZFxW1aCtaWEdElLmLqdgV5WfY6SmW5elphrb3Fwo7GFYz9Osc2Ve04qfMmxjV49eaSPlXdEhb+FZWFRk9Cic0Meheq3g18dUcTEnHAyXq6YiYdIY8KmaF1HdM26glweTdTUkHM0MZ7Hp4hERKCmf4lgTarAel5HV7nOkXAzJaXlpn9PKHe+rJdgN4a0gn50S4rJlGRLQJjZpX1RGWvdwIpmL1etrZx9PGW3lHJ6VG3BrnNUNG/TvoZqJzy705t4QEGXrJmRUkqnrHJzYFutwYZiN0e51ZV5QyOK1a6IVjd+rJSUb0CJvYJqZVOTyJtxRi2N3ayBXyVcwr2WbTljqZaMhUppu51pZFB4xLB/XClcz8aLcjg8osKhgkhNnaCCi2BTqLV2Y1BgtMKNbzg1qdidfVEwfbuokl8/h6uCg3RPi8CNZlJMmcyee1Eld9a0hmY2XauqmXlBa6+Od31XcbulcVhBd8qzhGkuSrzIlHZFSJaqmYxTUqSjc3hjYKm3gmNAVLbHj3hFMJLOpYRYP3+olZNsR4yzf29qWZK/lW9LPJPRon9fLWbAtZBsQGiklY6CTW61lWxqWHu8qHxcNGjJuYdxPEakvJt+TFSam4WLYFmmq3RoWGavt4ltPkOrzJV8UjmCuKSNX0eIpIKGdFONt4doWlaZwZh5UjGAzqqDZjxkqqiWdUdwqYt7flp0tZ1wXUt9wamCaDVWu76OdUlPl6eXiFRZoZt2fWZkpq9+ZElfs7uLd0g7l8aegVpGgaWVkWpNjap8dG5dkbePblBIlsabfl81b72ti2tGbKCUj39Qc66Ob3BdfbWhel4+csKvhXFAUKa2lntPWpeYiIpgXqOjc2xfa6qvhmxEUKzAkHtUQIe1n4lfToifhIhzVo6vgmtgXZi4k3hUPYjGoYFnQWqppJJzTHSjiH9/XHevlm9iVIC5ooBnPGG5tIp1TFaXpZWEVmCelXiAZ2ejp3tmUWiusYh2Skabvpd+XEyDo5WOaVOOo3t5cWGRsItuVVOYvJV9Xz13uqaHa0xvnZSPfFR3qIlydGF+r5p4X0h5vKaDcEVZp7CReVNflZaKiGBjoZtzcWRvpqeDbEpbq7aLelZIi7GbhWFUiJqFiXJajqh/bmZjlrCOd1ZHjb6agGdHb6ihjnFSd52Hgn9eeqqQcGdcg7Gbf2dDa7arh3RQW5ijk4FZZZqRe4JoaqCgeWlZbqqphnROUJ63kn1eUYWhlItoWY6ce3xzZJCph25bXJizkHxfRX62n4RrUXKbk455V3qjhnV3ZH+plXZiUX+1noFvSWGnqo14V2STlIuGYWielXR1aHGioYBsUGSprYh5WE+OrZaCYlqIl4eKcF6Pon1xamiVqYt2WVGRtpR/aEx0p52LcFZ5mYeFfmB8pYtxa2KEq5Z9Z0pzsqOEdFNhmKCRfltql41+g2ltnpp3bF9zpaKEdFFZn6+NfF9Whp+TiWhejZd8f3RmkKODb2BjmKuMfGBMg7GZgmxVdZqTjXdbfZ2DeHlngKSQdmVYg66YgG9OaKalindaZ5KTi4RibJuQdnhrdJ6cfmxWbKalhnlZVpGpkoBkXoiUiIlwYo+ce3Rua5OjiHVcWZOvj35oUXmlmohwW3uWh4Z9Yn6gh3NvZ4WlknxnUXmtnYJ0VmaYno58Xm2Ui4CDanCblXdvZHehnIJzVWGfqIl7YVuInZGGaGOMk32BdGmPnoBwZGmWpYl7YVOIrJSBbVl4mJKLdl9/mYF7emmBoIx1aF+Fn5GAdF52npOAdl9znZWBd2Bwm5aCeGFtmZiCeWJrl5mDemRolZuEe2ZmkpyFfGdkj52GfWljjJ6HfWtiiZ6Jfm1hhp+Kfm5gg5+Mf3BggJ6NgHJfeZ2UgXNZdqeUf2tZg6ORdWtxfpuHcIlxcYx+k41kYXumnXxZSaG4h3E/b7mgfFJmk5uUWXKZdIlvcrB/YWB9vJhrOl7Qq35ILrXIi10zjLagbjqTn4WEQZW5a2hNl8yCUyyV3pNsGmLpqno0QcC4jkVKrJeVX0m6km5oVLqvaEdMxL9/SR+y2otkHHzWo3MwcLGbjDx0uHmBVXDJh19IeNGdbCtW37B9Pyu+yItVMpeznWk6nZ6AfkSdtmtjT5/FgVQtm9mPbB9o4aV5N026r45FVayPkV9Tu45sZF28qWpEUce4f0ols9KJYyWCy6ByNnqrlIpAfbV1fFZ6xYVeRX/PmG0sW9yqfUE1u7+LVD2bqZloQaOZfHpMorFrX1Kmv4BUL5/TjGwkb9iheDpZtKeNR2CsiI1fXLuLal9mvaNsQlXIsX5MLLPKiWIuh8CdcTuDpY6HRYWyc3dXg8GDXkOGzJRvLmHXpXxDQLe3i1NHnZ+WaEmnlHh2U6arbFtVq7mAVTKizYpsKnTQnnc+Y66fjElprIKIX2W6iGlcbb2ebkFZyax+TTOywohhN4u2mnBBi5+IhEqMrnFyWYu8gl5CjMiQcDFm0qF7RUmzr4pTUZ+Xk2dRqpB1clqppm1YWK+zf1Y1pceIazB6x5t2QW2pmYpLcap9hF9uuIZoWHS9mW9AXsimfk47sbuIYD+PrZdvR5GahIFPkatwblqSt4FeQpHFjXA0a82de0dTr6iKU1mgkI9nWKuMc25gq6FuVVuzrX9XOabBh2s3fr+ZdUV1pJOITnmpeoBgdraEZ1Z7u5VxQWLGon1PQq+0iF9HkqWVbkyWlYB+VJancGpcmLKAX0OVwIpwOHDHmnpKXKuiiVRioYqMZmCsiXFqZ62db1Netah/WD6nu4ZqPYK2l3VJfZ+OhlF/p3d8YH2zgmdUgLqRckJmw559UUqsrodfT5Sdkm1SmpF9e1mao3BnXp2tf19EmLyIcDx1wJh5TGSmnIlVaaGFiWZnrIdwZ22tmXFSYbajflhDp7WGaUSGr5V0TYOaioRUhaR2eWGDr4FmU4W3jnNDasCafVJRqaiHXleWlpBtWJ2OenhfnZ9xZGCgqX9gRpq4h3BAebqVeU9sopeIV3CggYZnbauFb2VzrZVyUWS2n35ZSKawhWhKiaeTc1KJloaCWIqhdHVjiayAZlKKtYtzRW68l3xUWaaih15el5CNbV6fi3h1ZJ+bcWJjo6R/YEmcs4ZwRXy0k3hRc56Sh1h2n36DZ3Opg25ieK2Rc1FotZt+Wk6kqoVoUIyhkXJWjZKCgFyOn3RyZI6ogGdSjbKJdEhyuJV8VWCjnYdeZJiLi2xjoIh2cmmgmHJgZaagf2FMna+Fb0qArZJ3VHmajoVae517gGh5p4JtYX2sjnRRa7SYfltTo6WFZ1eOmo9yWpGPgH5gkZx0b2WSpH9nU5Cvh3RKdbSTe1dmn5iGX2qYh4lsaaCGdW9uoZRzXmennH9hUJ2rhG9Pg6eQd1d+loqEXYCceX1ofqWBbV+Bqox1Um6ylX1cWaGhhWdcj5WNcl+UjH17ZJSZdG1nlqF/Z1SSrIV0TXivkXtZbJyUhmBwmIOGbG6ghHRtc6GRdF1qqJl+YlOdpoRuVIWij3Zbg5OHg1+Emnh6aYOigG1ehaiJdlNxr5N9Xl6enIVmYpCQi3Fjlol7eWiWlnRraZidf2dWlKiEdFF7qo96W3KZkIVhdZeAhG1zn4Nza3ehj3VdbKiWfmNXnKKDbliHnI12XoeQhIFiiJh3eGqHoIBtXoimh3ZUdKyQfV9knJiFZmeRi4pxZ5eHendsl5N1aWqamn9oWJWlhHRUfqaOel13lo2EYnmWfoJtd56Ccmp7oYx2XW+nk35kW5ueg21diZeMdWGKjYJ/ZYqWd3Vri51/bV6KpIZ2Vnapj3xgaZmVhGdskYiIcWuYhXh1b5iRdWhsnJd/aFqWooNzWIChjHlge5OKg2R9lXx/bnucgXJofqCKd11xppF+ZF+am4NtYoqTi3VkjYp/fmiNlHZzbI6af21fjKKFd1h5po18Ym2XkYRncJGEhnFvmIR3c3OYjnZnbp2Ufmlclp+Dc1yCnYt5Yn+Qh4JmgZR6emR8m4Z8ZXebiH1ocpqLfmpumI1+bWqWkH9vZ5KSgHJljpWBdWSKl4J3ZIWZg3lkgJqEe2V7moZ8Z3aaiH1pcpmLfmtul41/bmqUkH9waJGSgHNmjZSBdWWJloJ4ZYSYg3llf5mFe2Z6mYZ8aHWZiH1qcZiLfmxulo1/b2qTkH9xaJCSgHRmjJSBdmaHloJ4ZYOXg3pmfpiFe2d5mIZ9aXWYiX5rcZaLfm1tlI1/cGuSkIByaI6SgHVnipSBd2aGloJ5ZoKXg3pnfZeFfGh5l4d9anSXiX5scZWLfm9tk41/cWuQj4BzaY2SgHZoiZSBeGeFlYJ5Z4GWg3tofJeFfGp4lod9a3SWiX5tcJSLf3Btko1/cmuPj4B0aYyRgHZoiJOBeGiElYJ6aICWhHtpe5aFfGt3lod9bHSViX5ucJOLf3FtkY1/c2uOj4B1aouRgHdph5OBeWmDlIJ6aX+VhHxqe5WFfWx3lYd+bXOUiX5vcJKLf3JukI1/dGyNj4B2aoqRgXhqhpKBeWqClIN7an6UhHxrepSFfW12lId+bnOTiX5wcJGLf3Juj41/dGyMj4B2a4iRgXhqhZKCemqBk4N7a32UhHxsepSFfW52k4d+b3OSiX9xcJCLf3Nujo2AdWyLj4B3a4eQgXlrhJKCemuAk4N8bH2ThH1teZOGfW52kod+cHORiX9ycI+Lf3RujY2Adm2Kj4B4bIaQgXlsg5GCe2x/koN8bXyShH1ueJKGfm91kYd+cXOQiX9zcI6Lf3VujI2Ad22JjoB4bIaQgXpsgpGCe21/kYN8bXuShH1veJGGfnB1kId+cnKPiX90cI2Lf3Zvi42Ad26IjoB5bYWPgXptgZCCfG1+kYN9bnuRhH1weJCGfnF1kId/c3KOiX90cIyLf3ZvioyAeG6HjoB5boSPgXtugZCCfG59kIN9b3qQhX5wd5CGfnJ1j4h/c3KNiX91cYuLf3dviYyAeG6GjoF6boOPgXtugI+CfG99kIN9cHqQhX5xd4+GfnN1joh/dHKMiX92cYqLgHdwiIyAeW+FjYF6b4KOgXtvf4+CfHB8j4N9cXmPhX5yd46GfnN0jYh/dXKMiX92cYmLgHhwh4yAeW+EjYF7b4KOgXxwf4+CfXB8j4R9cXmOhX5zd46GfnR0jIh/dnOLiX93cYmKgHlwhoyAenCEjYF7cIGOgnxwfo6CfXF7joR+cnmOhX5zdo2Gf3V0jIh/dnOKiX94cYiKgHlxhoyAenCDjYF7cICNgnxxfo6DfXJ7joR+c3iNhX50doyGf3V0i4h/d3OJiX94coeKgHlxhYuAe3GCjIF8cYCNgn1xfY2DfXJ7jYR+c3iMhX51doyGf3Z0ioh/d3OIiX95coaKgHpxhIuAe3GCjIF8cX+Mgn1yfY2DfnN6jIR+dHiMhX51douGf3d0iYh/eHOIiYB5coaKgHpyhIuAe3KBjIF8cn+Mgn1zfIyDfnN6jIR+dXiLhX92doqGf3d0iYh/eHOHiYB6c4WKgHtyg4uBfHKBi4F9c36Mgn1zfIyDfnR6i4R+dXiLhX92doqGf3h1iId/eXSGiYB6c4SKgHtzgoqBfHOAi4F9c36Lgn10fIuDfnV5i4R+dniKhX93domGf3h1iId/eXSGiIB6c4SJgHtzgoqBfHOAi4F9dH2Lgn50e4uDfnV5ioR/dneKhX93doiGf3l1h4d/enSFiIB7dIOJgHxzgYqBfXR/ioF9dH2Lgn51e4qDfnZ5ioR/d3eJhX94doiGf3l1hod/enSFiIB7dIOJgHx0gYqBfXR/ioF9dX2Kgn51e4qDfnZ5iYR/d3eIhX94doeGf3l1hoeAenWEiIB7dIKJgHx0gImBfXV+ioJ+dXyKgn52eomDfnd5iYR/eHeIhX95doeGf3p1hYeAe3WEiIB8dYKJgH11gImBfXV+iYJ+dnyJgn52eomDf3d5iIR/eHeHhX95doaGf3p2hYeAe3WDiIB8dYGIgH11f4mBfXV+iYJ+dnyJgn53eomDf3h5iIR/eXeHhX96doaGf3t2hIeAe3WDiIB8dYGIgH11f4mBfnZ9iYJ+dnyJgn53eoiDf3h5h4R/eXeGhX96d4WGf3t2hIeAfHaCh4B9doCIgX12f4iBfnZ9iIJ+d3uIg354eoiDf3l5h4R/eXeGhX96d4WGf3t2g4eAfHaCh4B9doCIgX12foiBfnd9iIJ+d3uIg394eoeDf3l5hoR/eniFhX97d4SGf3x2g4eAfHaBh4B9doCIgX13foiBfnd8iIJ+eHuHg394eoeDf3l5hoR/eniFhX97d4SGgHx3goaAfHaBh4B9d3+HgX53foeBfnd8h4J+eHuHg395eoaDf3p5hoR/eniFhX97d4OGgHx3goaAfXeAh4B9d3+HgX53fYeBfnh8h4J+eHuHg395eoaDf3p5hYR/e3iEhX98d4OGgHx3goaAfXeAh4B9d3+HgX54fYeBfnh8h4J/eXuGg396eoaDf3p5hYR/e3iEhX98eIOFgH13gYaAfXeAhoB+eH6HgX54fYeBfnl8hoJ/eXuGg396eoWDf3t5hIR/e3iDhX98eIKFgH14gYaAfXh/hoB+eH6GgX54fYaBfnl8hoJ/enqGg396eoWDf3t5hIR/fHiDhX98eIKFgH14gYaAfXh/hoB+eH6GgX55fYaBfnl7hoJ/enqFg397eoWDf3t5hIR/fHiDhX99eIGFgH14gIaAfnh/hoB+eX6GgX55fIaBf3p7hYJ/enqFg397eoSDf3t5g4R/fHmChYB9eIGFgH14gIWAfnh/hoF+eX2GgX55fIWCf3p7hYJ/enqFg397eoSDf3x5g4R/fHmChIB9eYGFgH15gIWAfnl+hYF+eX2FgX56fIWCf3p7hYJ/e3qEg397eoSDf3x5g4R/fXmChIB9eYGFgH55f4WAfnl+hYF+eX2FgX96fIWCf3p7hYJ/e3qEg398eoODf3x5goR/fXmBhIB/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/fw==";
let _eyeChimeAudio = null;
let _eyeAudioUnlocked = false;
function unlockEyeChimeAudio() {
  if (_eyeAudioUnlocked || typeof Audio === "undefined") return;
  try {
    if (!_eyeChimeAudio) _eyeChimeAudio = new Audio(EYE_CHIME_URI);
    _eyeChimeAudio.volume = 0.01;
    const p = _eyeChimeAudio.play();
    if (p && typeof p.then === "function") {
      p.then(() => { _eyeChimeAudio.pause(); _eyeChimeAudio.currentTime = 0; _eyeChimeAudio.volume = 1.0; _eyeAudioUnlocked = true; }).catch(() => {});
    }
  } catch (e) {}
}
if (typeof document !== "undefined") {
  ["touchstart", "pointerdown", "click"].forEach(ev => document.addEventListener(ev, unlockEyeChimeAudio, { once: true, passive: true }));
}

function playEyeRestCompleteChime() {
  if (soundMuted) return;
  // 1. Primary: HTML5 <audio> WAV chime (works on iPhone Media channel even when Silent Switch is ON!)
  try {
    if (typeof Audio !== "undefined") {
      if (!_eyeChimeAudio) _eyeChimeAudio = new Audio(EYE_CHIME_URI);
      _eyeChimeAudio.volume = 1.0;
      _eyeChimeAudio.currentTime = 0;
      _eyeChimeAudio.play().catch(() => {});
    }
  } catch (e) {}
  // 2. Secondary: Web Audio chime fallback
  try { SFX.win(); } catch (e) {}
  // v5.7.2: Chime-only completion alert (TTS voice announcement removed per user preference).
}

function triggerEyeRestModal(notifyRoomCode = "") {
  if (_eyeRestModalOpen) return true;
  _eyeRestModalOpen = true;
  eyeRestPending = false;
  const intervalMin = (state && state.eyeRestIntervalMin) || 20;
  const lockSec = (state && state.eyeRestLockSec !== undefined) ? Math.max(0, Number(state.eyeRestLockSec)) : 60;
  let rem = lockSec;

  const roomToNotify = notifyRoomCode || _lastOnlineRoomCode;
  const _eyeRestRoomCode = roomToNotify || "";
  if (_eyeRestRoomCode && lockSec > 0 && typeof fbReq === "function") {
    const nick = (state && state.coopOnlineNick) || "布丁狗";
    fbReq("PATCH", `rooms/${_eyeRestRoomCode}`, {
      restUntil: Date.now() + lockSec * 1000,
      restNick: nick,
      restNotice: `🌿 ${nick} 正在護眼休息中（${lockSec} 秒），休息完再一起玩喔！`
    }).catch(() => {});
    _lastOnlineRoomCode = "";
  }
  const _clearRemoteEyeRest = () => {
    if (_eyeRestRoomCode && typeof fbReq === "function") {
      fbReq("PATCH", `rooms/${_eyeRestRoomCode}`, { restUntil: 0, restNotice: "", restNick: "" }).catch(() => {});
    }
  };

  const _eyeIc = (tok, cls) => (typeof renderStickerIconHtml === "function") ? renderStickerIconHtml(tok, cls) : tok;
  const _eyeDoneSubHtml = `<span class="inline-flex items-center justify-center gap-1">${_eyeIc("🎉", "w-4 h-4 inline-block object-contain shrink-0")}<span>眼睛充飽電囉！</span></span>`;
  const _eyeDoneMainHtml = `<span class="inline-flex items-center justify-center gap-1.5">${_eyeIc("✨", "w-5 h-5 inline-block object-contain shrink-0")}<span>休息完畢，繼續冒險！</span></span>`;
  const _eyeWaitSubHtml = `<span class="inline-flex items-center justify-center gap-1">${_eyeIc("🌿", "w-4 h-4 inline-block object-contain shrink-0")}<span>護眼休息倒數（時間到會響提示音與語音喔！）</span></span>`;

  const _cleanupEyeRestState = (resetElapsed = false) => {
    if (_eyeRestLockTimer) { clearInterval(_eyeRestLockTimer); _eyeRestLockTimer = null; }
    _eyeRestModalOpen = false;
    if (resetElapsed) {
      eyeActiveElapsedSec = 0;
      eyeRestPending = false;
    }
    _clearRemoteEyeRest();
  };

  // Unified Single Soft-Mint Pastel Card: displays countdown while locked, transforms into clickable pastel-mint button when done!
  showModal("👀 護眼休息時間", `
    <div class="text-center space-y-3 py-1.5">
      <img src="${ASSETS.artEyeRest}" alt="護眼休息" class="w-full max-h-[38vh] mx-auto rounded-2xl border-2 border-[#B7DFC8] shadow-sm object-cover" />
      <div class="text-base sm:text-lg font-black text-[#1E563B]">已經認真冒險 ${intervalMin} 分鐘囉！</div>
      <p class="text-xs sm:text-sm font-bold text-stone-600">起來喝口水、看看遠方的綠色植物，讓眼睛徹底放鬆一下～</p>
      <button id="btn-eye-ok" ${rem > 0 ? "disabled" : ""} class="w-full p-4 rounded-2xl border-2 transition-all ${rem > 0 ? 'bg-[#F1FAF5] border-[#B7DFC8] text-[#1E563B] cursor-default' : 'sanrio-btn bg-[#DCF2E5] hover:bg-[#CDECD9] border-[#7EC19F] text-[#1E563B] shadow-sm'}">
        <div id="eye-card-sub" class="text-xs font-black ${rem > 0 ? 'text-[#2D6E4E]' : 'text-[#276749]'}">
          ${rem > 0 ? _eyeWaitSubHtml : _eyeDoneSubHtml}
        </div>
        <div id="eye-lock-countdown" class="${rem > 0 ? 'text-4xl font-black text-[#1E563B] tracking-wider mt-1' : 'text-lg sm:text-xl font-black text-[#184B32] mt-1'}">
          ${rem > 0 ? formatMMSS(rem) : _eyeDoneMainHtml}
        </div>
      </button>
    </div>
  `, false, {
    lockClose: rem > 0,
    hideFontBtn: true,
    onClose: () => {
      _cleanupEyeRestState(rem <= 0);
      closeModal(true);
    }
  });

  const btn = document.getElementById("btn-eye-ok");
  const cdEl = document.getElementById("eye-lock-countdown");
  const subEl = document.getElementById("eye-card-sub");
  if (_eyeRestLockTimer) { clearInterval(_eyeRestLockTimer); _eyeRestLockTimer = null; }

  if (rem > 0) {
    _eyeRestLockTimer = setInterval(() => {
      const ovNow = document.getElementById("modal-overlay");
      if ((ovNow && ovNow.classList.contains("hidden")) || (btn && !document.body.contains(btn))) {
        _cleanupEyeRestState(false);
        return;
      }
      rem -= 1;
      if (rem <= 0) {
        clearInterval(_eyeRestLockTimer);
        _eyeRestLockTimer = null;
        modalLockedClose = false;
        _clearRemoteEyeRest();
        playEyeRestCompleteChime();
        if (btn) {
          btn.disabled = false;
          btn.className = "sanrio-btn w-full p-4 rounded-2xl border-2 bg-[#DCF2E5] hover:bg-[#CDECD9] border-[#7EC19F] text-[#1E563B] shadow-sm transition-all";
        }
        if (subEl) {
          subEl.className = "text-xs font-black text-[#276749]";
          subEl.innerHTML = _eyeDoneSubHtml;
        }
        if (cdEl) {
          cdEl.className = "text-lg sm:text-xl font-black text-[#184B32] mt-1";
          cdEl.innerHTML = _eyeDoneMainHtml;
        }
      } else if (cdEl) {
        cdEl.textContent = formatMMSS(rem);
      }
    }, 1000);
  }

  if (btn) {
    btn.addEventListener("click", () => {
      if (rem > 0) return;
      SFX.click();
      _cleanupEyeRestState(true);
      closeModal(true);
    });
  }
  return true;
}

function maybeTriggerPendingEyeRest(notifyRoomCode = "") {
  if (!state || state.eyeRestEnabled === false) return false;
  if (!eyeRestPending || _eyeRestModalOpen) return false;
  return triggerEyeRestModal(notifyRoomCode);
}

setInterval(() => {
  if (_eyeRestModalOpen) {
    const ovNow = document.getElementById("modal-overlay");
    const eyeBtnNow = document.getElementById("btn-eye-ok");
    if ((ovNow && ovNow.classList.contains("hidden")) || !eyeBtnNow) {
      if (_eyeRestLockTimer) { clearInterval(_eyeRestLockTimer); _eyeRestLockTimer = null; }
      _eyeRestModalOpen = false;
    } else {
      return;
    }
  }
  if (!state || state.eyeRestEnabled === false || _eyeRestModalOpen) return;
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
  eyeActiveElapsedSec += 1;
  const limitSec = Math.max(5, Math.min(60, Number(state.eyeRestIntervalMin) || 20)) * 60;
  if (eyeActiveElapsedSec >= limitSec) {
    eyeRestPending = true;
    if (!isPlayerBusyInGameplay()) {
      triggerEyeRestModal();
    }
  }
}, 1000);

document.addEventListener("DOMContentLoaded", function () {
  loadCachedCloudQuestions();
  renderHUD();
  renderMap();
  syncCloudQuestions(true);

  const scrollToWorldMap = () => {
    const el = document.getElementById("world-map-section");
    const hdr = document.getElementById("main-header");
    if (!el) return;
    const offset = (hdr ? hdr.offsetHeight : 96) + 8;
    const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };
  const npWrap = document.getElementById("hud-nameplate");
  if (npWrap) npWrap.addEventListener("click", (e) => {
    if (e.target && (e.target.id === "hud-avatar-frame" || e.target.id === "hud-custom-title")) return;
    const avB = document.getElementById("hud-avatar-frame");
    if (avB) avB.click();
  });
  const topBrandEl = document.getElementById("top-brand-bar");
  const scrollTopBtn = document.getElementById("btn-scroll-top");
  if (topBrandEl && scrollTopBtn) {
    scrollTopBtn.addEventListener("click", () => {
      SFX.click();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    if (typeof IntersectionObserver === "function") {
      const ioTop = new IntersectionObserver((entries) => {
        const outOfView = entries[0] && !entries[0].isIntersecting;
        const homeVis = !document.getElementById("view-map")?.classList.contains("hidden");
        const modalClosed = document.getElementById("modal-overlay")?.classList.contains("hidden");
        scrollTopBtn.classList.toggle("hidden", !(outOfView && homeVis && modalClosed));
      }, { threshold: 0.05 });
      ioTop.observe(topBrandEl);
    }
  }
  document.getElementById("tab-world1").addEventListener("click", () => { SFX.click(); switchWorld(1); scrollToWorldMap(); });
  document.getElementById("tab-world2").addEventListener("click", () => { SFX.click(); switchWorld(2); scrollToWorldMap(); });
  document.getElementById("tab-world3").addEventListener("click", () => { SFX.click(); switchWorld(3); scrollToWorldMap(); });
  const stagePickBtn = document.getElementById("btn-open-stage-picker");
  if (stagePickBtn) stagePickBtn.addEventListener("click", () => { SFX.click(); openHomeStagePickerModal(); });
  const homeDailyBtn = document.getElementById("btn-home-daily-quests");
  if (homeDailyBtn) homeDailyBtn.addEventListener("click", () => { SFX.click(); openDailyModal(); });

  document.getElementById("select-purin").addEventListener("click", () => {
    SFX.click(); _autoCapPrevHero = null; state.hero = "purin"; saveState(); renderHUD();
  });
  document.getElementById("select-pochacco").addEventListener("click", () => {
    SFX.click(); _autoCapPrevHero = null; state.hero = "pochacco"; saveState(); renderHUD();
  });
  const selCinn = document.getElementById("select-cinnamon");
  if (selCinn) selCinn.addEventListener("click", () => {
    SFX.click();
    if (!state.cinnamonUnlocked) {
      if (typeof getCinnamonUnlockProgress === "function" && getCinnamonUnlockProgress().qualified) {
        openCinnamonAwakenModal();
      } else {
        openMysteryHeroClueModal();
      }
      return;
    }
    _autoCapPrevHero = null; state.hero = "cinnamon"; saveState(); renderHUD();
  });
  const hudStClr = document.getElementById("hud-stat-cleared");
  if (hudStClr) hudStClr.addEventListener("click", () => {
    SFX.click();
    const ms = document.getElementById("world-map-section");
    if (ms) ms.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  const hudStTr = document.getElementById("hud-stat-treasures");
  if (hudStTr) hudStTr.addEventListener("click", () => { SFX.click(); openCollectionModal(); });
  const hudStAch = document.getElementById("hud-stat-ach");
  if (hudStAch) hudStAch.addEventListener("click", () => { SFX.click(); openAchievementsModal(); });
  const autoCapBtn = document.getElementById("btn-toggle-autocaptain");
  if (autoCapBtn) autoCapBtn.addEventListener("click", () => {
    SFX.click(); state.autoCaptain = !state.autoCaptain; saveState(); renderHUD();
  });
  const repCgBtn = document.getElementById("btn-replay-cinnamon-cg");
  if (repCgBtn) repCgBtn.addEventListener("click", () => {
    SFX.click(); openCinnamonCutsceneModal(true);
  });
  document.getElementById("btn-back-map").addEventListener("click", () => {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    SFX.click();
    if (typeof applyBattleLocalFont === "function") applyBattleLocalFont(0);
    if (battle && battle.mode === "tower" && !battle.finished && typeof openTowerLeaveConfirm === "function") {
      openTowerLeaveConfirm();
      return;
    }
    if (battle && !battle.answered && !battle.finished) {
      state.justReturnedFromBattle = { result: "retreat", fastWrong: ((battle._fastWrongStreak || 0) >= 2), at: Date.now() };
      saveState();
    }
    const fromSpec = battle && (battle.mode === "purify" || battle.mode === "tower" || battle.mode === "dungeon");
    backToMap();
    if (fromSpec && typeof openSpecialHubModal === "function") openSpecialHubModal();
  });
  document.getElementById("btn-hint").addEventListener("click", () => {
    const hasFreeHint = !battle?.pochaccoFreeHintUsed && getCollectionBonuses().pochaccoAccSet;
    if (!battle || battle.answered || battle.usedHintThisQ || ((battle.hintLeft || 0) <= 0 && !hasFreeHint)) return;
    SFX.click();
    if (hasFreeHint) {
      battle.pochaccoFreeHintUsed = true;
      battle.usedFreeHintThisQ = true;
    } else {
      battle.hintLeft -= 1;
    }
    battle.usedHintThisQ = true;
    battle.hintOpenedAt = Date.now();
    document.getElementById("q-hint-box").classList.remove("hidden");
    renderHintButton();
    renderConfidentBetUI();
    const curQ = battle.questions && battle.questions[battle.qIndex];
    if (curQ && (state.autoSpeak || CLOUD_GRADE === "G1" || CLOUD_GRADE === "G2")) {
      speakText(getSafeBattleHint(curQ));
    }
  });
  document.getElementById("btn-next-q").addEventListener("click", () => {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    SFX.click();
    if (battle.mode === "tower") {
      if (battle.shields <= 0 && battle.answered && battle.lastWrong) {
        finishTowerBattle("defeat");
        return;
      }
      const clearedF = (battle.towerFloor || 1) - 1;
      const isMainOrSubjSummit = (battle.towerSubj !== "ALL" && clearedF >= TOWER_MAX_FLOOR)
        || ((battle.towerStartFloor || 1) <= TOWER_MAX_FLOOR && clearedF === TOWER_MAX_FLOOR);
      if (isMainOrSubjSummit) {
        finishTowerBattle("summit");
        return;
      }
      if (battle._towerJustBeatBoss > 0 && !battle.lastWrong) {
        const bossF = battle._towerJustBeatBoss;
        battle._towerJustBeatBoss = 0;
        if (bossF >= 100 && bossF % 50 === 0 && battle.towerSubj === "ALL" && typeof openTowerAstralBoonModal === "function") {
          openTowerAstralBoonModal(bossF);
          return;
        }
        if (bossF <= TOWER_MAX_FLOOR || bossF % 10 === 0) {
          openTowerBlessingModal(bossF);
          return;
        }
      }
      if (battle.towerStartTs && (Date.now() - battle.towerStartTs) >= TOWER_EYECARE_MS) {
        if (typeof pauseTowerRun === "function") pauseTowerRun("eyecare");
        else finishTowerBattle("eyecare");
        return;
      }
      const keepHp = !!battle._towerBossContinue || (battle.lastWrong && ((battle.towerFloor || 1) % 5 === 0) && battle.monsterHp > 0 && battle.monsterHp < battle.monsterMaxHp);
      battle._towerBossContinue = false;
      advanceTowerToNextFloor(keepHp);
      return;
    }
    if (battle.mode === "stage" && battle.stage && battle.stage.tier === "hero" && battle.shields <= 0) {
      finishHeroDefeat();
      return;
    }
    if (battle && battle.mode === "stage" && battle.monsterHp > 0) {
      const totalQ = battle.questions.length || 6;
      const maxAllowedWrong = totalQ - Math.ceil(totalQ * 0.66); // 6 題最多錯 2 題；8 題最多錯 2 題
      if ((battle.wrongCount || 0) > maxAllowedWrong) {
        finishStageNotPassed();
        return;
      }
    }
    const isLastQ = battle.qIndex >= battle.questions.length - 1;
    if (isLastQ || (battle.mode !== "dungeon" && battle.monsterHp <= 0)) {
      finishBattle();
    } else {
      battle.qIndex += 1;
      renderBattleStatus();
      renderCurrentQuestion();
    }
  });
  document.getElementById("btn-hub-special").addEventListener("click", () => { SFX.click(); openSpecialHubModal(); });
  document.getElementById("btn-hub-home").addEventListener("click", () => { SFX.click(); openShopAndCottageModal(); });
  document.getElementById("btn-hub-book").addEventListener("click", () => {
    SFX.click();
    if (getUnclaimedAchievements().length > 0) openAchievementsModal();
    else openDailyModal();
  });
  document.getElementById("btn-guide").addEventListener("click", () => { SFX.click(); openGuideModal("cottage"); });
  document.getElementById("btn-battle-rule").addEventListener("click", () => {
    SFX.click();
    const t = (battle && (battle.mode === "tower" || battle.mode === "purify")) ? "tower" : "battle";
    openGuideModal(t);
  });
  document.getElementById("btn-beginner-open-guide").addEventListener("click", () => { SFX.click(); openGuideModal("cottage"); });
  document.getElementById("btn-beginner-dismiss").addEventListener("click", () => {
    SFX.click();
    try { sessionStorage.setItem("hide_beg_guide", "1"); } catch (e) {}
    document.getElementById("beginner-guide-bar").classList.add("hidden");
  });
  document.getElementById("btn-skill-fifty").addEventListener("click", () => {
    const usedThisQ = Number((battle && battle.usedFiftyThisQ) || 0);
    if (!battle || battle.answered || usedThisQ >= 2 || battle.fiftyLeft <= 0 || battle.confidentActive) return;
    const q = battle.questions[battle.qIndex];
    const btns = Array.from(document.querySelectorAll("#q-options button"));
    const wrongIdxs = btns.map((_, i) => i).filter(i => !btns[i].disabled && i !== q.correctIdx);
    if (wrongIdxs.length <= 1) return;
    SFX.click();
    const pickIdx = shuffle(wrongIdxs)[0];
    btns[pickIdx].disabled = true;
    btns[pickIdx].className = "p-2.5 sm:p-3.5 rounded-2xl border-2 border-stone-200 bg-stone-100 font-bold text-sm sm:text-base flex items-center gap-2.5 opacity-35 line-through";
    battle.fiftyLeft -= 1;
    battle.usedFiftyThisQ = usedThisQ + 1;
    renderBattleSkills();
    renderConfidentBetUI();
  });
  const confidentBetBtn = document.getElementById("btn-confident-bet");
  if (confidentBetBtn) {
    confidentBetBtn.addEventListener("click", () => {
      if (!battle || battle.answered || !canUseConfidentBet() || battle.usedHintThisQ || battle.usedFiftyThisQ) return;
      SFX.click();
      battle.confidentActive = !battle.confidentActive;
      renderConfidentBetUI();
      renderHintButton();
      renderBattleSkills();
    });
  }
  document.getElementById("btn-skill-heal").addEventListener("click", () => {
    if (!battle) return;
    const bMax = Math.min(getBattleVitalMeta(battle).hardCap, battle.baseMaxShields || 3);
    if (battle.healLeft <= 0 || battle.shields >= bMax) return;
    SFX.win();
    battle.shields = Math.min(bMax, battle.shields + 1);
    battle.healLeft -= 1;
    showBattleDrama("💖 寶物回復 +1！", "", 1100);
    renderBattleStatus();
  });
  document.getElementById("btn-speak-explain").addEventListener("click", () => {
    if (battle && battle.lastExplain) speakText(battle.lastExplain);
  });
  document.getElementById("btn-bag-candy").addEventListener("click", () => {
    if (!battle || battle.candyActive || !state.bag || (state.bag.item_candy || 0) <= 0) return;
    SFX.win();
    state.bag.item_candy -= 1;
    battle.candyActive = true;
    saveState();
    renderBattleSkills();
    const dr = document.getElementById("battle-bag-drawer"); if (dr) dr.classList.add("hidden");
    showBattleDrama("🍬 雙倍幸運糖生效！", "", 1100);
  });
  document.getElementById("btn-bag-shield").addEventListener("click", () => {
    if (!battle) return;
    const capMax = getBattleVitalMeta(battle).hardCap;
    if (battle.shields >= capMax || !state.bag || (state.bag.item_shield || 0) <= 0) return;
    SFX.win();
    state.bag.item_shield -= 1;
    battle.shields = Math.min(capMax, battle.shields + 2);
    saveState();
    renderBattleStatus();
    const dr = document.getElementById("battle-bag-drawer"); if (dr) dr.classList.add("hidden");
    showBattleDrama("🛡️ 回復 +2！", "", 1100);
  });
  document.getElementById("btn-bag-skip").addEventListener("click", () => {
    if (!battle || battle.answered || !state.bag || (state.bag.item_skip || 0) <= 0) return;
    const q = battle.questions && battle.questions[battle.qIndex];
    if (!q) return;
    state.bag.item_skip -= 1;
    saveState();
    const dr = document.getElementById("battle-bag-drawer"); if (dr) dr.classList.add("hidden");
    handleAnswer(q.correctIdx);
  });
  document.getElementById("btn-speak").addEventListener("click", () => {
    if (battle && battle.questions[battle.qIndex]) speakText(battle.questions[battle.qIndex].q);
  });
  document.getElementById("btn-coop-speak").addEventListener("click", () => {
    if (coop) speakText(coop.pool[coop.idx % coop.pool.length].q);
  });
  const confirmLeaveOnlineMatch = () => {
    if (onlineRoom && !onlineRoom.finished && onlineRoom.code && onlineRoom.data) {
      showModal("⚠️ 確定要離開連線對戰嗎？", `
        <div class="text-center space-y-3 py-1">
          <img src="${ASSETS.iconModalPortal}" alt="離開連線對戰" loading="lazy" decoding="async" class="w-20 h-20 mx-auto object-contain drop-shadow-sm" />
          <p class="text-sm font-black text-stone-800">目前正在連線房間 <b>${String(onlineRoom.code || "").startsWith("vip_") ? "👑 專屬 VIP 房" : `#${escapeHtmlSafe(onlineRoom.code)}`}</b> 對戰中！</p>
          <p class="text-xs font-bold text-stone-500">直接離開會通知對手結束本局（若只是誤觸，請點「繼續對戰」）。</p>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button id="ol-leave-stay" class="sanrio-btn py-2.5 rounded-2xl bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3] font-black text-sm">🛡️ 繼續對戰</button>
            <button id="ol-leave-go" class="sanrio-btn py-2.5 rounded-2xl bg-[#FDE2E6] text-[#8E2D3D] font-black text-sm border border-[#EA9AA8]">🚪 確定離開</button>
          </div>
        </div>
      `);
      document.getElementById("ol-leave-stay").addEventListener("click", () => { SFX.click(); closeModal(true); });
      document.getElementById("ol-leave-go").addEventListener("click", () => {
        SFX.click();
        if (onlineRoom && onlineRoom.code && onlineRoom.data) {
          if (typeof leaveOnlineRoomCleanly === "function") {
            leaveOnlineRoomCleanly(onlineRoom.code, onlineRoom.role, onlineRoom.myUid || "", onlineRoom.data, true);
          } else {
            const me = onlineRoom.data[onlineRoom.role] || { name: "對方" };
            if (onlineRoom.role === "host") {
              fbReq("PATCH", `rooms/${onlineRoom.code}`, { status: "closed", closedBy: "host", closedByName: me.name || "房主", lastMsg: `房主 ${me.name} 已離開房間` }).catch(() => {});
            } else {
              fbReq("PATCH", `rooms/${onlineRoom.code}`, { guest: null, guestUid: "", status: "waiting", guestLeftInMatch: true, guestLeftName: me.name || "好友", guestLeftTs: Date.now(), lastMsg: `${me.name} 已中途離開房間` }).catch(() => {});
            }
          }
        }
        if (typeof cleanupCoopAndOnline === "function") cleanupCoopAndOnline();
        closeModal(true);
        backToMap();
        if (typeof openCoopLauncher === "function") openCoopLauncher("online");
        else openSpecialHubModal();
      });
      return;
    }
    if (coop) {
      openCoopPauseConfirm(false);
      return;
    }
    backToMap();
    openSpecialHubModal();
  };
  const setSplitBlurPaused = (paused) => {
    document.querySelectorAll(".coop-split-half").forEach(el => {
      el.style.filter = paused ? "blur(8px)" : "";
      el.style.pointerEvents = paused ? "none" : "";
    });
  };
  window.openCoopPauseConfirm = function(isSplitMode = false) {
    if (!coop) { backToMap(); openSpecialHubModal(); return; }
    coop.paused = true;
    if (isSplitMode) setSplitBlurPaused(true);
    const timeHint = (coop.subMode === "vs" || coop.subMode === "bomb")
      ? `目前計時已暫停（剩餘 ${coop.timeLeft} 秒），畫面已遮罩保護公平性。`
      : "對戰已暫停，確定要結束這場雙人遊戲並回到雙人大廳嗎？";
    showModal("⏸️ 對戰暫停中", `
      <div class="text-center space-y-3 py-1">
        <img src="${ASSETS.iconModalGamepad}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" />
        <p class="text-sm font-black text-stone-800">${timeHint}</p>
        <p class="text-xs font-bold text-stone-500">若只是不小心點到，按「繼續對戰」就會立刻恢復喔！</p>
        <div class="grid grid-cols-2 gap-2 pt-1">
          <button id="coop-pause-resume" class="sanrio-btn py-2.5 rounded-2xl bg-[#D6F3E6] hover:bg-[#D6F3E6] text-[#16543E] font-black text-sm border border-[#79C7A6]">▶️ 繼續對戰</button>
          <button id="coop-pause-exit" class="sanrio-btn py-2.5 rounded-2xl bg-[#FDE2E6] hover:bg-[#FDE2E6] text-[#8E2D3D] font-black text-sm border border-[#EA9AA8]">← 回到大廳</button>
        </div>
      </div>
    `, false, { lockClose: true });
    const resBtn = document.getElementById("coop-pause-resume");
    if (resBtn) resBtn.addEventListener("click", () => {
      SFX.click();
      closeModal(true);
      if (coop) coop.paused = false;
      if (isSplitMode) setSplitBlurPaused(false);
    });
    const extBtn = document.getElementById("coop-pause-exit");
    if (extBtn) extBtn.addEventListener("click", () => {
      SFX.click();
      if (isSplitMode) setSplitBlurPaused(false);
      closeModal(true);
      if (typeof cleanupCoopAndOnline === "function") cleanupCoopAndOnline();
      backToMap();
      if (typeof openCoopLauncher === "function") openCoopLauncher("local");
      else openSpecialHubModal();
    });
  };
  document.getElementById("btn-coop-back").addEventListener("click", () => {
    SFX.click();
    confirmLeaveOnlineMatch();
  });
  window.addEventListener("popstate", () => {
    if (onlineRoom && !onlineRoom.finished) {
      try { history.pushState({ inOnlineMatch: true }, ""); } catch (e) {}
      confirmLeaveOnlineMatch();
      return;
    }
    const twOv = document.getElementById("tw-food-pokedex-overlay");
    if (twOv && typeof window._closeTaiwanFoodModal === "function") {
      window._closeTaiwanFoodModal(true);
    }
    const cosOv = document.getElementById("costume-pokedex-overlay");
    if (cosOv && typeof window._closeCostumePokedexModal === "function") {
      window._closeCostumePokedexModal(true);
    }
    const pltOv = document.getElementById("plant-pokedex-overlay");
    if (pltOv && typeof window._closePlantPokedexModal === "function") {
      window._closePlantPokedexModal(true);
    }
    const aniOv = document.getElementById("animal-pokedex-overlay");
    if (aniOv && typeof window._closeAnimalPokedexModal === "function") {
      window._closeAnimalPokedexModal(true);
    }
    const skyOv = document.getElementById("sky-pokedex-overlay");
    if (skyOv && typeof window._closeSkyPokedexModal === "function") {
      window._closeSkyPokedexModal(true);
    }
    const lmOv = document.getElementById("landmarks-pokedex-overlay") || document.getElementById("landmark-pokedex-overlay");
    if (lmOv) {
      if (typeof window._closeLandmarksPokedexModal === "function") window._closeLandmarksPokedexModal(true);
      else if (typeof window._closeLandmarkPokedexModal === "function") window._closeLandmarkPokedexModal(true);
    }
  });
  const coopFontBtn = document.getElementById("btn-coop-font");
  if (coopFontBtn) coopFontBtn.addEventListener("click", cycleCoopFontScale);
  document.getElementById("btn-sound").addEventListener("click", (e) => {
    soundMuted = !soundMuted;
    e.currentTarget.innerHTML = `<img src="./assets/images/icons/${soundMuted ? "icon_ui_mute.webp" : "icon_ui_speaker.webp"}" alt="音效" class="w-4 h-4 inline-block object-contain pointer-events-none" />`;
    if (!soundMuted) SFX.click();
  });
  document.getElementById("modal-close").addEventListener("click", () => closeModal(false));
  const modalBackSpEl = document.getElementById("modal-back-special");
  if (modalBackSpEl) modalBackSpEl.addEventListener("click", () => {
    SFX.click();
    if (typeof stopEnglishArcadeTimers === "function") stopEnglishArcadeTimers();
    if (typeof stopVocabRadio === "function") stopVocabRadio();
    if (typeof stopTfTimer === "function") stopTfTimer();
    if (typeof stopMathTimer === "function") stopMathTimer();
    if (typeof stopMonopolyTimers === "function") stopMonopolyTimers();
    if (typeof stopStarlightExamTimer === "function") stopStarlightExamTimer();
    if (typeof _modalBackHandler === "function") {
      const fn = _modalBackHandler;
      _modalBackHandler = null;
      fn();
      return;
    }
    const tgt = _modalBackTarget || "special";
    if (tgt === "vocab") openVocabDojoHub("active");
    else if (tgt === "arcade") { if (typeof openEnglishTrainingCampHub === "function") openEnglishTrainingCampHub(); else openVocabDojoHub("active"); }
    else if (tgt === "dungeon") openDungeonHub();
    else if (tgt === "tf") openTfLauncher();
    else if (tgt === "math") openMathKeypadLauncher();
    else if (tgt === "spell_solo") openSpellingLauncher();
    else if (tgt === "match_solo") openMatchLauncher();
    else if (tgt === "monopoly") openSpecialHubModal();
    else { closeModal(true); openSpecialHubModal(); }
  });
  document.getElementById("modal-overlay").addEventListener("click", (e) => {
    if (e.target.id === "modal-overlay" && !modalLockedClose) closeModal(false);
  });
  document.getElementById("btn-cloud-login").addEventListener("click", () => { SFX.click(); openCloudModal(); });
  const hpBtn = document.getElementById("btn-open-honor-pass"); if (hpBtn) hpBtn.addEventListener("click", () => { SFX.click(); openHonorPassModal(); });
  const gBtn = document.getElementById("btn-grade-switch"); if (gBtn) gBtn.addEventListener("click", () => { SFX.click(); openGradeSwitcherModal(); });
  migrateLegacyGradesIfNeeded();
  switchActiveGrade(state.activeGrade || "G3", true);
  try {
    const sp = new URLSearchParams(location.search || "");
    const autoRoom = (sp.get("room") || "").replace(/\D/g, "").slice(0, 4);
    if (autoRoom.length === 4) {
      try { history.replaceState(null, "", location.pathname + location.hash); } catch (e2) {}
      setTimeout(() => {
        if (typeof openCoopLauncher === "function") openCoopLauncher("online", autoRoom);
      }, 550);
    } else {
      setTimeout(() => { if (typeof checkCinnamonUnlockEvent === "function") checkCinnamonUnlockEvent(); }, 1100);
      setTimeout(() => { if (typeof openCottageWelcomeInvite === "function") openCottageWelcomeInvite(false); }, 950);
    }
  } catch (e) {}
});
// ====== 📘 AI 拍照英文單字道場（三軌建本 ＋ 完整維護 ＋ 4 階記憶遊戲） ======
function speakVocabEn(text, rate = 1.0) {
  try {
    const s = String(text || "").trim();
    if (!s) return;
    const _fallbackVocabTts = () => {
      if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;
      const u = new SpeechSynthesisUtterance(", " + s);
      u.lang = "en-US";
      u.rate = (rate <= 0.76) ? getEnSlowRate() : (rate >= 0.88 ? getEnNormRate() : rate);
      const isAndroid = /Android/i.test(navigator.userAgent || "");
      const v = (!isAndroid && typeof pickBestTtsVoice === "function") ? pickBestTtsVoice("en-US", true) : null;
      if (v) u.voice = v;
      u.volume = 1.0;
      _dispatchSafeTts(u);
    };
    if (_tryPlayEnMp3(s, rate <= 0.76, _fallbackVocabTts)) return;
    _fallbackVocabTts();
  } catch (e) {}
}

/* escapeHtmlSafe defined once above */

function normalizeVocabWord(raw) {
  const w = String((raw && raw.word) || "").trim();
  const zh = String((raw && raw.zh) || "").trim();
  if (!w || !zh) return null;
  let syls = Array.isArray(raw.syllables) ? raw.syllables.map(x => String(x).trim()).filter(Boolean) : [];
  if (syls.length === 0) {
    if (w.length >= 6) {
      const mid = Math.ceil(w.length / 2);
      syls = [w.slice(0, mid), w.slice(mid)];
    } else {
      syls = [w];
    }
  }
  const dist = Array.isArray(raw.distractorsZh)
    ? raw.distractorsZh.map(x => String(x).trim()).filter(x => x && x !== zh).slice(0, 3)
    : [];
  return {
    word: w,
    phonetic: String(raw.phonetic || "").trim(),
    pos: String(raw.pos || "n.").trim(),
    zh,
    emoji: String(raw.emoji || "📘").trim(),
    syllables: syls,
    exampleEn: String(raw.exampleEn || `I know the word ${w}.`).trim(),
    exampleZh: String(raw.exampleZh || `我認識「${zh}」這個單字。`).trim(),
    distractorsZh: dist,
    mastery: Math.max(0, Math.min(3, Number(raw.mastery || 0))),
    wrongCnt: Number(raw.wrongCnt || 0)
  };
}

function ensureVocabDecks() {
  if (!Array.isArray(state.vocabDecks)) state.vocabDecks = [];
  return state.vocabDecks;
}

const VOCAB_TEMP_TTL_MS = 7 * 24 * 60 * 60 * 1000;
function sweepExpiredVocabDecks() {
  const decks = ensureVocabDecks();
  const now = Date.now();
  let archivedCount = 0;
  decks.forEach(d => {
    if (!d.archived && d.expiresAt && now >= Number(d.expiresAt)) {
      d.archived = true;
      d.autoArchivedAt = now;
      archivedCount++;
    }
  });
  if (archivedCount > 0) saveState();
  return archivedCount;
}

function openVocabToolsSheet() {
  const gShort = getGradeMeta(CLOUD_GRADE).short;
  const curP = (state && state.enSlowPreset) || "std";
  showModal("➕ 建立單字本＆語速設定", `
    <div class="space-y-3">
      <div class="space-y-2">
        <button id="vts-new" class="sanrio-btn w-full py-3 px-3 rounded-2xl bg-gradient-to-r from-[#E2E7FF] to-[#FAD9E6] text-[#28357A] text-sm font-black shadow-sm border border-[#96A2EA]">📷 拍照／打字建立新單字本</button>
        <div class="grid grid-cols-2 gap-2">
          <button id="vts-preset" class="sanrio-btn py-2.5 px-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-300 text-emerald-900 text-xs font-black">📚 載入${gShort}單字</button>
          <button id="vts-import" class="sanrio-btn py-2.5 px-2 rounded-xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-300 text-sky-900 text-xs font-black">📋 匯入分享代碼</button>
        </div>
      </div>
      <div class="p-3 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-2">
        <div class="text-xs font-black text-sky-900">🐢 英文慢速唸語速（點選可立即試聽）</div>
        <div class="grid grid-cols-3 gap-1.5">
          ${[["slow","🐢 超慢"],["std","👌 標準"],["fast","🐇 稍快"]].map(([k, lbl]) => `
            <button data-en-spd="${k}" class="vd-spd-btn py-2 rounded-xl text-xs font-black border-2 ${curP === k ? "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]" : "bg-white text-stone-700 border-stone-200 hover:bg-sky-100"}">${lbl}</button>
          `).join("")}
        </div>
      </div>
    </div>
  `, false, { backTo: "vocab", hideFontBtn: true });

  document.getElementById("vts-new").addEventListener("click", () => { SFX.click(); openVocabCreatorModal(""); });
  document.getElementById("vts-import").addEventListener("click", () => { SFX.click(); openVocabCreatorModal("", "import"); });
  document.getElementById("vts-preset").addEventListener("click", () => { importGradePresetVocabDeck(); });
  document.querySelectorAll(".vd-spd-btn").forEach(b => {
    b.addEventListener("click", () => {
      SFX.click();
      state.enSlowPreset = b.dataset.enSpd || "std";
      saveState();
      speakSlow("apple");
      openVocabToolsSheet();
    });
  });
}

function importGradePresetVocabDeck() {
  SFX.win();
  const spellMap = { G1: SPELL_BANK_G1, G2: SPELL_BANK_G2, G3: SPELL_BANK_G3, G4: SPELL_BANK_G4, G5: SPELL_BANK_G5, G6: SPELL_BANK_G6 };
  const bank = shuffle([...(spellMap[CLOUD_GRADE] || SPELL_BANK_G3)]).slice(0, 12);
  const words = bank.map(it => {
    const ph = (typeof getPhonicsInfo === "function") ? getPhonicsInfo(it.w) : { syl: it.w, tip: "" };
    const wLow = String(it.w || "").toLowerCase();
    return normalizeVocabWord({
      word: wLow,
      emoji: it.icon || "📘",
      syllables: String(ph.syl || wLow).split(/[-·\s]+/).filter(Boolean),
      phonetic: ph.syl || "",
      pos: "n.",
      zh: it.zh || wLow,
      exampleEn: `Look! This is ${wLow}.`,
      exampleZh: `你看！這是「${it.zh || wLow}」。`
    });
  }).filter(Boolean);
  const decks = ensureVocabDecks();
  const gShort = getGradeMeta(CLOUD_GRADE).short;
  decks.unshift({
    id: "vd_preset_" + Date.now(),
    title: `${gShort} 課綱精選單字本`,
    grade: CLOUD_GRADE,
    createdAt: Date.now(),
    archived: false,
    clearedModes: {},
    masterClaimed: false,
    words
  });
  saveState();
  openVocabDojoHub("active");
  const t = document.getElementById("vd-toast");
  if (t) { t.textContent = `🎉 已匯入 ${words.length} 個 ${gShort} 精選單字！馬上點「👩‍🏫 3步帶讀」預習吧！`; t.classList.remove("hidden"); }
}

function openVocabDojoHub(activeTab = "active") {
  const autoArchivedNow = sweepExpiredVocabDecks();
  const decks = ensureVocabDecks();
  const activeList = decks.filter(d => !d.archived);
  const archivedList = decks.filter(d => d.archived);
  const showList = activeTab === "archived" ? archivedList : activeList;
  const gShort = getGradeMeta(CLOUD_GRADE).short;

  const listHtml = showList.length === 0
    ? `<div class="text-center py-6 px-4 rounded-2xl bg-indigo-50/60 border-2 border-dashed border-indigo-200 space-y-3">
         <img src="${activeTab === "archived" ? "./assets/images/icons/icon_cot_bag.webp" : ASSETS.iconModalBook}" alt="英文單字本" decoding="sync" class="w-16 h-16 mx-auto object-contain drop-shadow-sm" />
         <div class="text-sm font-black text-indigo-900">${activeTab === "archived" ? "目前沒有已封存的單字本" : "還沒有建立英文單字本喔！"}</div>
         <p class="text-xs font-bold text-stone-600">${activeTab === "archived" ? "練完的單字本封存後會收在這裡，需要時隨時還原！" : "拍下課本單字表，或直接一鍵載入本年級單字馬上開練！"}</p>
         ${activeTab === "active" ? `
           <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
             <button id="vd-empty-new" class="sanrio-btn py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#E2E7FF] to-[#FAD9E6] text-[#28357A] text-xs font-black border border-[#96A2EA]">📷 拍照／打字建本</button>
             <button id="vd-empty-preset" class="sanrio-btn py-2.5 px-3 rounded-xl bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3] text-xs font-black">📚 載入${gShort}單字</button>
           </div>
         ` : ""}
       </div>`
    : showList.map(dk => {
        const words = dk.words || [];
        const masteredCnt = words.filter(w => (w.mastery || 0) >= 3).length;
        const weakCnt = Math.max(0, words.length - masteredCnt);
        const mastPct = words.length ? Math.round((masteredCnt / words.length) * 100) : 0;
        const cm = dk.clearedModes || {};
        const ck = (k) => cm[k] ? `<span class="ml-1 inline-block px-1 rounded bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3] text-[10px]">✓</span>` : "";

        return `
          <div class="p-3 rounded-2xl border-2 ${dk.masterClaimed ? "border-amber-300 bg-gradient-to-br from-amber-50/70 via-white to-indigo-50/50" : "border-indigo-200 bg-white"} shadow-xs space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-[11px] font-black px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900">${escapeHtmlSafe(dk.grade || CLOUD_GRADE)}</span>
                  <span class="text-sm sm:text-base font-black text-stone-800">${escapeHtmlSafe(dk.title)}</span>
                  ${dk.masterClaimed ? `<span class="text-[11px] font-black px-2 py-0.5 rounded-full bg-[#FDECC8] border border-[#E5B85B] text-[#7A4A0A]">🏆 大師</span>` : ""}
                  ${(!dk.archived && dk.expiresAt) ? (() => { const dl = Math.max(1, Math.ceil((Number(dk.expiresAt) - Date.now()) / 86400000)); return `<span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">⏳ 剩${dl}天歸檔</span>`; })() : ""}
                  ${(dk.archived && dk.autoArchivedAt) ? `<span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-stone-200 text-stone-700">⏳ 7天到期歸檔</span>` : ""}
                </div>
                <div class="flex items-center gap-2 mt-1.5">
                  <div class="flex-1 h-2 rounded-full bg-stone-100 overflow-hidden border border-stone-200"><div class="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all" style="width:${mastPct}%"></div></div>
                  <span class="text-[11px] font-black ${weakCnt === 0 ? "text-emerald-600" : "text-indigo-800"} shrink-0">🌟 精通 ${masteredCnt}/${words.length}</span>
                </div>
              </div>
              ${!dk.archived ? `
                <button data-vd-edit="${dk.id}" class="vd-edit-btn shrink-0 px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-[11px] font-black text-stone-700">${renderWatercolorTextHtml("⚙️ 管理", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0")}</button>
              ` : `
                <div class="flex items-center gap-1 shrink-0">
                  <button data-vd-arch="${dk.id}" class="vd-arch-btn px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-[11px] font-black text-amber-900">📤 還原</button>
                  <button data-vd-del="${dk.id}" class="vd-del-btn px-2 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-[11px] font-black text-rose-600">🗑️</button>
                </div>
              `}
            </div>

            ${!dk.archived ? `
              <div class="space-y-1.5 pt-1 border-t border-stone-100">
                <div class="text-[11px] font-black text-emerald-700">🌱 先預習 <span class="font-bold text-stone-400">輕鬆聽讀記發音</span></div>
                <div class="grid grid-cols-3 gap-1.5">
                  <button data-vd-play="${dk.id}" data-vd-mode="teach" class="vd-play-btn sanrio-btn py-2 px-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-200 text-emerald-900 text-[11px] sm:text-xs font-black">${renderWatercolorTextHtml("👩‍🏫 3步帶讀", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
                  <button data-vd-play="${dk.id}" data-vd-mode="radio" class="vd-play-btn sanrio-btn py-2 px-1 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 text-amber-900 text-[11px] sm:text-xs font-black">${renderWatercolorTextHtml("📻 電台", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
                  <button data-vd-play="${dk.id}" data-vd-mode="flash" class="vd-play-btn sanrio-btn py-2 px-1 rounded-xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 text-sky-900 text-[11px] sm:text-xs font-black">${renderWatercolorTextHtml("🔊 閃卡", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}${ck("flash")}</button>
                </div>
              </div>
              <div class="space-y-1.5">
                <div class="text-[11px] font-black text-indigo-700">${renderWatercolorTextHtml("🎮 來闖關", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")} <span class="font-bold text-stone-400">${renderWatercolorTextHtml("集齊 4 顆 ✓ 領 +60⭐ 大師獎", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</span></div>
                <div class="grid grid-cols-2 gap-1.5">
                  <button data-vd-play="${dk.id}" data-vd-mode="memory" class="vd-play-btn sanrio-btn py-2 px-2 rounded-xl bg-[#FCE2EC] hover:bg-[#F8CFE0] border-2 border-[#ECA5C0] text-[#7A1F42] text-xs font-black shadow-2xs">${renderWatercolorTextHtml("🃏 翻牌記憶", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
                  <button data-vd-play="${dk.id}" data-vd-mode="listen" class="vd-play-btn sanrio-btn py-2 px-2 rounded-xl bg-[#E2E7FF] hover:bg-[#D2DAFF] border-2 border-[#A2AFF0] text-[#28357A] text-xs font-black shadow-2xs">${renderWatercolorTextHtml("🎧 聽音辨義", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}${ck("listen")}</button>
                  <button data-vd-play="${dk.id}" data-vd-mode="spell" class="vd-play-btn sanrio-btn py-2 px-2 rounded-xl bg-[#EFE3FF] hover:bg-[#E3D0FF] border-2 border-[#C2A4F0] text-[#4D2482] text-xs font-black shadow-2xs">${renderWatercolorTextHtml("🧩 積木拼字", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}${ck("spell")}</button>
                  <button data-vd-play="${dk.id}" data-vd-mode="sentence" class="vd-play-btn sanrio-btn py-2 px-2 rounded-xl bg-[#DCF2FC] hover:bg-[#C9E9FA] border-2 border-[#91CCE8] text-[#154E70] text-xs font-black shadow-2xs">${renderWatercolorTextHtml("💬 例句填空", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}${ck("sentence")}</button>
                </div>
              </div>
              ${weakCnt > 0 && weakCnt < words.length ? `
                <button data-vd-weak="${dk.id}" class="vd-weak-btn sanrio-btn w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-300 text-rose-800 text-xs font-black">${renderWatercolorTextHtml(`🔥 升級未滿 3★ 單字（共 ${weakCnt} 字）`, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
              ` : ""}
            ` : ""}
          </div>
        `;
      }).join("");

  if (typeof stopEnglishArcadeTimers === "function") stopEnglishArcadeTimers();
  if (activeTab === "arcade" && typeof openEnglishTrainingCampHub === "function") {
    openEnglishTrainingCampHub();
    return;
  }
  showModal("📘 AI 拍照英文單字道場", `
    <div class="space-y-2.5">
      <div class="flex items-center gap-1.5">
        <div class="grid grid-cols-2 gap-1.5 flex-1">
          <button id="btn-vd-tab-active" class="py-2 px-1.5 rounded-xl text-[11px] sm:text-xs font-black border-2 ${activeTab === "active" ? "bg-[#E2E7FF] text-[#28357A] border-[#96A2EA] shadow-2xs" : "bg-white text-stone-600 border-stone-200"}">${renderWatercolorTextHtml(`📘 單字本(${activeList.length})`, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
          <button id="btn-vd-tab-arch" class="py-2 px-1.5 rounded-xl text-[11px] sm:text-xs font-black border-2 ${activeTab === "archived" ? "bg-[#FEF0CE] text-[#7A4A0A] border-[#E8BE6E] shadow-2xs" : "bg-white text-stone-600 border-stone-200"}">${renderWatercolorTextHtml(`📦 封存(${archivedList.length})`, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
        </div>
        <button id="btn-vd-go-camp" title="前往英文互動特訓營" class="sanrio-btn shrink-0 px-2 py-2 rounded-xl bg-[#FCE1EE] hover:bg-[#F7CCE0] border-2 border-[#E69EBD] text-[#7A2448] text-[11px] sm:text-xs font-black shadow-2xs whitespace-nowrap">${renderWatercolorTextHtml("🏕️ 特訓營", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0")}</button>
        <button id="btn-vd-tools" title="建新單字本與語速設定" class="sanrio-btn shrink-0 px-2.5 py-2 rounded-xl bg-gradient-to-r from-[#E6E2FF] to-[#F3E2FF] hover:from-[#D8D2FF] hover:to-[#E8D2FF] border-2 border-[#B3A4EC] text-[#452B85] text-[11px] sm:text-xs font-black shadow-2xs whitespace-nowrap">＋ 建本</button>
      </div>
      <div id="vd-toast" class="hidden text-xs font-black text-center py-1.5 px-3 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300"></div>
      <div class="space-y-2.5">${listHtml}</div>
    </div>
  `, false, { backTo: "special" });

  if (autoArchivedNow > 0) {
    const tAuto = document.getElementById("vd-toast");
    if (tAuto) {
      tAuto.textContent = `📦 有 ${autoArchivedNow} 本到期的臨時複習本已自動歸檔至「封存」，隨時可還原！`;
      tAuto.classList.remove("hidden");
    }
  }
  document.getElementById("btn-vd-tools").addEventListener("click", () => { SFX.click(); openVocabToolsSheet(); });
  document.getElementById("btn-vd-tab-active").addEventListener("click", () => { SFX.click(); openVocabDojoHub("active"); });
  document.getElementById("btn-vd-tab-arch").addEventListener("click", () => { SFX.click(); openVocabDojoHub("archived"); });
  const btnCamp = document.getElementById("btn-vd-go-camp");
  if (btnCamp) btnCamp.addEventListener("click", () => { SFX.click(); if (typeof openEnglishTrainingCampHub === "function") openEnglishTrainingCampHub(); });
  const eNew = document.getElementById("vd-empty-new");
  if (eNew) eNew.addEventListener("click", () => { SFX.click(); openVocabCreatorModal(""); });
  const ePre = document.getElementById("vd-empty-preset");
  if (ePre) ePre.addEventListener("click", () => { importGradePresetVocabDeck(); });

  document.querySelectorAll(".vd-play-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const id = btn.getAttribute("data-vd-play");
      const mode = btn.getAttribute("data-vd-mode");
      if (mode === "teach") startVocabTeacherMode(id);
      else if (mode === "radio") startVocabRadioMode(id);
      else if (mode === "memory") startVocabMemoryMatch(id);
      else if (mode === "flash") startVocabFlashcard(id, false);
      else if (mode === "listen") startVocabListenQuiz(id, false);
      else if (mode === "spell") startVocabSpelling(id, false, "syllable");
      else if (mode === "sentence") startVocabSentenceQuiz(id, false);
    });
  });

  document.querySelectorAll(".vd-weak-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const id = btn.getAttribute("data-vd-weak");
      showModal("🔥 選擇弱點特訓模式", `
        <div class="space-y-2.5 text-center">
          <p class="text-xs font-bold text-stone-600">只會抽出這本裡還未滿 3★ 的單字集中加強！</p>
          <div class="grid grid-cols-1 gap-2">
            <button id="wk-listen" class="sanrio-btn py-3 rounded-2xl bg-[#E2E7FF] text-[#28357A] font-black text-sm border border-[#96A2EA]">🎧 弱點聽音辨義</button>
            <button id="wk-spell" class="sanrio-btn py-3 rounded-2xl bg-[#EAE0FA] text-[#4C2A78] font-black text-sm border border-[#B99BE2]">🧩 弱點積木拼字</button>
            <button id="wk-sentence" class="sanrio-btn py-3 rounded-2xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] font-black text-sm">💬 弱點例句填空</button>
          </div>
        </div>
      `, false, { backTo: "vocab" });
      document.getElementById("wk-listen").addEventListener("click", () => { SFX.click(); startVocabListenQuiz(id, true); });
      document.getElementById("wk-spell").addEventListener("click", () => { SFX.click(); startVocabSpelling(id, true, "letter"); });
      document.getElementById("wk-sentence").addEventListener("click", () => { SFX.click(); startVocabSentenceQuiz(id, true); });
    });
  });

  document.querySelectorAll(".vd-edit-btn").forEach(btn => {
    btn.addEventListener("click", () => { SFX.click(); openVocabDeckEditor(btn.getAttribute("data-vd-edit")); });
  });

  document.querySelectorAll(".vd-arch-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const id = btn.getAttribute("data-vd-arch");
      const dk = ensureVocabDecks().find(x => x.id === id);
      if (!dk) return;
      dk.archived = !dk.archived;
      if (!dk.archived) {
        delete dk.autoArchivedAt;
        if (dk.isTemp || dk.expiresAt) { dk.isTemp = true; dk.expiresAt = Date.now() + VOCAB_TEMP_TTL_MS; }
      }
      saveState();
      openVocabDojoHub(activeTab);
    });
  });

  document.querySelectorAll(".vd-del-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const id = btn.getAttribute("data-vd-del");
      const doDelete = () => {
        state.vocabDecks = ensureVocabDecks().filter(x => x.id !== id);
        saveState();
        openVocabDojoHub(activeTab);
      };
      if (typeof isParentLocked === "function" && isParentLocked()) {
        openParentPinPrompt(doDelete, "unlock");
      } else {
        doDelete();
      }
    });
  });
}

function openVocabCreatorModal(mergeTargetId = "", initialTab = "photo") {
  const apiUrl = (cloudSession && cloudSession.apiUrl) || DEFAULT_CLOUD_API_URL;
  const targetDeck = mergeTargetId ? ensureVocabDecks().find(d => d.id === mergeTargetId) : null;
  showModal(targetDeck ? `➕ 追加單字至「${targetDeck.title}」` : "📷 建立專屬英文單字本", `
    <div class="space-y-3">
      <div class="grid grid-cols-3 gap-1.5">
        <button id="vct-photo" class="py-2 rounded-xl text-xs font-black border-2 ${initialTab === "photo" ? "bg-[#E2E7FF] text-[#28357A] border-[#9AA8EE] shadow-2xs" : "bg-white text-stone-600 border-stone-200"}">${renderWatercolorTextHtml("📷 拍照辨識", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
        <button id="vct-text" class="py-2 rounded-xl text-xs font-black border-2 ${initialTab === "text" ? "bg-[#E2E7FF] text-[#28357A] border-[#9AA8EE] shadow-2xs" : "bg-white text-stone-600 border-stone-200"}">${renderWatercolorTextHtml("⌨️ 輸入單字", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
        <button id="vct-import" class="py-2 rounded-xl text-xs font-black border-2 ${initialTab === "import" ? "bg-[#E2E7FF] text-[#28357A] border-[#9AA8EE] shadow-2xs" : "bg-white text-stone-600 border-stone-200"}">${renderWatercolorTextHtml("📋 貼上代碼", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
      </div>

      <div id="vc-pane-photo" class="${initialTab === "photo" ? "" : "hidden"} space-y-2.5">
        <div class="p-3 rounded-2xl bg-indigo-50/80 border border-indigo-200 text-xs font-bold text-indigo-900 leading-relaxed">
          拍下課本單字表、習作或聯絡簿（最多可一次選 3 頁），AI 會自動辨識英文單字並補齊音標、音節與生活例句！
        </div>
        <input id="vc-file-input" type="file" accept="image/*" multiple class="block w-full text-xs font-bold text-stone-700 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border file:border-[#9AA8EE] file:text-xs file:font-black file:bg-[#E2E7FF] file:text-[#28357A] hover:file:bg-[#D2DAFF]" />
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-stone-50 border border-stone-200 text-[11px] font-black">
          <span class="text-stone-600 shrink-0">AI 模式：</span>
          <div class="grid grid-cols-2 gap-1.5 flex-1">
            <label class="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white border border-indigo-200 text-indigo-900 cursor-pointer"><input type="radio" name="vc-ai-q" value="fast" checked class="accent-indigo-500" />${renderWatercolorTextHtml("⚡ 快速(印刷字)", "w-3.5 h-3.5 inline-block object-contain align-[-2px] shrink-0")}</label>
            <label class="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white border border-purple-200 text-purple-900 cursor-pointer"><input type="radio" name="vc-ai-q" value="precise" class="accent-purple-500" />${renderWatercolorTextHtml("🧠 精準(手寫字)", "w-3.5 h-3.5 inline-block object-contain align-[-2px] shrink-0")}</label>
          </div>
        </div>
        <button id="vc-run-photo" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#E4DFFF] to-[#F4DFFF] hover:from-[#D6CEFF] hover:to-[#EAD0FF] border-2 border-[#B5A0EC] text-[#45247A] font-black text-sm shadow-2xs">${renderWatercolorTextHtml("✨ AI 辨識照片單字", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
      </div>

      <div id="vc-pane-text" class="${initialTab === "text" ? "" : "hidden"} space-y-2.5">
        <div class="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-xs font-bold text-sky-900 leading-relaxed">
          輸入或貼上英文單字（可用逗號或換行分隔，例如：<code>library, hospital, sunny, rainy</code>），AI 會自動補齊中文、音節與例句！
        </div>
        <textarea id="vc-raw-text" rows="4" placeholder="例如：&#10;library&#10;hospital&#10;supermarket&#10;bookstore" class="w-full p-3 rounded-2xl border-2 border-sky-200 text-sm font-bold focus:outline-none focus:border-sky-400"></textarea>
        <button id="vc-run-text" class="sanrio-btn w-full py-3 rounded-2xl bg-[#D7EFFA] hover:bg-[#D7EFFA] text-[#1A5478] font-black text-sm border border-[#7DBBE0]">✨ AI 自動補齊單字卡</button>
      </div>

      <div id="vc-pane-import" class="${initialTab === "import" ? "" : "hidden"} space-y-2.5">
        <div class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 leading-relaxed">
          貼上家人傳來的「單字本分享代碼（VD1:...）」或 JSON 單字陣列，免呼叫 AI 直接 1 秒匯入！
        </div>
        <textarea id="vc-import-code" rows="4" placeholder="貼上 VD1:... 或 JSON 陣列" class="w-full p-3 rounded-2xl border-2 border-emerald-200 text-xs font-mono focus:outline-none focus:border-emerald-400"></textarea>
        <button id="vc-run-import" class="sanrio-btn w-full py-3 rounded-2xl bg-[#D6F3E6] hover:bg-[#D6F3E6] text-[#16543E] font-black text-sm border border-[#79C7A6]">📥 立即解析並預覽</button>
      </div>

      <div id="vc-status" class="text-xs font-bold text-center text-indigo-700 min-h-[1.25rem]"></div>
    </div>
  `, false, { backTo: "vocab" });

  document.getElementById("vct-photo").addEventListener("click", () => { SFX.click(); openVocabCreatorModal(mergeTargetId, "photo"); });
  document.getElementById("vct-text").addEventListener("click", () => { SFX.click(); openVocabCreatorModal(mergeTargetId, "text"); });
  document.getElementById("vct-import").addEventListener("click", () => { SFX.click(); openVocabCreatorModal(mergeTargetId, "import"); });

  const setSt = (msg, isErr = false) => {
    const el = document.getElementById("vc-status");
    if (!el) return;
    el.textContent = msg;
    el.className = `text-xs font-black text-center min-h-[1.25rem] ${isErr ? "text-rose-600" : "text-indigo-700"}`;
  };

  const callVocabApi = async (payload) => {
    if (typeof cloudSession === "object" && cloudSession && cloudSession.aiAllowed === false) {
      throw new Error("目前為純存檔通行碼，未開放 AI 單字辨識功能喔！");
    }
    if (!apiUrl) throw new Error("尚未設定雲端後端 API 網址");
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "extractEnglishVocab",
        familyKey: (cloudSession && cloudSession.familyKey) || "",
        grade: CLOUD_GRADE,
        ...payload
      })
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "辨識失敗，請稍後再試");
    const list = (data.words || []).map(normalizeVocabWord).filter(Boolean);
    if (list.length === 0) throw new Error("沒有辨識到有效英文單字，請確認照片清晰度或重新輸入。");
    return list;
  };

  const fileInputEl = document.getElementById("vc-file-input");
  if (fileInputEl) {
    fileInputEl.addEventListener("change", () => {
      const fCnt = (fileInputEl.files && fileInputEl.files.length) || 0;
      if (fCnt > 0) setSt("");
    });
  }

  const btnPhoto = document.getElementById("vc-run-photo");
  if (btnPhoto) {
    btnPhoto.addEventListener("click", async () => {
      const files = Array.from((document.getElementById("vc-file-input").files) || []).slice(0, 3);
      if (files.length === 0) { setSt("⚠️ 請先拍照或選擇至少 1 張照片！", true); return; }
      btnPhoto.disabled = true;
      const vcQualEl = document.querySelector('input[name="vc-ai-q"]:checked');
      const aiQuality = vcQualEl ? vcQualEl.value : "fast";
      setSt(aiQuality === "precise" ? "🧠 精準思考辨識中（適合手寫字，約 10～18 秒）..." : "⚡ 正在壓縮並快速辨識英文單字（約 4～8 秒）...");
      try {
        const b64s = [];
        const imgMaxW = files.length >= 2 ? 1024 : 1200;
        const imgQual = files.length >= 2 ? 0.72 : 0.78;
        for (const f of files) b64s.push(await compressImageToBase64(f, imgMaxW, imgQual));
        const words = await callVocabApi({ images: b64s, aiQuality });
        SFX.win();
        openVocabPreviewModal(words, `${getGradeMeta(CLOUD_GRADE).short} 英文單字特訓`, mergeTargetId);
      } catch (err) {
        setSt("❌ " + err.message, true);
        btnPhoto.disabled = false;
      }
    });
  }

  const btnText = document.getElementById("vc-run-text");
  if (btnText) {
    btnText.addEventListener("click", async () => {
      const rawText = (document.getElementById("vc-raw-text").value || "").trim();
      if (!rawText) { setSt("⚠️ 請先輸入至少 1 個英文單字！", true); return; }
      btnText.disabled = true;
      setSt("⏳ AI 正在幫你補齊音標、音節與生活例句...");
      try {
        const words = await callVocabApi({ rawText });
        SFX.win();
        openVocabPreviewModal(words, `${getGradeMeta(CLOUD_GRADE).short} 英文單字特訓`, mergeTargetId);
      } catch (err) {
        setSt("❌ " + err.message, true);
        btnText.disabled = false;
      }
    });
  }

  const btnImport = document.getElementById("vc-run-import");
  if (btnImport) {
    btnImport.addEventListener("click", () => {
      const raw = (document.getElementById("vc-import-code").value || "").trim();
      if (!raw) { setSt("⚠️ 請貼上分享代碼或 JSON！", true); return; }
      try {
        let parsed;
        if (raw.startsWith("VD1:")) {
          parsed = JSON.parse(decodeURIComponent(escape(atob(raw.slice(4)))));
        } else {
          parsed = JSON.parse(raw);
        }
        const arr = Array.isArray(parsed) ? parsed : (parsed.words || []);
        const words = arr.map(normalizeVocabWord).filter(Boolean);
        if (words.length === 0) throw new Error("找不到有效單字資料");
        const ttl = (!Array.isArray(parsed) && parsed.title) ? parsed.title : `${getGradeMeta(CLOUD_GRADE).short} 匯入單字本`;
        SFX.win();
        openVocabPreviewModal(words, ttl, mergeTargetId);
      } catch (err) {
        setSt("❌ 代碼格式不正確：" + err.message, true);
      }
    });
  }
}

function openVocabPreviewModal(wordsList, defaultTitle, mergeTargetId = "") {
  let draftWords = wordsList.map(w => ({ ...w, checked: true }));
  let draftTitle = defaultTitle || "英文單字本";
  let isTempDraft = false;
  const activeDecks = ensureVocabDecks().filter(d => !d.archived);

  const renderPreview = () => {
    const rowsHtml = draftWords.map((w, idx) => `
      <div class="p-2.5 rounded-xl border ${w.checked ? "border-indigo-200 bg-white" : "border-stone-200 bg-stone-100 opacity-60"} space-y-1">
        <div class="flex items-center justify-between gap-2">
          <label class="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
            <input type="checkbox" data-vp-chk="${idx}" class="vp-chk w-4 h-4 accent-indigo-500 shrink-0" ${w.checked ? "checked" : ""} />
            <span class="text-sm font-black text-indigo-900 truncate">${escapeHtmlSafe(w.emoji)} ${escapeHtmlSafe(w.word)}</span>
            <span class="text-xs font-bold text-stone-600 truncate">${escapeHtmlSafe(w.zh)}</span>
          </label>
          <div class="flex items-center gap-1 shrink-0">
            <button data-vp-say="${idx}" class="vp-say px-2 py-0.5 rounded-lg bg-sky-100 text-sky-800 text-[11px] font-black">🔊</button>
            <button data-vp-edit="${idx}" class="vp-edit px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-black">✏️</button>
            <button data-vp-rm="${idx}" class="vp-rm px-2 py-0.5 rounded-lg bg-rose-100 text-rose-700 text-[11px] font-black">✕</button>
          </div>
        </div>
        <div class="text-[11px] text-stone-500 pl-6">音節：${escapeHtmlSafe((w.syllables || []).join(" · "))}｜例句：${escapeHtmlSafe(w.exampleEn)}</div>
      </div>
    `).join("");

    const mergeOpts = `<option value="">✨ 建立為全新單字本</option>` + activeDecks.map(d =>
      `<option value="${d.id}" ${d.id === mergeTargetId ? "selected" : ""}>➕ 併入現有：${escapeHtmlSafe(d.title)}（目前 ${d.words.length} 字）</option>`
    ).join("");

    showModal("✅ 10 秒確認單字清單", `
      <div class="space-y-3">
        <div class="space-y-1.5">
          <label class="text-xs font-black text-stone-700">儲存方式</label>
          <select id="vp-merge-select" class="w-full p-2.5 rounded-xl border-2 border-indigo-200 text-xs sm:text-sm font-bold bg-white">${mergeOpts}</select>
        </div>
        <div id="vp-title-wrap" class="space-y-2 ${mergeTargetId ? "hidden" : ""}">
          <div class="space-y-1">
            <label class="text-xs font-black text-stone-700">單字本名稱</label>
            <input id="vp-title" type="text" value="${escapeHtmlSafe(draftTitle)}" class="w-full p-2.5 rounded-xl border-2 border-indigo-200 text-sm font-black" />
          </div>
          <label class="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
            <input id="vp-temp-chk" type="checkbox" class="w-4 h-4 mt-0.5 accent-amber-500 shrink-0" ${isTempDraft ? "checked" : ""} />
            <span class="text-xs font-bold text-amber-900 leading-snug"><b class="font-black">⏳ 設為短期練習本</b>（7 天後自動歸檔至「📦 已封存」，不佔進行中清單且隨時可還原）</span>
          </label>
        </div>
        <div class="flex items-center justify-between text-xs font-black text-indigo-800">
          <span>已勾選 ${draftWords.filter(x => x.checked).length} / ${draftWords.length} 個單字</span>
          <button id="vp-add-one" class="px-2.5 py-1 rounded-lg bg-indigo-100 hover:bg-indigo-200 text-indigo-900 text-[11px] font-black">＋ 手動補 1 字</button>
        </div>
        <div class="space-y-1.5">${rowsHtml}</div>
        <button id="vp-save-btn" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#D6F3E6] to-[#D6F3E6] text-[#16543E] font-black text-sm border border-[#79C7A6]">💾 儲存單字本並開始挑戰</button>
      </div>
    `, false, { backTo: "vocab" });

    const mergeSel = document.getElementById("vp-merge-select");
    mergeSel.addEventListener("change", () => {
      mergeTargetId = mergeSel.value;
      document.getElementById("vp-title-wrap").classList.toggle("hidden", !!mergeTargetId);
    });
    const titleInputEl = document.getElementById("vp-title");
    if (titleInputEl) titleInputEl.addEventListener("input", () => { draftTitle = titleInputEl.value; });
    const tempChkEl = document.getElementById("vp-temp-chk");
    if (tempChkEl) tempChkEl.addEventListener("change", () => { isTempDraft = tempChkEl.checked; });

    document.querySelectorAll(".vp-chk").forEach(el => {
      el.addEventListener("change", () => {
        draftWords[Number(el.getAttribute("data-vp-chk"))].checked = el.checked;
        renderPreview();
      });
    });
    document.querySelectorAll(".vp-say").forEach(el => {
      el.addEventListener("click", () => speakVocabEn(draftWords[Number(el.getAttribute("data-vp-say"))].word, 0.95));
    });
    document.querySelectorAll(".vp-rm").forEach(el => {
      el.addEventListener("click", () => {
        draftWords.splice(Number(el.getAttribute("data-vp-rm")), 1);
        renderPreview();
      });
    });
    document.querySelectorAll(".vp-edit").forEach(el => {
      el.addEventListener("click", () => {
        const idx = Number(el.getAttribute("data-vp-edit"));
        const w = draftWords[idx];
        showModal(`✏️ 編輯單字：${w.word}`, `
          <div class="space-y-2.5">
            <div><label class="text-xs font-black text-stone-600">英文單字</label><input id="ve-w" value="${escapeHtmlSafe(w.word)}" class="w-full p-2 rounded-xl border-2 border-indigo-200 text-sm font-black" /></div>
            <div><label class="text-xs font-black text-stone-600">中文解釋</label><input id="ve-zh" value="${escapeHtmlSafe(w.zh)}" class="w-full p-2 rounded-xl border-2 border-indigo-200 text-sm font-bold" /></div>
            <div><label class="text-xs font-black text-stone-600">音節拆解（用逗號分隔，如 li,bra,ry）</label><input id="ve-syl" value="${escapeHtmlSafe((w.syllables||[]).join(","))}" class="w-full p-2 rounded-xl border-2 border-indigo-200 text-xs font-bold" /></div>
            <div><label class="text-xs font-black text-stone-600">英文例句</label><input id="ve-en" value="${escapeHtmlSafe(w.exampleEn)}" class="w-full p-2 rounded-xl border-2 border-indigo-200 text-xs font-bold" /></div>
            <div><label class="text-xs font-black text-stone-600">中文翻譯</label><input id="ve-ez" value="${escapeHtmlSafe(w.exampleZh)}" class="w-full p-2 rounded-xl border-2 border-indigo-200 text-xs font-bold" /></div>
            <div class="grid grid-cols-2 gap-2 pt-1">
              <button id="ve-cancel" class="py-2.5 rounded-xl bg-stone-200 text-stone-700 font-black text-xs">取消</button>
              <button id="ve-ok" class="py-2.5 rounded-xl bg-[#E2E7FF] text-[#28357A] font-black text-xs border border-[#96A2EA]">儲存修改</button>
            </div>
          </div>
        `, false, { backTo: "vocab" });
        document.getElementById("ve-cancel").addEventListener("click", renderPreview);
        document.getElementById("ve-ok").addEventListener("click", () => {
          const nw = document.getElementById("ve-w").value.trim();
          const nzh = document.getElementById("ve-zh").value.trim();
          if (nw && nzh) {
            w.word = nw;
            w.zh = nzh;
            w.syllables = document.getElementById("ve-syl").value.split(",").map(s => s.trim()).filter(Boolean);
            if (!w.syllables.length) w.syllables = [nw];
            w.exampleEn = document.getElementById("ve-en").value.trim() || `I like ${nw}.`;
            w.exampleZh = document.getElementById("ve-ez").value.trim() || `我認識「${nzh}」。`;
          }
          renderPreview();
        });
      });
    });

    document.getElementById("vp-add-one").addEventListener("click", () => {
      showModal("＋ 手動補加 1 個單字", `
        <div class="space-y-2.5">
          <div><label class="text-xs font-black text-stone-600">英文單字</label><input id="va-w" placeholder="例如：library" class="w-full p-2 rounded-xl border-2 border-indigo-200 text-sm font-black" /></div>
          <div><label class="text-xs font-black text-stone-600">中文解釋</label><input id="va-zh" placeholder="例如：圖書館" class="w-full p-2 rounded-xl border-2 border-indigo-200 text-sm font-bold" /></div>
          <div><label class="text-xs font-black text-stone-600">英文例句（選填）</label><input id="va-en" placeholder="例如：I read in the library." class="w-full p-2 rounded-xl border-2 border-indigo-200 text-xs font-bold" /></div>
          <div><label class="text-xs font-black text-stone-600">中文翻譯（選填）</label><input id="va-ez" placeholder="例如：我在圖書館看書。" class="w-full p-2 rounded-xl border-2 border-indigo-200 text-xs font-bold" /></div>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button id="va-cancel" class="py-2.5 rounded-xl bg-stone-200 text-stone-700 font-black text-xs">取消</button>
            <button id="va-ok" class="py-2.5 rounded-xl bg-[#E2E7FF] text-[#28357A] font-black text-xs border border-[#96A2EA]">加入清單</button>
          </div>
        </div>
      `, false, { backTo: "vocab" });
      document.getElementById("va-cancel").addEventListener("click", renderPreview);
      document.getElementById("va-ok").addEventListener("click", () => {
        const nw = (document.getElementById("va-w").value || "").trim();
        const nzh = (document.getElementById("va-zh").value || "").trim();
        if (!nw || !nzh) return;
        const item = normalizeVocabWord({
          word: nw, zh: nzh,
          exampleEn: (document.getElementById("va-en").value || "").trim() || `I know the word ${nw}.`,
          exampleZh: (document.getElementById("va-ez").value || "").trim() || `我認識「${nzh}」這個單字。`
        });
        if (item) { item.checked = true; draftWords.push(item); }
        renderPreview();
      });
    });

    document.getElementById("vp-save-btn").addEventListener("click", (ev) => {
      const saveBtn = ev.currentTarget;
      if (saveBtn && saveBtn.disabled) return;
      const picked = draftWords.filter(x => x.checked).map(({ checked, ...rest }) => rest);
      if (picked.length === 0) return;
      if (saveBtn) saveBtn.disabled = true;
      const decks = ensureVocabDecks();
      if (mergeTargetId) {
        const target = decks.find(d => d.id === mergeTargetId);
        if (target) {
          const exist = new Set(target.words.map(x => x.word.toLowerCase()));
          picked.forEach(pw => { if (!exist.has(pw.word.toLowerCase())) { exist.add(pw.word.toLowerCase()); target.words.push(pw); } });
        }
      } else {
        const titleVal = (document.getElementById("vp-title").value || draftTitle || "英文單字本").trim();
        const newDeckObj = {
          id: "vd_" + Date.now(),
          title: titleVal,
          grade: CLOUD_GRADE,
          createdAt: new Date().toISOString().slice(0, 10),
          archived: false,
          clearedModes: { flash: false, listen: false, spell: false, sentence: false },
          masterClaimed: false,
          words: picked
        };
        if (isTempDraft) {
          newDeckObj.isTemp = true;
          newDeckObj.expiresAt = Date.now() + VOCAB_TEMP_TTL_MS;
        }
        decks.unshift(newDeckObj);
      }
      saveState();
      SFX.win();
      openVocabDojoHub("active");
    });
  };
  renderPreview();
}

function openVocabDeckEditor(deckId) {
  const dk = ensureVocabDecks().find(d => d.id === deckId);
  if (!dk) return openVocabDojoHub();
  const rows = dk.words.map((w, idx) => `
    <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-indigo-100">
      <div class="min-w-0 flex-1">
        <div class="text-sm font-black text-indigo-900">${escapeHtmlSafe(w.emoji)} ${escapeHtmlSafe(w.word)} <span class="text-xs text-amber-500">${"★".repeat(w.mastery || 0)}${"☆".repeat(3 - (w.mastery || 0))}</span></div>
        <div class="text-xs font-bold text-stone-600">${escapeHtmlSafe(w.zh)}｜${escapeHtmlSafe(w.exampleEn)}</div>
      </div>
      <button data-vde-rm="${idx}" class="vde-rm px-2 py-1 rounded-lg bg-rose-100 text-rose-700 text-xs font-black shrink-0">刪除</button>
    </div>
  `).join("");

  showModal(`⚙️ 管理：${dk.title}`, `
    <div class="space-y-3">
      <div class="flex gap-2">
        <input id="vde-title" value="${escapeHtmlSafe(dk.title)}" class="flex-1 p-2 rounded-xl border-2 border-indigo-200 text-sm font-black" />
        <button id="vde-save-title" class="px-3 py-2 rounded-xl bg-[#E2E7FF] text-[#28357A] text-xs font-black shrink-0 border border-[#96A2EA]">改名</button>
      </div>
      <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl ${dk.expiresAt ? "bg-amber-50 border border-amber-300" : "bg-stone-50 border border-stone-200"}">
        <div class="text-xs font-bold ${dk.expiresAt ? "text-amber-900" : "text-stone-600"}">
          ${dk.expiresAt ? `⏳ 臨時複習本（剩 ${Math.max(1, Math.ceil((Number(dk.expiresAt) - Date.now()) / 86400000))} 天自動歸檔）` : "📌 永久單字本（不會自動歸檔）"}
        </div>
        <div class="flex items-center gap-1 shrink-0">
          ${dk.expiresAt
            ? `<button id="vde-ext-temp" class="px-2 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-900 text-[11px] font-black">+7天</button>
               <button id="vde-toggle-temp" class="px-2 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 text-[11px] font-black">轉永久</button>`
            : `<button id="vde-toggle-temp" class="px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-black">⏳ 設為7天臨時本</button>`
          }
        </div>
      </div>
      <button id="vde-add-photo" class="sanrio-btn w-full py-2.5 rounded-xl bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-900 text-xs font-black">➕ 拍照／打字追加更多單字到這本</button>
      <div id="vde-toast" class="hidden text-xs font-black text-center py-1.5 px-3 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300"></div>
      <div class="space-y-1.5">${rows}</div>
      <div class="grid grid-cols-3 gap-1.5 pt-1 border-t border-stone-200">
        <button id="vde-share" class="py-2 px-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-[11px] font-black">📲 分享代碼</button>
        <button id="vde-arch" class="py-2 px-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-black">${dk.archived ? "📤 還原" : "📦 封存"}</button>
        <button id="vde-del" class="py-2 px-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-black">🗑️ 刪除整本</button>
      </div>
    </div>
  `, false, { backTo: "vocab" });
  document.getElementById("vde-save-title").addEventListener("click", () => {
    const nv = document.getElementById("vde-title").value.trim();
    if (nv) { dk.title = nv; saveState(); SFX.click(); openVocabDeckEditor(deckId); }
  });
  const extBtn = document.getElementById("vde-ext-temp");
  if (extBtn) extBtn.addEventListener("click", () => {
    SFX.click();
    dk.isTemp = true;
    dk.expiresAt = Math.max(Date.now(), Number(dk.expiresAt || Date.now())) + VOCAB_TEMP_TTL_MS;
    delete dk.autoArchivedAt;
    saveState();
    openVocabDeckEditor(deckId);
  });
  const togTempBtn = document.getElementById("vde-toggle-temp");
  if (togTempBtn) togTempBtn.addEventListener("click", () => {
    SFX.click();
    if (dk.expiresAt) {
      dk.isTemp = false;
      delete dk.expiresAt;
      delete dk.autoArchivedAt;
    } else {
      dk.isTemp = true;
      dk.expiresAt = Date.now() + VOCAB_TEMP_TTL_MS;
    }
    saveState();
    openVocabDeckEditor(deckId);
  });
  document.getElementById("vde-add-photo").addEventListener("click", () => { SFX.click(); openVocabCreatorModal(deckId, "photo"); });
  document.querySelectorAll(".vde-rm").forEach(btn => {
    btn.addEventListener("click", () => {
      if (dk.words.length <= 1) return;
      dk.words.splice(Number(btn.getAttribute("data-vde-rm")), 1);
      saveState();
      openVocabDeckEditor(deckId);
    });
  });
  document.getElementById("vde-share").addEventListener("click", () => {
    SFX.click();
    const payload = { title: dk.title, grade: dk.grade, words: dk.words.map(w => ({ ...w, mastery: 0, wrongCnt: 0 })) };
    const code = "VD1:" + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    try { navigator.clipboard.writeText(code); } catch (e) {}
    const t = document.getElementById("vde-toast");
    if (t) { t.textContent = "✅ 已複製分享代碼！可直接傳 LINE 給另一台裝置匯入。"; t.classList.remove("hidden"); }
  });
  document.getElementById("vde-arch").addEventListener("click", () => {
    SFX.click();
    dk.archived = !dk.archived;
    if (!dk.archived) {
      delete dk.autoArchivedAt;
      if (dk.isTemp || dk.expiresAt) { dk.isTemp = true; dk.expiresAt = Date.now() + VOCAB_TEMP_TTL_MS; }
    }
    saveState();
    openVocabDojoHub(dk.archived ? "archived" : "active");
  });
  document.getElementById("vde-del").addEventListener("click", () => {
    SFX.click();
    const doDelete = () => {
      state.vocabDecks = ensureVocabDecks().filter(x => x.id !== deckId);
      saveState();
      openVocabDojoHub("active");
    };
    if (typeof isParentLocked === "function" && isParentLocked()) {
      openParentPinPrompt(doDelete, "unlock");
    } else {
      doDelete();
    }
  });
}

function getDeckPlayWords(deckId, onlyWeak) {
  const dk = ensureVocabDecks().find(d => d.id === deckId);
  if (!dk || !dk.words || dk.words.length === 0) return { dk: null, list: [] };
  const pool = onlyWeak ? dk.words.filter(w => (w.mastery || 0) < 3) : dk.words;
  return { dk, list: shuffle(pool.length > 0 ? pool : dk.words) };
}

function updateWordMastery(dk, wordText, isCorrect) {
  const target = (dk.words || []).find(w => w.word.toLowerCase() === String(wordText).toLowerCase());
  if (!target) return;
  if (isCorrect) {
    target.mastery = Math.min(3, (target.mastery || 0) + 1);
    if (typeof addPetEggProgress === "function") addPetEggProgress(1);
  } else {
    target.mastery = Math.max(0, (target.mastery || 0) - 1);
    target.wrongCnt = (target.wrongCnt || 0) + 1;
  }
  saveState();
}

function finishVocabMode(deckId, modeKey, correctCnt, totalCnt, onlyWeak) {
  const dk = ensureVocabDecks().find(d => d.id === deckId);
  if (!dk) return openVocabDojoHub();
  if (!dk.clearedModes) dk.clearedModes = { flash: false, listen: false, spell: false, sentence: false };
  const passRate = totalCnt > 0 ? (correctCnt / totalCnt) : 1;
  const passed = modeKey === "flash" || passRate >= 0.6;
  if (passed) dk.clearedModes[modeKey] = true;

  let starsWon = passed ? applySpecialQuotaStars(modeKey === "flash" ? 12 : 25) : 0;
  let expWon = passed ? (modeKey === "flash" ? 15 : 35) : 0;
  let masterBonus = false;

  const allFourDone = dk.clearedModes.flash && dk.clearedModes.listen && dk.clearedModes.spell && dk.clearedModes.sentence;
  if (passed && allFourDone && !dk.masterClaimed) {
    dk.masterClaimed = true;
    starsWon += 60;
    expWon += 80;
    masterBonus = true;
    if (typeof confetti === "function") confetti({ particleCount: 70, spread: 80, origin: { y: 0.55 } });
  }

  if (starsWon > 0) state.stars += starsWon;
  if (expWon > 0) grantExp(expWon);
  if (passed) state.bondExp = (state.bondExp || 0) + 2;
  saveState();
  renderHUD();
  if (passed) SFX.win(); else SFX.hit();

  const modeNames = { flash: "🔊 記憶閃卡", listen: "🎧 聽音辨義", spell: "🧩 積木拼字", sentence: "💬 例句填空" };
  showModal(passed ? "🎉 單字特訓完成！" : "💪 差一點點就過關囉！", `
    <div class="text-center space-y-3 py-2">
      <img src="${masterBonus ? ASSETS.badgePerfect : (passed ? ASSETS.badgePass : ASSETS.badgeEncourage)}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />
      <div class="text-base font-black text-indigo-900">${escapeHtmlSafe(dk.title)}｜${modeNames[modeKey]}</div>
      ${masterBonus ? `<div class="p-3 rounded-2xl bg-gradient-to-r from-amber-100 to-pink-100 border-2 border-amber-300 text-xs sm:text-sm font-black text-amber-950">🎊 恭喜點亮全部 4 顆單字徽章！解鎖「單字大師首次通關大獎」+60⭐、+80 經驗！</div>` : ""}
      <div class="grid grid-cols-2 gap-2 text-xs font-black">
        <div class="p-2.5 rounded-2xl bg-indigo-50 border border-indigo-200"><div class="text-stone-500">本次表現</div><div class="text-lg text-indigo-700">${correctCnt} / ${totalCnt}</div></div>
        <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-stone-500">獲得獎勵</div><div class="text-base text-amber-700">+${starsWon} ⭐ / +${expWon} 經驗</div></div>
      </div>
      ${!passed ? `<p class="text-xs font-bold text-rose-600">答對率達 60% 以上即可點亮徽章並領取獎勵，先看一次記憶閃卡再挑戰吧！</p>` : ""}
      <div class="grid grid-cols-2 gap-2 pt-1">
        <button id="vdf-retry" class="sanrio-btn py-2.5 rounded-2xl bg-[#E2E7FF] text-[#28357A] font-black text-xs sm:text-sm border border-[#96A2EA]">再練一次</button>
        <button id="vdf-hub" class="sanrio-btn py-2.5 rounded-2xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] font-black text-xs sm:text-sm">回單字道場</button>
      </div>
    </div>
  `, false, { lockClose: true });
  document.getElementById("vdf-retry").addEventListener("click", () => {
    SFX.click();
    if (maybeTriggerPendingEyeRest()) return;
    if (modeKey === "flash") startVocabFlashcard(deckId, onlyWeak);
    else if (modeKey === "listen") startVocabListenQuiz(deckId, onlyWeak);
    else if (modeKey === "spell") startVocabSpelling(deckId, onlyWeak, "syllable");
    else startVocabSentenceQuiz(deckId, onlyWeak);
  });
  document.getElementById("vdf-hub").addEventListener("click", () => { SFX.click(); if (maybeTriggerPendingEyeRest()) return; openVocabDojoHub("active"); });
}

// ===== v5.4.0 P1: 👩‍🏫 小老師 3 步帶讀模式（提前教學） =====
function startVocabTeacherMode(deckId) {
  const { dk, list } = getDeckPlayWords(deckId, false);
  if (!dk || !list.length) return openVocabDojoHub();
  let idx = 0, step = 1; // step 1: slow syllables, step 2: normal + example, step 3: quick 2-choice check
  const renderStep = () => {
    if (idx >= list.length) {
      state.stars = (state.stars || 0) + 15;
      grantExp(20);
      saveState(); renderHUD(); SFX.win();
      if (typeof confetti === "function") confetti({ particleCount: 60, spread: 70, origin: { y: 0.55 } });
      showModal("👩‍🏫 小老師帶讀完成！", `
        <div class="text-center space-y-3 py-2">
          <img src="${ASSETS.badgePerfect}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />
          <div class="text-base sm:text-lg font-black text-emerald-800">太棒了！已經把這本的 ${list.length} 個單字都預習一遍囉！</div>
          <div class="text-xs font-black text-amber-800 bg-amber-50 border border-amber-200 rounded-xl py-2">獲得預習獎勵：+15 ⭐｜+20 經驗</div>
          <div class="grid grid-cols-2 gap-2">
            <button id="vt-go-mem" class="sanrio-btn py-2.5 rounded-2xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] font-black text-xs sm:text-sm">🃏 馬上玩翻牌記憶</button>
            <button id="vt-go-hub" class="sanrio-btn py-2.5 rounded-2xl bg-[#E2E7FF] text-[#28357A] font-black text-xs sm:text-sm border border-[#96A2EA]">回單字道場</button>
          </div>
        </div>
      `, false, { lockClose: true });
      document.getElementById("vt-go-mem").addEventListener("click", () => { SFX.click(); startVocabMemoryMatch(deckId); });
      document.getElementById("vt-go-hub").addEventListener("click", () => { SFX.click(); if (maybeTriggerPendingEyeRest()) return; openVocabDojoHub("active"); });
      return;
    }
    const w = list[idx];
    const syls = (Array.isArray(w.syllables) && w.syllables.length) ? w.syllables : [w.word];
    const stepPills = [1, 2, 3].map(s => `<div class="py-1.5 px-1.5 rounded-xl text-xs sm:text-sm font-black text-center border-2 ${step === s ? "bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3] border-emerald-600 shadow-xs" : (step > s ? "bg-emerald-100 text-emerald-800 border-emerald-300" : "bg-stone-100 text-stone-600 border-stone-200")}">${step > s ? "✓ " : ""}${s === 1 ? "① 拆音節" : (s === 2 ? "② 例句跟讀" : "③ 小確認")}</div>`).join("");

    let bodyHtml = "";
    if (step === 1) {
      speakVocabEn(w.word, 0.65);
      bodyHtml = `
        <div class="p-4 rounded-3xl bg-gradient-to-br from-emerald-50 to-sky-50 border-2 border-emerald-200 text-center space-y-3">
          <div class="text-5xl">${escapeHtmlSafe(w.emoji)}</div>
          <div class="flex flex-wrap justify-center gap-1.5">
            ${syls.map((s, si) => `<span class="px-3 py-1 rounded-xl text-xl sm:text-2xl font-black border-2 ${si % 2 === 0 ? "bg-white border-emerald-300 text-emerald-800" : "bg-sky-100 border-sky-300 text-sky-900"}">${escapeHtmlSafe(s)}</span>`).join(`<span class="text-xl font-black text-stone-400 self-center">·</span>`)}
          </div>
          <div class="text-sm font-black text-stone-700">${escapeHtmlSafe(w.pos || "")} ${escapeHtmlSafe(w.zh)}</div>
          <button id="vt-slow" type="button" class="sanrio-btn px-4 py-1.5 rounded-full bg-[#D4F0EA] text-[#145549] text-xs font-black border border-[#7AC2B4]">🐢 再慢速唸一遍</button>
        </div>
        <button id="vt-next" class="sanrio-btn w-full py-3 rounded-2xl bg-[#D6F3E6] hover:bg-[#D6F3E6] text-[#16543E] font-black text-sm border border-[#79C7A6]">下一步：正常唸＋學例句 ➜</button>`;
    } else if (step === 2) {
      speakVocabEn(w.word, 0.95);
      bodyHtml = `
        <div class="p-4 rounded-3xl bg-gradient-to-br from-sky-50 to-indigo-50 border-2 border-sky-200 text-center space-y-2.5">
          <div class="text-4xl">${escapeHtmlSafe(w.emoji)}</div>
          <div class="text-2xl sm:text-3xl font-black text-indigo-900">${escapeHtmlSafe(w.word)}</div>
          <div class="text-base font-black text-pink-700">${escapeHtmlSafe(w.zh)}</div>
          <div class="p-2.5 rounded-2xl bg-white border border-sky-200 text-xs sm:text-sm space-y-0.5">
            <div class="font-black text-indigo-900">${escapeHtmlSafe(w.exampleEn || `This is ${w.word}.`)}</div>
            <div class="font-bold text-stone-600">${escapeHtmlSafe(w.exampleZh || `這是${w.zh}。`)}</div>
          </div>
          <div class="flex justify-center gap-2 pt-1">
            <button id="vt-norm" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-[#E2E7FF] text-[#28357A] text-xs font-black border border-[#96A2EA]">🔊 唸單字</button>
            <button id="vt-ex" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-[#D7EFFA] text-[#1A5478] text-xs font-black border border-[#7DBBE0]">💬 唸例句</button>
            <button id="vt-voice" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] text-xs font-black">🎙️ 開口唸</button>
          </div>
          <div class="text-[11px] font-black text-emerald-700">📣 跟著小老師大聲唸一次，記得更牢喔！</div>
        </div>
        <button id="vt-next" class="sanrio-btn w-full py-3 rounded-2xl bg-[#E2E7FF] hover:bg-[#E2E7FF] text-[#28357A] font-black text-sm border border-[#96A2EA]">下一步：馬上小確認 ➜</button>`;
    } else {
      const others = list.filter(x => x.word !== w.word);
      const distZh = others.length ? others[Math.floor(Math.random() * others.length)].zh : "大象";
      const opts = shuffle([{ zh: w.zh, ok: true }, { zh: distZh, ok: false }]);
      speakVocabEn(w.word, 0.92);
      bodyHtml = `
        <div class="p-4 rounded-3xl bg-amber-50 border-2 border-amber-200 text-center space-y-2.5">
          <div class="text-xs font-black text-amber-800">⚡ 剛學完馬上考考你：「<b>${escapeHtmlSafe(w.word)}</b>」是什麼意思？</div>
          <button id="vt-norm" type="button" class="sanrio-btn px-4 py-1.5 rounded-full bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black">🔊 再聽一次</button>
          <div class="grid grid-cols-2 gap-2.5 pt-2">
            ${opts.map((o, oi) => `<button data-vt-ok="${o.ok ? 1 : 0}" class="vt-chk-btn sanrio-btn py-3.5 px-2 rounded-2xl bg-white hover:bg-pink-50 border-2 border-amber-300 text-sm sm:text-base font-black text-stone-800">${escapeHtmlSafe(o.zh)}</button>`).join("")}
          </div>
          <div id="vt-fb" class="min-h-[20px] text-xs font-black"></div>
        </div>`;
    }

    showModal(`👩‍🏫 小老師帶讀（${idx + 1}/${list.length}）`, `
      <div class="space-y-3">
        <div class="grid grid-cols-3 gap-1.5">${stepPills}</div>
        ${bodyHtml}
      </div>
    `, false, { backTo: "vocab", gameMode: true });
    const ex = document.getElementById("vt-exit");
    if (ex) ex.addEventListener("click", () => { SFX.click(); openVocabDojoHub("active"); });
    const sl = document.getElementById("vt-slow");
    if (sl) sl.addEventListener("click", () => speakVocabEn(w.word, 0.65));
    const nm = document.getElementById("vt-norm");
    if (nm) nm.addEventListener("click", () => speakVocabEn(w.word, 0.95));
    const vv = document.getElementById("vt-voice");
    if (vv && typeof startVoiceWaveChallenge === "function") vv.addEventListener("click", () => { SFX.click(); startVoiceWaveChallenge(deckId); });
    const exb = document.getElementById("vt-ex");
    if (exb) exb.addEventListener("click", () => speakVocabEn(w.exampleEn || w.word, 0.9));
    const nx = document.getElementById("vt-next");
    if (nx) nx.addEventListener("click", () => { SFX.click(); step += 1; renderStep(); });
    let locked = false;
    document.querySelectorAll(".vt-chk-btn").forEach(b => b.addEventListener("click", () => {
      if (locked) return;
      const ok = b.dataset.vtOk === "1";
      const fb = document.getElementById("vt-fb");
      if (ok) {
        locked = true;
        SFX.attack();
        if (fb) fb.innerHTML = `<span class="text-emerald-700">✅ 記起來囉！太棒了！</span>`;
        setTimeout(() => { idx += 1; step = 1; renderStep(); }, 750);
      } else {
        SFX.hit();
        if (fb) fb.innerHTML = `<span class="text-rose-600">再試一次喔！想想 ${escapeHtmlSafe(w.emoji)} 的提示～</span>`;
      }
    }));
  };
  renderStep();
}

// ===== v5.4.0 P2: 📻 單字自動輪播電台（磨耳朵預習） =====
let _vocabRadioTimer = null;
function stopVocabRadio() {
  if (_vocabRadioTimer) { clearTimeout(_vocabRadioTimer); _vocabRadioTimer = null; }
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
}
function startVocabRadioMode(deckId) {
  stopVocabRadio();
  const { dk, list } = getDeckPlayWords(deckId, false);
  if (!dk || !list.length) return openVocabDojoHub();
  let idx = 0, playing = true, loop = true;
  const playCurrent = () => {
    stopVocabRadio();
    const w = list[idx];
    const sylStr = (Array.isArray(w.syllables) && w.syllables.length) ? w.syllables.join(" · ") : w.word;
    showModal(`📻 單字輪播電台（${idx + 1}/${list.length}）`, `
      <div class="space-y-3 text-center">
        <div class="p-5 rounded-3xl bg-gradient-to-br from-amber-50 via-white to-sky-50 border-2 border-amber-300 space-y-2 shadow-inner">
          <div class="text-5xl">${escapeHtmlSafe(w.emoji)}</div>
          <div class="text-3xl sm:text-4xl font-black text-indigo-900 tracking-wide">${escapeHtmlSafe(w.word)}</div>
          <div class="text-xs font-black text-indigo-500">音節：${escapeHtmlSafe(sylStr)}</div>
          <div class="text-lg font-black text-pink-700 pt-1">${escapeHtmlSafe(w.pos || "")} ${escapeHtmlSafe(w.zh)}</div>
          <div class="text-xs sm:text-sm font-bold text-stone-700 pt-1">${escapeHtmlSafe(w.exampleEn || "")}</div>
          <div class="text-xs font-bold text-stone-500">${escapeHtmlSafe(w.exampleZh || "")}</div>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <button id="vr-prev" class="sanrio-btn py-2 rounded-xl bg-stone-100 border border-stone-300 text-stone-700 text-xs font-black">⏮️ 上一字</button>
          <button id="vr-toggle" class="sanrio-btn py-2 rounded-xl ${playing ? "bg-[#FDECC8] text-[#7A4A0A]" : "bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3]"} text-xs font-black">${playing ? "⏸️ 暫停" : "▶️ 繼續"}</button>
          <button id="vr-next" class="sanrio-btn py-2 rounded-xl bg-stone-100 border border-stone-300 text-stone-700 text-xs font-black">⏭️ 下一字</button>
        </div>
        <div class="flex items-center justify-between text-xs px-1">
          <button id="vr-loop" class="px-3 py-1 rounded-full border font-black ${loop ? "bg-sky-100 border-sky-300 text-sky-800" : "bg-stone-100 border-stone-200 text-stone-500"}">🔁 循環播放：${loop ? "ON" : "OFF"}</button>
          
        </div>
      </div>
    `, false, { backTo: "vocab", gameMode: true, onClose: () => stopVocabRadio() });
    document.getElementById("vr-prev").addEventListener("click", () => { SFX.click(); idx = (idx - 1 + list.length) % list.length; playCurrent(); });
    document.getElementById("vr-next").addEventListener("click", () => { SFX.click(); idx = (idx + 1) % list.length; playCurrent(); });
    document.getElementById("vr-toggle").addEventListener("click", () => { SFX.click(); playing = !playing; playCurrent(); });
    document.getElementById("vr-loop").addEventListener("click", () => { SFX.click(); loop = !loop; playCurrent(); });
  
    if (!playing) return;
    speakVocabEn(w.word, 0.68);
    _vocabRadioTimer = setTimeout(() => {
      if (!playing || !document.getElementById("vr-toggle")) return;
      speakVocabEn(w.word, 0.95);
      _vocabRadioTimer = setTimeout(() => {
        if (!playing || !document.getElementById("vr-toggle")) return;
        speakText(w.zh || "");
        _vocabRadioTimer = setTimeout(() => {
          if (!playing || !document.getElementById("vr-toggle")) return;
          if (idx + 1 < list.length) { idx += 1; playCurrent(); }
          else if (loop) { idx = 0; playCurrent(); }
          else { playing = false; playCurrent(); }
        }, 2200);
      }, 1500);
    }, 1600);
  };
  playCurrent();
}

// ===== v5.4.0 G1: 🃏 單字翻牌記憶配對遊戲 =====
function startVocabMemoryMatch(deckId) {
  const { dk, list } = getDeckPlayWords(deckId, false);
  if (!dk) return openVocabDojoHub();
  if (list.length < 4) {
    showModal("🃏 翻牌記憶需要至少 4 個單字", `
      <div class="text-center space-y-3 py-2">
        <img src="${ASSETS.iconModalPhonicsCards}" alt="翻牌記憶" loading="lazy" decoding="async" class="w-16 h-16 mx-auto object-contain drop-shadow-sm" />
        <p class="text-sm font-bold text-stone-700">這本單字本目前只有 ${list.length} 個單字，追加到 4 個以上就能玩翻牌配對囉！</p>
        <button id="vm-back" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] font-black text-sm">返回單字道場</button>
      </div>
    `, false, { backTo: "vocab" });
    document.getElementById("vm-back").addEventListener("click", () => { SFX.click(); openVocabDojoHub("active"); });
    return;
  }
  const chosen = shuffle([...list]).slice(0, Math.min(6, list.length));
  const cards = shuffle(chosen.flatMap((w, pi) => [
    { cid: `e_${pi}`, pair: pi, kind: "en", label: w.word, word: w.word, matched: false },
    { cid: `z_${pi}`, pair: pi, kind: "zh", label: `${w.emoji} ${w.zh}`, word: w.word, matched: false }
  ]));
  let flipped = [], moves = 0, combo = 0, locked = false;

  const renderBoard = () => {
    const doneCount = cards.filter(c => c.matched).length / 2;
    if (doneCount === chosen.length) {
      state.stars = (state.stars || 0) + 25;
      grantExp(35);
      chosen.forEach(w => { w.mastery = Math.min(3, (w.mastery || 0) + 1); });
      saveState(); renderHUD(); SFX.win();
      if (typeof confetti === "function") confetti({ particleCount: 80, spread: 75, origin: { y: 0.55 } });
      showModal("🏆 單字翻牌大滿貫！", `
        <div class="text-center space-y-3 py-2">
          <img src="${ASSETS.badgePerfect}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />
          <div class="text-base sm:text-lg font-black text-rose-700">只用 ${moves} 步就配對完 ${chosen.length} 組單字！</div>
          <div class="text-xs font-black text-amber-800 bg-amber-50 border border-amber-200 rounded-xl py-2">獲得獎勵：+25 ⭐｜+35 經驗（單字熟練度 +1★）</div>
          <div class="grid grid-cols-2 gap-2">
            <button id="vm-again" class="sanrio-btn py-2.5 rounded-2xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] font-black text-xs sm:text-sm">🔄 再玩一盤</button>
            <button id="vm-hub" class="sanrio-btn py-2.5 rounded-2xl bg-[#E2E7FF] text-[#28357A] font-black text-xs sm:text-sm border border-[#96A2EA]">回單字道場</button>
          </div>
        </div>
      `, false, { lockClose: true });
      document.getElementById("vm-again").addEventListener("click", () => { SFX.click(); if (maybeTriggerPendingEyeRest()) return; startVocabMemoryMatch(deckId); });
      document.getElementById("vm-hub").addEventListener("click", () => { SFX.click(); if (maybeTriggerPendingEyeRest()) return; openVocabDojoHub("active"); });
      return;
    }
    showModal(`🃏 單字翻牌記憶（已配對 ${doneCount}/${chosen.length}）`, `
      <div class="space-y-2.5">
        <div class="flex items-center justify-between text-xs font-black px-2 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
          <span>🐾 步數：${moves}</span>
          <span>${combo >= 2 ? `🔥 ${combo} 連擊！` : "翻開英文卡會自動發音喔！"}</span>
        </div>
        <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
          ${cards.map((c, ci) => {
            const isOpen = c.matched || flipped.includes(ci);
            return `<button data-vm-ci="${ci}" ${isOpen ? "disabled" : ""} class="vm-card sanrio-btn min-h-[68px] p-1.5 rounded-2xl border-2 font-black text-xs sm:text-sm leading-tight flex items-center justify-center text-center break-words transition-all ${c.matched ? "bg-emerald-100 border-emerald-400 text-emerald-800" : (isOpen ? "bg-white border-pink-400 text-indigo-900 shadow-md" : "bg-gradient-to-br from-pink-400 to-rose-400 border-pink-500 text-white")}">
              ${isOpen ? escapeHtmlSafe(c.label) : "⭐"}
            </button>`;
          }).join("")}
        </div>
      </div>
    `, false, { backTo: "vocab", gameMode: true });
    document.querySelectorAll(".vm-card").forEach(btn => btn.addEventListener("click", () => {
      if (locked) return;
      const ci = Number(btn.dataset.vmCi);
      const card = cards[ci];
      if (!card || card.matched || flipped.includes(ci)) return;
      SFX.click();
      if (card.kind === "en") speakVocabEn(card.word, 0.92);
      flipped.push(ci);
      renderBoard();
      if (flipped.length === 2) {
        moves += 1;
        const [a, b] = flipped;
        if (cards[a].pair === cards[b].pair) {
          cards[a].matched = true;
          cards[b].matched = true;
          combo += 1;
          SFX.attack();
          flipped = [];
          setTimeout(renderBoard, 320);
        } else {
          combo = 0;
          locked = true;
          setTimeout(() => { flipped = []; locked = false; renderBoard(); }, 750);
        }
      }
    }));
  };
  renderBoard();
}

// Stage 1: 🔊 記憶閃卡
function startVocabFlashcard(deckId, onlyWeak = false) {
  const { dk, list } = getDeckPlayWords(deckId, onlyWeak);
  if (!dk) return openVocabDojoHub();
  let queue = [...list];
  let idx = 0, flipped = false, knownCnt = 0;

  const renderCard = () => {
    if (idx >= queue.length) {
      finishVocabMode(deckId, "flash", knownCnt, list.length, onlyWeak);
      return;
    }
    const w = queue[idx];
    speakVocabEn(w.word, 0.95);
    showModal(`🔊 記憶閃卡（${idx + 1}/${queue.length}）`, `
      <div class="space-y-3">
        <div id="vf-card" class="p-5 rounded-3xl border-2 ${flipped ? "border-amber-300 bg-amber-50/70" : "border-indigo-300 bg-gradient-to-br from-sky-50 via-white to-indigo-50"} text-center space-y-2.5 cursor-pointer shadow-sm min-h-[210px] flex flex-col justify-center">
          <div class="text-4xl">${escapeHtmlSafe(w.emoji)}</div>
          <div class="text-2xl sm:text-3xl font-black text-indigo-900 tracking-wide">${escapeHtmlSafe(w.word)}</div>
          <div class="text-xs font-black text-indigo-500">音節：${escapeHtmlSafe((w.syllables || []).join(" · "))}${w.phonetic ? ` ｜ /${escapeHtmlSafe(w.phonetic)}/` : ""}</div>
          ${flipped ? `
            <div class="pt-2 border-t border-amber-200 space-y-1.5">
              <div class="text-lg font-black text-stone-800">${escapeHtmlSafe(w.pos)} ${escapeHtmlSafe(w.zh)}</div>
              <div class="text-sm font-bold text-indigo-900">${escapeHtmlSafe(w.exampleEn)}</div>
              <div class="text-xs font-bold text-stone-600">${escapeHtmlSafe(w.exampleZh)}</div>
            </div>
          ` : `<div class="text-xs font-bold text-stone-400 pt-2">👆 點卡片翻面看中文與例句</div>`}
        </div>

        <div class="grid grid-cols-3 gap-1.5">
          <button id="vf-say-1" class="sanrio-btn py-2 rounded-xl bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black">🔊 正常唸</button>
          <button id="vf-say-slow" class="sanrio-btn py-2 rounded-xl bg-teal-100 border border-teal-300 text-teal-900 text-xs font-black">🐢 慢速唸</button>
          <button id="vf-say-ex" class="sanrio-btn py-2 rounded-xl bg-purple-100 border border-purple-300 text-purple-900 text-xs font-black">📖 唸例句</button>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <button id="vf-hard" class="sanrio-btn py-3 rounded-2xl bg-rose-100 hover:bg-rose-200 border-2 border-rose-300 text-rose-800 font-black text-sm">😵 還不熟（等等再練）</button>
          <button id="vf-ok" class="sanrio-btn py-3 rounded-2xl bg-[#D6F3E6] hover:bg-[#D6F3E6] text-[#16543E] font-black text-sm border border-[#79C7A6]">😎 我記住了 ➜</button>
        </div>
      </div>
    `, false, { backTo: "vocab", gameMode: true });
    document.getElementById("vf-card").addEventListener("click", () => { SFX.click(); flipped = !flipped; renderCard(); });
    document.getElementById("vf-say-1").addEventListener("click", () => speakVocabEn(w.word, 1.0));
    document.getElementById("vf-say-slow").addEventListener("click", () => speakVocabEn(w.word, 0.75));
    document.getElementById("vf-say-ex").addEventListener("click", () => speakVocabEn(w.exampleEn, 0.9));
    document.getElementById("vf-hard").addEventListener("click", () => {
      SFX.click();
      if (queue.length < list.length * 2) queue.push(w);
      idx++; flipped = false; renderCard();
    });
    document.getElementById("vf-ok").addEventListener("click", () => {
      SFX.win();
      knownCnt++;
      idx++; flipped = false; renderCard();
    });
  };
  renderCard();
}

// Stage 2: 🎧 聽音辨義（看字＋盲聽混搭）
function startVocabListenQuiz(deckId, onlyWeak = false) {
  const { dk, list } = getDeckPlayWords(deckId, onlyWeak);
  if (!dk) return openVocabDojoHub();
  let idx = 0, correctCnt = 0;
  const fallbackZhs = ["蘋果", "香蕉", "學校", "公園", "老師", "書本", "天氣", "開心", "跑步", "朋友"];

  const renderQ = () => {
    if (idx >= list.length) {
      finishVocabMode(deckId, "listen", correctCnt, list.length, onlyWeak);
      return;
    }
    const w = list[idx];
    const blindMode = idx % 2 === 1;
    const otherZhs = [...(w.distractorsZh || []), ...dk.words.filter(x => x.zh !== w.zh).map(x => x.zh), ...fallbackZhs]
      .filter((v, i, a) => v && v !== w.zh && a.indexOf(v) === i);
    const opts = shuffle([w.zh, ...shuffle(otherZhs).slice(0, 3)]);
    let answered = false;

    speakVocabEn(w.word, 0.95);
    showModal(`🎧 聽音辨義（${idx + 1}/${list.length}）`, `
      <div class="space-y-3">
        <div class="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-sky-50 border-2 border-indigo-200 text-center space-y-2">
          <div class="text-xs font-black text-indigo-600">${blindMode ? "🎧 盲聽挑戰！請仔細聽發音選出中文" : "👀 看字＋聽發音，選出正確中文"}</div>
          <div class="text-2xl sm:text-3xl font-black text-indigo-950">${blindMode ? "🔊 ？？？" : `${escapeHtmlSafe(w.emoji)} ${escapeHtmlSafe(w.word)}`}</div>
          <div class="flex justify-center gap-2 pt-1">
            <button id="vl-say" class="sanrio-btn px-3 py-1.5 rounded-xl bg-[#D7EFFA] text-[#1A5478] text-xs font-black border border-[#7DBBE0]">🔊 再聽一次</button>
            <button id="vl-slow" class="sanrio-btn px-3 py-1.5 rounded-xl bg-[#D4F0EA] text-[#145549] text-xs font-black border border-[#7AC2B4]">🐢 慢速唸</button>
          </div>
        </div>
        <div id="vl-opts" class="grid grid-cols-1 gap-2">
          ${opts.map((o, i) => `<button data-vl-o="${escapeHtmlSafe(o)}" class="vl-opt sanrio-btn min-h-[48px] p-3 rounded-2xl border-2 border-indigo-200 bg-white hover:bg-indigo-50 font-black text-sm sm:text-base text-left flex items-center gap-2.5"><span class="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-black shrink-0">${["A","B","C","D"][i]}</span><span>${escapeHtmlSafe(o)}</span></button>`).join("")}
        </div>
        <div id="vl-fb" class="hidden p-3 rounded-2xl border-2 text-xs sm:text-sm font-bold space-y-2"></div>
      </div>
    `, false, { backTo: "vocab", gameMode: true });
    document.getElementById("vl-say").addEventListener("click", () => speakVocabEn(w.word, 1.0));
    document.getElementById("vl-slow").addEventListener("click", () => speakVocabEn(w.word, 0.72));

    document.querySelectorAll(".vl-opt").forEach(btn => {
      btn.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const pick = btn.getAttribute("data-vl-o");
        const ok = pick === w.zh;
        updateWordMastery(dk, w.word, ok);
        if (ok) { correctCnt++; SFX.win(); } else { SFX.hit(); }
        speakVocabEn(w.word, 0.95);

        document.querySelectorAll(".vl-opt").forEach(b => {
          b.disabled = true;
          const val = b.getAttribute("data-vl-o");
          if (val === w.zh) b.className = "sanrio-btn min-h-[48px] p-3 rounded-2xl border-2 border-emerald-500 bg-emerald-100 text-emerald-900 font-black text-sm sm:text-base text-left flex items-center gap-2.5";
          else if (b === btn && !ok) b.className = "sanrio-btn min-h-[48px] p-3 rounded-2xl border-2 border-rose-400 bg-rose-100 text-rose-900 font-black text-sm sm:text-base text-left flex items-center gap-2.5";
        });

        const fb = document.getElementById("vl-fb");
        fb.classList.remove("hidden");
        fb.className = `p-3 rounded-2xl border-2 text-xs sm:text-sm font-bold space-y-2 ${ok ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-rose-50 border-rose-300 text-rose-900"}`;
        fb.innerHTML = `
          <div>${ok ? "🎉 答對了！" : "💪 沒關係再記一次！"} <b>${escapeHtmlSafe(w.word)}</b> = ${escapeHtmlSafe(w.zh)}</div>
          <div class="text-xs text-stone-600">📖 ${escapeHtmlSafe(w.exampleEn)}（${escapeHtmlSafe(w.exampleZh)}）</div>
          <button id="vl-next" class="sanrio-btn w-full py-2.5 rounded-xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] font-black text-sm">下一題 ➜</button>
        `;
        document.getElementById("vl-next").addEventListener("click", () => { SFX.click(); idx++; renderQ(); });
      });
    });
  };
  renderQ();
}

// Stage 3: 🧩 積木拼字（音節積木 / 字母積木自由切換）
function startVocabSpelling(deckId, onlyWeak = false, spellMode = "syllable") {
  const { dk, list } = getDeckPlayWords(deckId, onlyWeak);
  if (!dk) return openVocabDojoHub();
  let idx = 0, correctCnt = 0;

  const renderWord = () => {
    if (idx >= list.length) {
      finishVocabMode(deckId, "spell", correctCnt, list.length, onlyWeak);
      return;
    }
    const w = list[idx];
    const phraseWords = String(w.word || "").trim().split(/\s+/).filter(Boolean);
    const isPhrase = phraseWords.length >= 2;

    // Build targetPieces & wordGroups (for grouped letter display on phrases!)
    let targetPieces = [];
    let wordGroups = []; // array of { wordIdx, label, indices: [slotIdx...] }
    let decoyPieces = [];

    if (spellMode === "syllable") {
      if (isPhrase) {
        targetPieces = phraseWords.map(s => s.toLowerCase());
        wordGroups = [{ wordIdx: 0, indices: targetPieces.map((_, i) => i) }];
        const otherWords = (dk.words || [])
          .flatMap(x => String(x.word || "").trim().split(/\s+/))
          .map(s => s.toLowerCase())
          .filter(s => s && !targetPieces.includes(s));
        const fallbackWords = ["the", "my", "to", "a", "in", "on", "did", "was", "very", "big"].filter(s => !targetPieces.includes(s));
        decoyPieces = shuffle([...new Set([...otherWords, ...fallbackWords])]).slice(0, 2);
      } else if (Array.isArray(w.syllables) && w.syllables.length >= 2) {
        targetPieces = w.syllables.map(s => s.toLowerCase());
        wordGroups = [{ wordIdx: 0, indices: targetPieces.map((_, i) => i) }];
      } else {
        targetPieces = String(w.word || "").replace(/\s+/g, "").toLowerCase().split("");
        wordGroups = [{ wordIdx: 0, indices: targetPieces.map((_, i) => i) }];
      }
    } else {
      // Letter mode: preserve word boundaries for phrases!
      let cursor = 0;
      phraseWords.forEach((pw, wi) => {
        const letters = pw.replace(/[^a-zA-Z'-]/g, "").toLowerCase().split("");
        const idxs = [];
        letters.forEach(ch => {
          targetPieces.push(ch);
          idxs.push(cursor++);
        });
        if (idxs.length > 0) wordGroups.push({ wordIdx: wi, indices: idxs });
      });
      if (targetPieces.length === 0) {
        targetPieces = String(w.word || "").replace(/\s+/g, "").toLowerCase().split("");
        wordGroups = [{ wordIdx: 0, indices: targetPieces.map((_, i) => i) }];
      }
      decoyPieces = shuffle(["a","e","i","o","r","s","t","n","l"].filter(ch => !targetPieces.includes(ch))).slice(0, isPhrase ? 1 : 2);
    }

    const pool = shuffle([...targetPieces, ...decoyPieces].map((txt, i) => ({ id: i, txt, used: false })));
    const picked = Array(targetPieces.length).fill(null);
    const lockedGood = Array(targetPieces.length).fill(false);
    const wrongFlash = Array(targetPieces.length).fill(false);
    let cursorIdx = 0;
    let hadMistake = false;
    let solved = false;
    let statusMsg = "";
    let statusCls = "text-indigo-700";

    const findNextEmpty = (fromIdx = 0) => {
      for (let i = fromIdx; i < picked.length; i++) if (!picked[i]) return i;
      for (let i = 0; i < fromIdx; i++) if (!picked[i]) return i;
      return -1;
    };

    speakVocabEn(w.word, 0.9);

    const draw = () => {
      if (cursorIdx < 0 || cursorIdx >= picked.length || picked[cursorIdx]) {
        const nxt = findNextEmpty(Math.max(0, cursorIdx));
        if (nxt !== -1) cursorIdx = nxt;
      }
      const activeGroupIdx = wordGroups.findIndex(g => g.indices.includes(cursorIdx));

      const renderSlotBtn = (si) => {
        const p = picked[si];
        const isLocked = lockedGood[si];
        const isWrong = wrongFlash[si];
        const isCur = !solved && !p && si === cursorIdx;
        const slotW = (spellMode === "syllable" && isPhrase) ? "min-w-[62px] px-3" : (isPhrase ? "min-w-[34px] px-1.5" : "min-w-[38px] px-2.5");
        const cls = isLocked
          ? "bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3] border-emerald-600 shadow-sm cursor-default"
          : (p
            ? "bg-[#E2E7FF] hover:bg-[#E2E7FF] text-[#28357A] border-[#96A2EA] shadow-sm relative"
            : (isWrong
              ? "bg-rose-50 text-rose-500 border-rose-400 ring-2 ring-rose-300"
              : (isCur
                ? "bg-purple-50 text-purple-600 border-purple-500 ring-2 ring-purple-300 animate-pulse"
                : "bg-white text-stone-300 border-dashed border-indigo-300")));
        return `<button type="button" data-sp-slot="${si}" ${isLocked || solved ? "disabled" : ""} class="sp-slot ${slotW} h-11 rounded-xl border-2 font-black text-base transition-all ${cls}">${p ? `${escapeHtmlSafe(p.txt)}${!isLocked && !solved ? '<span class="absolute -top-1.5 -right-1 w-4 h-4 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-[9px] leading-4 font-black border border-[#EA9AA8]">×</span>' : ''}` : "_"}</button>`;
      };

      const slotsAreaHtml = (spellMode === "letter" && isPhrase && wordGroups.length >= 2)
        ? `<div class="space-y-2 py-1">
            <div class="text-center text-[11px] font-black text-purple-700">
              ✨ 片語共 ${wordGroups.length} 個單字${activeGroupIdx >= 0 ? `｜目前拼第 ${activeGroupIdx + 1} 字（${wordGroups[activeGroupIdx].indices.length} 字母）` : ""}
            </div>
            <div class="flex flex-wrap justify-center gap-2">
              ${wordGroups.map((g, gi) => {
                const isActG = !solved && gi === activeGroupIdx;
                const gAllDone = g.indices.every(si => lockedGood[si] || (solved && picked[si]));
                return `<div class="p-1.5 rounded-2xl border-2 flex flex-wrap items-center justify-center gap-1 transition-all ${gAllDone ? "bg-emerald-50/70 border-emerald-300" : (isActG ? "bg-purple-50/90 border-purple-400 shadow-xs" : "bg-white/80 border-stone-200")}">
                  <span class="text-[10px] font-black px-1.5 py-0.5 rounded-full ${isActG ? "bg-[#EAE0FA] text-[#4C2A78]" : "bg-stone-200 text-stone-600"}">${gi + 1}</span>
                  ${g.indices.map(renderSlotBtn).join("")}
                </div>`;
              }).join("")}
            </div>
          </div>`
        : `<div class="flex flex-wrap justify-center gap-1.5 py-2">${targetPieces.map((_, si) => renderSlotBtn(si)).join("")}</div>`;

      const tilesHtml = pool.map((tile, ti) => `
        <button type="button" data-sp-pick="${ti}" ${tile.used || solved ? "disabled" : ""} class="sp-pick sanrio-btn min-w-[44px] h-11 px-3 rounded-xl border-2 font-black text-base ${tile.used ? "bg-stone-100 text-stone-300 border-stone-200 opacity-40" : "bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300 shadow-sm"}">${escapeHtmlSafe(tile.txt)}</button>
      `).join("");

      const hasAnyUnlocked = picked.some((p, i) => p && !lockedGood[i]);

      showModal(`🧩 積木拼字（${idx + 1}/${list.length}）`, `
        <div class="space-y-2.5">
          <div class="grid grid-cols-3 gap-1.5">
            <button id="sp-mode-syl" class="py-1.5 rounded-xl text-[11px] font-black border-2 ${spellMode === "syllable" ? "bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2]" : "bg-white text-stone-600 border-stone-200"}">${isPhrase ? "🧩 片語積木" : "🧩 音節積木"}</button>
            <button id="sp-mode-let" class="py-1.5 rounded-xl text-[11px] font-black border-2 ${spellMode === "letter" ? "bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2]" : "bg-white text-stone-600 border-stone-200"}">🔤 字母積木</button>
            <button id="sp-mode-dict" class="py-1.5 rounded-xl text-[11px] font-black border-2 bg-indigo-50 text-indigo-800 border-indigo-300 hover:bg-indigo-100">🎧 3階聽寫</button>
          </div>
          <div class="p-3 rounded-2xl bg-purple-50 border-2 border-purple-200 text-center space-y-1.5">
            <div class="text-3xl leading-none">${escapeHtmlSafe(w.emoji)}</div>
            <div class="text-lg font-black text-purple-950">${escapeHtmlSafe(w.zh)} <span class="text-xs text-purple-600">(${escapeHtmlSafe(w.pos)})</span></div>
            <div class="flex justify-center gap-2">
              <button id="sp-say" class="sanrio-btn px-3 py-1 rounded-xl bg-[#D7EFFA] text-[#1A5478] text-xs font-black border border-[#7DBBE0]">🔊 聽發音</button>
              <button id="sp-slow" class="sanrio-btn px-2.5 py-1 rounded-xl bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black">🐢 慢速</button>
              <button id="sp-hint" class="sanrio-btn px-3 py-1 rounded-xl bg-[#FDECC8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black">💡 提示下一塊</button>
            </div>
          </div>
          ${slotsAreaHtml}
          ${!solved ? `
          <div class="flex items-center justify-center gap-2">
            <button id="sp-backspace" type="button" ${!hasAnyUnlocked ? "disabled" : ""} class="sanrio-btn px-3.5 py-1.5 rounded-xl border-2 text-xs font-black ${hasAnyUnlocked ? "bg-rose-50 hover:bg-rose-100 border-rose-300 text-rose-700" : "bg-stone-100 border-stone-200 text-stone-400 opacity-60"}">⌫ 退格</button>
            <button id="sp-clear" type="button" ${!hasAnyUnlocked ? "disabled" : ""} class="sanrio-btn px-3.5 py-1.5 rounded-xl border-2 text-xs font-black ${hasAnyUnlocked ? "bg-stone-100 hover:bg-stone-200 border-stone-300 text-stone-700" : "bg-stone-100 border-stone-200 text-stone-400 opacity-60"}">🔄 全部重來</button>
          </div>` : ""}
          <div class="flex flex-wrap justify-center gap-1.5 p-2.5 rounded-2xl bg-white border-2 border-pink-100">${tilesHtml}</div>
          <div id="sp-msg" class="text-center text-xs sm:text-sm font-black min-h-[1.25rem] ${statusCls}">${escapeHtmlSafe(statusMsg)}</div>
          ${solved ? `<button id="sp-next" class="sanrio-btn w-full py-3 rounded-2xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] font-black text-sm">下一個單字 ➜</button>` : ""}
        </div>
      `, false, { backTo: "vocab", gameMode: true });

      document.getElementById("sp-mode-syl").addEventListener("click", () => { SFX.click(); spellMode = "syllable"; renderWord(); });
      document.getElementById("sp-mode-let").addEventListener("click", () => { SFX.click(); spellMode = "letter"; renderWord(); });
      const spDict = document.getElementById("sp-mode-dict");
      if (spDict && typeof startPhonicsDictation === "function") spDict.addEventListener("click", () => { SFX.click(); startPhonicsDictation(deckId, 1); });
      document.getElementById("sp-say").addEventListener("click", () => speakVocabEn(w.word, 0.85));
      const spSl = document.getElementById("sp-slow"); if (spSl) spSl.addEventListener("click", () => speakVocabEn(w.word, getEnSlowRate()));

      const checkDone = () => {
        if (!picked.every(Boolean)) return;
        const allMatch = picked.every((p, i) => p && p.txt === targetPieces[i]);
        if (allMatch) {
          solved = true;
          for (let i = 0; i < picked.length; i++) { lockedGood[i] = true; wrongFlash[i] = false; }
          if (!hadMistake) correctCnt++;
          updateWordMastery(dk, w.word, !hadMistake);
          SFX.win();
          speakVocabEn(w.word, 0.95);
          statusMsg = `🎉 拼對了！${w.word}（${w.zh}）`;
          statusCls = "text-emerald-700";
          draw();
        } else {
          hadMistake = true;
          SFX.hit();
          let firstWrong = -1;
          for (let i = 0; i < picked.length; i++) {
            if (picked[i] && picked[i].txt === targetPieces[i]) {
              lockedGood[i] = true;
              wrongFlash[i] = false;
            } else {
              if (picked[i]) { picked[i].used = false; picked[i] = null; }
              wrongFlash[i] = true;
              if (firstWrong === -1) firstWrong = i;
            }
          }
          if (firstWrong !== -1) cursorIdx = firstWrong;
          statusMsg = "💡 綠色已經拼對囉！只要把紅框那幾格換成正確積木就好～";
          statusCls = "text-rose-600";
          draw();
        }
      };

      document.querySelectorAll(".sp-pick").forEach(btn => {
        btn.addEventListener("click", () => {
          if (solved) return;
          const ti = Number(btn.getAttribute("data-sp-pick"));
          if (pool[ti].used) return;
          const targetSlot = (!picked[cursorIdx] && cursorIdx >= 0 && cursorIdx < picked.length) ? cursorIdx : findNextEmpty(0);
          if (targetSlot === -1) return;
          SFX.click();
          pool[ti].used = true;
          picked[targetSlot] = pool[ti];
          wrongFlash[targetSlot] = false;
          const nxt = findNextEmpty(targetSlot + 1);
          if (nxt !== -1) cursorIdx = nxt;
          if (picked.every(Boolean)) checkDone();
          else draw();
        });
      });

      document.querySelectorAll(".sp-slot").forEach(btn => {
        btn.addEventListener("click", () => {
          if (solved) return;
          const si = Number(btn.getAttribute("data-sp-slot"));
          if (lockedGood[si]) return;
          SFX.click();
          if (picked[si]) {
            picked[si].used = false;
            picked[si] = null;
          }
          cursorIdx = si;
          wrongFlash[si] = false;
          draw();
        });
      });

      const bsBtn = document.getElementById("sp-backspace");
      if (bsBtn) bsBtn.addEventListener("click", () => {
        if (solved) return;
        for (let i = picked.length - 1; i >= 0; i--) {
          if (picked[i] && !lockedGood[i]) {
            SFX.click();
            picked[i].used = false;
            picked[i] = null;
            cursorIdx = i;
            wrongFlash[i] = false;
            draw();
            return;
          }
        }
      });

      const clrBtn = document.getElementById("sp-clear");
      if (clrBtn) clrBtn.addEventListener("click", () => {
        if (solved) return;
        SFX.click();
        for (let i = 0; i < picked.length; i++) {
          if (picked[i] && !lockedGood[i]) {
            picked[i].used = false;
            picked[i] = null;
            wrongFlash[i] = false;
          }
        }
        const firstOpen = findNextEmpty(0);
        if (firstOpen !== -1) cursorIdx = firstOpen;
        draw();
      });

      document.getElementById("sp-hint").addEventListener("click", () => {
        if (solved) return;
        hadMistake = true;
        // Find first empty or wrong slot
        let targetSlot = -1;
        for (let i = 0; i < picked.length; i++) {
          if (!picked[i] || picked[i].txt !== targetPieces[i]) {
            targetSlot = i;
            break;
          }
        }
        if (targetSlot === -1) return;
        if (picked[targetSlot]) {
          picked[targetSlot].used = false;
          picked[targetSlot] = null;
        }
        const need = targetPieces[targetSlot];
        let match = pool.find(t => !t.used && t.txt === need);
        if (!match) {
          // Steal from a misplaced unlocked slot if already used elsewhere
          const misplacedIdx = picked.findIndex((p, i) => p && !lockedGood[i] && p.txt === need && p.txt !== targetPieces[i]);
          if (misplacedIdx !== -1) {
            match = picked[misplacedIdx];
            picked[misplacedIdx] = null;
          }
        }
        if (match) {
          match.used = true;
          picked[targetSlot] = match;
          lockedGood[targetSlot] = true;
          wrongFlash[targetSlot] = false;
          const nxt = findNextEmpty(targetSlot + 1);
          if (nxt !== -1) cursorIdx = nxt;
          speakVocabEn(w.word, 0.85);
          if (picked.every(Boolean)) checkDone();
          else draw();
        }
      });

      const nextBtn = document.getElementById("sp-next");
      if (nextBtn) nextBtn.addEventListener("click", () => { SFX.click(); idx++; renderWord(); });
    };
    draw();
  };
  renderWord();
}
// Stage 4: 💬 情境例句填空
function startVocabSentenceQuiz(deckId, onlyWeak = false) {
  const { dk, list } = getDeckPlayWords(deckId, onlyWeak);
  if (!dk) return openVocabDojoHub();
  let idx = 0, correctCnt = 0;
  const fallbackEn = ["school", "happy", "apple", "water", "music", "sunny", "tiger", "train"];

  const renderQ = () => {
    if (idx >= list.length) {
      finishVocabMode(deckId, "sentence", correctCnt, list.length, onlyWeak);
      return;
    }
    const w = list[idx];
    const esc = w.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\b${esc}\\w*\\b`, "i");
    const blankSent = re.test(w.exampleEn)
      ? w.exampleEn.replace(re, "________")
      : `${w.exampleEn}（填入：________）`;

    const others = [...dk.words.filter(x => x.word.toLowerCase() !== w.word.toLowerCase()).map(x => x.word), ...fallbackEn]
      .filter((v, i, a) => v && v.toLowerCase() !== w.word.toLowerCase() && a.indexOf(v) === i);
    const opts = shuffle([w.word, ...shuffle(others).slice(0, 3)]);
    let answered = false;

    showModal(`💬 例句填空（${idx + 1}/${list.length}）`, `
      <div class="space-y-3">
        <div class="p-4 rounded-2xl bg-gradient-to-br from-pink-50 to-amber-50 border-2 border-pink-200 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="text-xs font-black text-pink-600">💬 選出最適合填入空格的英文單字：</div>
            <button id="vs-go-train" type="button" class="px-2 py-0.5 rounded-full bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-900 text-[10px] font-black shrink-0">🧱 切換火車重組</button>
          </div>
          <div class="text-base sm:text-lg font-black text-stone-800 leading-relaxed">${escapeHtmlSafe(blankSent)}</div>
          <div class="text-xs sm:text-sm font-bold text-stone-600">中文提示：${escapeHtmlSafe(w.exampleZh)}</div>
        </div>
        <div class="grid ${opts.some(o => String(o).length > 10 || /\s/.test(String(o))) ? "grid-cols-1" : "grid-cols-2"} gap-2">
          ${opts.map((o, i) => `<button data-vs-o="${escapeHtmlSafe(o)}" class="vs-opt sanrio-btn min-h-[48px] p-3 rounded-2xl border-2 border-pink-200 bg-white hover:bg-pink-50 font-black text-sm sm:text-base flex items-center gap-2 text-left"><span class="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-xs font-black shrink-0">${["A","B","C","D"][i]}</span><span class="leading-snug whitespace-normal break-words">${escapeHtmlSafe(o)}</span></button>`).join("")}
        </div>
        <div id="vs-fb" class="hidden p-3 rounded-2xl border-2 text-xs sm:text-sm font-bold space-y-2"></div>
      </div>
    `, false, { backTo: "vocab", gameMode: true });

    const vsTr = document.getElementById("vs-go-train");
    if (vsTr && typeof startSentenceTrain === "function") vsTr.addEventListener("click", () => { SFX.click(); startSentenceTrain(deckId); });
    document.querySelectorAll(".vs-opt").forEach(btn => {
      btn.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const pick = btn.getAttribute("data-vs-o");
        const ok = pick.toLowerCase() === w.word.toLowerCase();
        updateWordMastery(dk, w.word, ok);
        if (ok) { correctCnt++; SFX.win(); } else { SFX.hit(); }
        speakVocabEn(w.exampleEn, 0.92);

        document.querySelectorAll(".vs-opt").forEach(b => {
          b.disabled = true;
          const val = b.getAttribute("data-vs-o");
          if (val.toLowerCase() === w.word.toLowerCase()) b.className = "sanrio-btn min-h-[48px] p-3 rounded-2xl border-2 border-emerald-500 bg-emerald-100 text-emerald-900 font-black text-sm sm:text-base flex items-center gap-2";
          else if (b === btn && !ok) b.className = "sanrio-btn min-h-[48px] p-3 rounded-2xl border-2 border-rose-400 bg-rose-100 text-rose-900 font-black text-sm sm:text-base flex items-center gap-2";
        });

        const fb = document.getElementById("vs-fb");
        fb.classList.remove("hidden");
        fb.className = `p-3 rounded-2xl border-2 text-xs sm:text-sm font-bold space-y-2 ${ok ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-rose-50 border-rose-300 text-rose-900"}`;
        fb.innerHTML = `
          <div>${ok ? "🎉 太棒了！完整句子唸一次給你聽：" : `💪 正確答案是 <b>${escapeHtmlSafe(w.word)}</b>（${escapeHtmlSafe(w.zh)}）：`}</div>
          <div class="text-indigo-900 font-black">${escapeHtmlSafe(w.exampleEn)}</div>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <div class="grid grid-cols-2 gap-1"><button id="vs-say-full" class="sanrio-btn py-2.5 rounded-xl bg-sky-100 border border-sky-300 text-sky-900 font-black text-[11px]">🔊 常速</button><button id="vs-say-slow" class="sanrio-btn py-2.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 font-black text-[11px]">🐢 慢速</button></div>
            <button id="vs-next" class="sanrio-btn py-2.5 rounded-xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] font-black text-sm">下一題 ➜</button>
          </div>
        `;
        document.getElementById("vs-say-full").addEventListener("click", () => speakVocabEn(w.exampleEn, 0.88));
        const vsSl = document.getElementById("vs-say-slow"); if (vsSl) vsSl.addEventListener("click", () => speakVocabEn(w.exampleEn, 0.52));
        document.getElementById("vs-next").addEventListener("click", () => { SFX.click(); idx++; renderQ(); });
      });
    });
  };
  renderQ();
}


// ====== 🥚 神秘星光寵物蛋孵化系統 ======




const WARM_EGG_RESERVE_MAX = 6;
const EGG_OVERFLOW_STARS = 15;
const EGG_OVERFLOW_BOND = 1;

function getBasePetProgressStats() {
  const basePets = (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) ? MINI_PETS.filter(p => p && !p.special) : [];
  const ownedMap = (state && state.ownedMiniPets && typeof state.ownedMiniPets === "object") ? state.ownedMiniPets : {};
  const ownedCount = basePets.filter(p => Number(ownedMap[p.id] || 0) > 0).length;
  const maxedCount = basePets.filter(p => Number(ownedMap[p.id] || 0) >= 5).length;
  return {
    basePets,
    ownedCount,
    maxedCount,
    total: basePets.length,
    allOwned: basePets.length > 0 && ownedCount >= basePets.length,
    allMaxed: basePets.length > 0 && maxedCount >= basePets.length
  };
}

function showWarmEggToast(res) {
  if (!res || (res.reserved <= 0 && res.converted <= 0) || typeof document === "undefined") return;
  const parts = [];
  if (res.reserved > 0) parts.push(`暖蛋儲備 +${res.reserved}（${Math.min(WARM_EGG_RESERVE_MAX, Number(state.warmEggReserve || 0))}/${WARM_EGG_RESERVE_MAX}）`);
  if (res.converted > 0) parts.push(`額外轉化 +${res.stars} ⭐、+${res.bond} 友誼`);
  const old = document.getElementById("warm-egg-toast");
  if (old) old.remove();
  const el = document.createElement("div");
  el.id = "warm-egg-toast";
  el.className = "fixed bottom-6 left-1/2 -translate-x-1/2 z-[125] max-w-[92vw] px-4 py-2 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5B05A] shadow-lg text-xs sm:text-sm font-black text-[#7A4A0A] text-center pointer-events-none transition-opacity duration-500";
  const wcFn = (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml : (x => x);
  el.innerHTML = wcFn(`🥚 ${parts.join("｜")}`, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5");
  document.body.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; }, 2600);
  setTimeout(() => { if (el.parentNode) el.remove(); }, 3200);
}

// v6.50.12: 分流一般答題（source: "baseAnswer"）與額外 🥚 獎勵（預設 "bonus"）
function addPetEggProgress(delta = 1, opts = {}) {
  const amt = Math.max(0, Math.floor(Number(delta) || 0));
  const out = { applied: 0, reserved: 0, converted: 0, stars: 0, bond: 0 };
  if (!state || amt <= 0) return out;
  const isBaseAnswer = !!(opts && opts.source === "baseAnswer");
  let rem = amt;

  if (state.petEgg) {
    const t = state.petEgg.target || 15;
    const prevP = Math.max(0, Math.floor(Number(state.petEgg.progress) || 0));
    if (prevP < t) {
      out.applied = Math.min(t - prevP, rem);
      state.petEgg.progress = prevP + out.applied;
      rem -= out.applied;
    }
  }

  // 平常答題絕不進暖蛋儲備、也不轉換星星／友誼
  if (rem > 0 && !isBaseAnswer) {
    const stats = getBasePetProgressStats();
    if (!stats.allMaxed) {
      const curRes = Math.max(0, Math.min(WARM_EGG_RESERVE_MAX, Math.floor(Number(state.warmEggReserve) || 0)));
      const addRes = Math.min(WARM_EGG_RESERVE_MAX - curRes, rem);
      state.warmEggReserve = curRes + addRes;
      out.reserved = addRes;
      rem -= addRes;
    }
    if (rem > 0) {
      out.converted = rem;
      out.stars = rem * EGG_OVERFLOW_STARS;
      out.bond = rem * EGG_OVERFLOW_BOND;
      state.stars = (state.stars || 0) + out.stars;
      state.bondExp = (state.bondExp || 0) + out.bond;
      if (typeof renderHUD === "function") renderHUD();
    }
  }

  const totalHandled = out.applied + out.reserved + out.converted;
  if (totalHandled > 0 && typeof ensureDaily === "function") {
    ensureDaily();
    state.weekly.eggProgress = (state.weekly.eggProgress || 0) + totalHandled;
  }
  if (!(opts && opts.silent) && (out.reserved > 0 || out.converted > 0)) {
    showWarmEggToast(out);
  }
  return out;
}

function syncPinkHamsterSister(showArrivalModal = false) {
  if (!state || !state.ownedMiniPets || typeof state.ownedMiniPets !== "object") return false;
  const mintLv = Number(state.ownedMiniPets.pet_mint_hamster || 0);
  if (mintLv < 2) return false;
  const targetLv = Math.min(5, mintLv);
  let changed = false;
  if ((state.ownedMiniPets.pet_pink_hamster || 0) !== targetLv) {
    state.ownedMiniPets.pet_pink_hamster = targetLv;
    changed = true;
  }
  const firstVisit = !state.pinkHamsterVisited;
  if (firstVisit && showArrivalModal) {
    state.pinkHamsterVisited = true;
    changed = true;
    saveState();
    const pinkPet = MINI_PETS.find(p => p.id === "pet_pink_hamster");
    const mintPet = MINI_PETS.find(p => p.id === "pet_mint_hamster");
    const dogPet = MINI_PETS.find(p => p.id === "pet_hood_dog");
    const mintName = (mintPet && typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(mintPet) : "薄荷緞帶小倉鼠";
    const dogName = (dogPet && typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(dogPet) : "戴帽小汪";
    const stIc = (tok, cls) => (typeof renderStickerIconHtml === "function") ? renderStickerIconHtml(tok, cls) : tok;
    if (pinkPet && typeof showModal === "function") {
      if (typeof SFX !== "undefined" && typeof SFX.win === "function") SFX.win();
      showModal("特別小夥伴來敲門！", `
        <div class="text-center space-y-3 py-1">
          <div class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-pink-100 border border-pink-300 text-pink-900 text-xs font-black">${stIc("✨", "w-4 h-4 inline-block object-contain")}隱藏姊妹彩蛋觸發${stIc("✨", "w-4 h-4 inline-block object-contain")}</div>
          <div class="w-40 h-40 mx-auto rounded-3xl bg-gradient-to-b from-pink-50 to-amber-50/70 border-2 border-pink-200 flex items-center justify-center p-2 shadow-sm">
            <img src="${pinkPet.portraitImg || pinkPet.img}" alt="粉紅愛心小倉鼠" class="w-36 h-36 object-contain sprite-cutout" />
          </div>
          <div class="text-lg font-black text-pink-900">「粉紅愛心小倉鼠」加入小屋啦！</div>
          <p class="text-sm font-bold text-stone-700 leading-relaxed px-2">
            咚咚咚！「${escapeHtmlSafe(mintName)}」升到 <b>${targetLv} 級</b>，散發出的香甜星星氣息把最疼妹妹的姐姐<b>「粉紅愛心小倉鼠」</b>吸引來作客囉！<br/>
            以後姐姐會跟著妹妹<b>同心同步升級</b>，一起陪你冒險喔！
          </p>
          <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-bold text-amber-900">
            ${stIc("💗", "w-4 h-4 inline-block object-contain mr-1 align-[-2px]")}專屬連攜解鎖：與妹妹同隊觸發【倉鼠姊妹花】，再配${escapeHtmlSafe(dogName)}湊三寵【汪汪與倉鼠姊妹】！
          </div>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button id="btn-pink-vis-pet" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-pink-100 hover:bg-pink-200 border-2 border-pink-300 text-pink-950 text-sm font-black inline-flex items-center justify-center gap-1">${stIc("🐾", "w-4 h-4 inline-block object-contain")}去寵物屋看看</button>
            <button id="btn-pink-vis-stay" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 text-sm font-black inline-flex items-center justify-center gap-1">${stIc("🏠", "w-4 h-4 inline-block object-contain")}留在冒險小屋</button>
          </div>
        </div>
      `, false, { lockClose: true, closeLabel: "🏠 留在小屋", titleIconImg: "./assets/images/pets/pet_pink_hamster_head.webp", onClose: () => { if (typeof openShopAndCottageModal === "function") openShopAndCottageModal(); } });
      const bPet = document.getElementById("btn-pink-vis-pet");
      if (bPet) bPet.addEventListener("click", () => { SFX.click(); openPetEggModal(); });
      const bStay = document.getElementById("btn-pink-vis-stay");
      if (bStay) bStay.addEventListener("click", () => { SFX.click(); if (typeof openShopAndCottageModal === "function") openShopAndCottageModal(); });
      return true;
    }
  } else if (changed) {
    saveState();
  }
  return false;
}

const LUCKY_PONY_MILESTONES = [10000, 20000, 30000, 40000, 50000];
function getLuckyPonyStarProgress() {
  const earned = Math.max(Number(state && state.lifetimeStarsEarned || 0), Number(state && state.stars || 0));
  let targetLv = 0;
  for (let i = 0; i < LUCKY_PONY_MILESTONES.length; i++) {
    if (earned >= LUCKY_PONY_MILESTONES[i]) targetLv = i + 1;
  }
  const nextMilestone = targetLv < 5 ? LUCKY_PONY_MILESTONES[targetLv] : LUCKY_PONY_MILESTONES[4];
  const prevMilestone = targetLv > 0 ? LUCKY_PONY_MILESTONES[targetLv - 1] : 0;
  return { earned, targetLv, prevMilestone, nextMilestone };
}

function syncLuckyPonyVisitor(showArrivalModal = false) {
  if (!state || !state.ownedMiniPets || typeof state.ownedMiniPets !== "object") return false;
  const { earned, targetLv } = getLuckyPonyStarProgress();
  if ((state.lifetimeStarsEarned || 0) < earned) state.lifetimeStarsEarned = earned;
  if (targetLv < 1) return false;
  const prevLv = Number(state.ownedMiniPets.pet_lucky_pony || 0);
  const newLv = Math.min(5, Math.max(prevLv, targetLv));
  let changed = false;
  if (prevLv !== newLv) {
    state.ownedMiniPets.pet_lucky_pony = newLv;
    changed = true;
  }
  const firstVisit = !state.luckyPonyVisited;
  if (firstVisit && showArrivalModal) {
    state.luckyPonyVisited = true;
    changed = true;
    saveState();
    const ponyPet = MINI_PETS.find(x => x.id === "pet_lucky_pony");
    const stIc = (tok, cls) => (typeof renderStickerIconHtml === "function") ? renderStickerIconHtml(tok, cls) : tok;
    if (ponyPet && typeof showModal === "function") {
      if (typeof SFX !== "undefined" && typeof SFX.win === "function") SFX.win();
      showModal("福氣小馬來敲門！", `
        <div class="text-center space-y-3 py-1">
          <div class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black">${stIc("✨", "w-4 h-4 inline-block object-contain")}累積獲得 10,000 顆星星彩蛋觸發${stIc("✨", "w-4 h-4 inline-block object-contain")}</div>
          <div class="w-40 h-40 mx-auto rounded-3xl bg-gradient-to-b from-amber-50 to-pink-50/70 border-2 border-amber-200 flex items-center justify-center p-2 shadow-sm">
            <img src="${ponyPet.portraitImg || ponyPet.img}" alt="奶油元寶小馬" class="w-36 h-36 object-contain sprite-cutout" />
          </div>
          <div class="text-lg font-black text-amber-900">「奶油元寶小馬」加入小屋啦！</div>
          <p class="text-sm font-bold text-stone-700 leading-relaxed px-2">
            噠噠噠！你已經累積獲得 <b>${earned.toLocaleString()} ⭐</b>，閃亮亮的努力把背著金元寶的<b>「奶油元寶小馬」</b>吸引來小屋作客囉！<br/>
            牠<b>不用餵點心</b>，累積獲得星星每達 <b>2 萬／3 萬／4 萬／5 萬</b>就會自動升級喔！
          </p>
          <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-bold text-amber-900">
            ${stIc("🪙", "w-4 h-4 inline-block object-contain mr-1 align-[-2px]")}專屬技能：戰鬥星星與散步叼寶星星同步加成！與獨角獸同隊觸發【雙馬星光金庫】，搭配任意 2 隻專屬連攜夥伴還會發動<b>三寵百搭加持</b>！
          </div>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button id="btn-pony-vis-pet" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-pink-100 hover:bg-pink-200 border-2 border-pink-300 text-pink-950 text-sm font-black inline-flex items-center justify-center gap-1">${stIc("🐾", "w-4 h-4 inline-block object-contain")}去寵物屋看看</button>
            <button id="btn-pony-vis-stay" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 text-sm font-black inline-flex items-center justify-center gap-1">${stIc("🏠", "w-4 h-4 inline-block object-contain")}留在冒險小屋</button>
          </div>
        </div>
      `, false, { lockClose: true, closeLabel: "🏠 留在小屋", titleIconImg: "./assets/images/icons/icon_emblem_pony.webp", onClose: () => { if (typeof openShopAndCottageModal === "function") openShopAndCottageModal(); } });
      const bPet = document.getElementById("btn-pony-vis-pet");
      if (bPet) bPet.addEventListener("click", () => { SFX.click(); openPetEggModal(); });
      const bStay = document.getElementById("btn-pony-vis-stay");
      if (bStay) bStay.addEventListener("click", () => { SFX.click(); if (typeof openShopAndCottageModal === "function") openShopAndCottageModal(); });
      return true;
    }
  } else if (changed) {
    saveState();
  }
  return false;
}

function rollPetFromEgg(eggType) {
  if (!state.ownedMiniPets || typeof state.ownedMiniPets !== "object") state.ownedMiniPets = {};
  const eggPool = MINI_PETS.filter(p => !p.special);
  const unowned = eggPool.filter(p => !state.ownedMiniPets[p.id]);
  if (eggType === "rainbow") {
    const rareUnowned = unowned.filter(p => p.rarity === "SR" || p.rarity === "SSR");
    if (rareUnowned.length > 0) return rareUnowned[Math.floor(Math.random() * rareUnowned.length)];
    if (unowned.length > 0) return unowned[Math.floor(Math.random() * unowned.length)];
    const rarePool = eggPool.filter(p => p.rarity === "SR" || p.rarity === "SSR");
    return rarePool[Math.floor(Math.random() * rarePool.length)] || eggPool[0];
  }
  // Star Egg: prioritize unowned pets first (75% chance to pick an unowned pet if any remain)
  if (unowned.length > 0 && Math.random() < 0.75) {
    return unowned[Math.floor(Math.random() * unowned.length)];
  }
  const r = Math.random();
  const targetRarity = r < 0.18 ? "SSR" : (r < 0.65 ? "SR" : "R");
  const pool = eggPool.filter(p => p.rarity === targetRarity);
  return pool[Math.floor(Math.random() * pool.length)] || eggPool[0];
}

const PET_RENAME_COST = 100;
function sanitizePetName(raw) {
  return String(raw || "").replace(/[<>"'&]/g, "").trim().slice(0, 12);
}
function getMiniPetDisplayName(pet) {
  if (!pet) return "小跟班";
  const custom = (state.miniPetNames && state.miniPetNames[pet.id]) ? String(state.miniPetNames[pet.id]).trim() : "";
  return custom || pet.name;
}

const PET_SNACK_COST = 400;
const PET_SNACKS_PER_LV = 3;
const PET_SLOT3_COST = 3000;
const PET_WALK_DAILY_ITEM_CAP = 3;

function getMaxActiveMiniPets() {
  const hasRoom2 = Array.isArray(state.unlockedRooms) && state.unlockedRooms.includes("room2");
  return (state.petSlot3Unlocked || hasRoom2) ? 3 : 2;
}

function getActivePetBonuses() {
  const owned = state.ownedMiniPets || {};
  const maxPets = getMaxActiveMiniPets();
  const activeIds = (state.activeMiniPets || []).slice(0, maxPets).filter(id => (owned[id] || 0) > 0);
  const activePets = activeIds.map(id => {
    const p = MINI_PETS.find(x => x.id === id);
    return p ? { ...p, lv: Math.min(5, owned[id] || 1) } : null;
  }).filter(Boolean);

  let expPct = 0, starPct = 0, dropBonus = 0, bondBonus = 0, atkBonus = 0, dmgPct = 0, eggBoostPct = 0, startShieldBonus = 0, hintBonus = 0;
  let walkNeed = 3, walkBonusStars = 0, walkStarMult = 1, walkItemBonusPct = 0;
  let synergy = null;

  activePets.forEach(p => {
    if (p.id === "pet_hood_dog") { expPct += p.lv * 2; if (p.lv >= 5) bondBonus += 2; }
    if (p.id === "pet_mint_hamster") { starPct += p.lv * 2; if (p.lv >= 5) walkBonusStars += 15; }
    if (p.id === "pet_pink_hamster") { expPct += p.lv * 1; bondBonus += p.lv * 1; if (p.lv >= 5) hintBonus += 1; }
    if (p.id === "pet_chinchilla") { dmgPct += p.lv * 1 + (p.lv >= 5 ? 3 : 0); eggBoostPct += p.lv * 5; }
    if (p.id === "pet_berry_cat") { dropBonus += p.lv * 0.01 + (p.lv >= 5 ? 0.03 : 0); }
    if (p.id === "pet_cloud_duck") { bondBonus += p.lv * 1; if (p.lv >= 5) starPct += 2; }
    if (p.id === "pet_star_unicorn") { atkBonus += p.lv * 2; starPct += p.lv * 1; if (p.lv >= 5) startShieldBonus += 1; }
    if (p.id === "pet_lucky_pony") { starPct += p.lv * 1; walkStarMult += p.lv * 0.06; if (p.lv >= 5) { walkBonusStars += 25; bondBonus += 1; } }
  });

  const has = (id) => activeIds.includes(id);
  const lv3OthersForUni = activePets.filter(p => p.id !== "pet_star_unicorn" && p.lv >= 3).length;
  const synergies = [];
  let hasTriSpecific = false;
  let hasNonPonyTwoPet = false;
  let hasDualHorse = false;

  // v6.50.13: 專屬三寵連攜優先；若未命中專屬三寵，則所有符合條件的雙寵連攜皆可同時並存疊加
  if (has("pet_hood_dog") && has("pet_mint_hamster") && has("pet_chinchilla")) {
    synergies.push({ icon: "🎀", name: "毛絨三寶派對", tierLabel: "三寵連攜", desc: "每 2 場即冒 🎁 叼寶＋收禮額外 +20 ⭐＋帶回戰鬥道具 +15%＋戰鬥經驗 +5%！" });
    walkNeed = 2;
    walkBonusStars += 20;
    walkItemBonusPct += 15;
    expPct += 5;
    hasTriSpecific = true;
  } else if (has("pet_hood_dog") && has("pet_mint_hamster") && has("pet_pink_hamster")) {
    synergies.push({ icon: "💗", name: "汪汪與倉鼠姊妹", tierLabel: "三寵連攜", desc: "每 2 場即冒 🎁 叼寶＋收禮額外 +20 ⭐＋戰鬥經驗 +5%＋通關友誼 +3！" });
    walkNeed = 2;
    walkBonusStars += 20;
    expPct += 5;
    bondBonus += 3;
    hasTriSpecific = true;
  } else if (has("pet_berry_cat") && has("pet_cloud_duck") && has("pet_chinchilla")) {
    synergies.push({ icon: "🍓", name: "萌寵星光茶會", tierLabel: "三寵連攜", desc: "戰鬥掉寶率 +4%＋通關友誼 +4＋戰鬥經驗 +5%！" });
    dropBonus += 0.04;
    bondBonus += 4;
    expPct += 5;
    hasTriSpecific = true;
  } else if (has("pet_star_unicorn") && lv3OthersForUni >= 2) {
    synergies.push({ icon: "🦄", name: "幻夢星夜騎士團", tierLabel: "三寵連攜", desc: "全科星光威力 +8%＋戰鬥星星 +5%＋開場多 +1 顆護盾！" });
    dmgPct += 8;
    starPct += 5;
    startShieldBonus += 1;
    hasTriSpecific = true;
  }

  if (!hasTriSpecific) {
    if (has("pet_mint_hamster") && has("pet_pink_hamster")) {
      synergies.push({ icon: "💗", name: "倉鼠姊妹花", tierLabel: "雙寵連攜", desc: "戰鬥星星 +5% ＋ 每場通關額外 +3 星光友誼！" });
      starPct += 5;
      bondBonus += 3;
      hasNonPonyTwoPet = true;
    }
    if (has("pet_hood_dog") && has("pet_mint_hamster")) {
      synergies.push({ icon: "🌟", name: "汪鼠黃金拍檔", tierLabel: "雙寵連攜", desc: "每 2 場即冒 🎁 叼寶＋收禮額外 +20 ⭐！" });
      walkNeed = Math.min(walkNeed, 2);
      walkBonusStars += 20;
      hasNonPonyTwoPet = true;
    }
    if (has("pet_chinchilla") && has("pet_mint_hamster")) {
      synergies.push({ icon: "🧁", name: "蓬鬆毛球茶會", tierLabel: "雙寵連攜", desc: "每 2 場即冒 🎁 叼寶＋收禮帶回戰鬥道具 +15%！" });
      walkNeed = Math.min(walkNeed, 2);
      walkItemBonusPct += 15;
      hasNonPonyTwoPet = true;
    }
    if (has("pet_chinchilla") && has("pet_hood_dog")) {
      synergies.push({ icon: "🌸", name: "貝雷帽探險隊", tierLabel: "雙寵連攜", desc: "戰鬥額外經驗 +8% ＋ 通關星光友誼 +2！" });
      expPct += 8;
      bondBonus += 2;
      hasNonPonyTwoPet = true;
    }
    if (has("pet_hood_dog") && has("pet_berry_cat")) {
      synergies.push({ icon: "✨", name: "貓狗好朋友", tierLabel: "雙寵連攜", desc: "每場通關額外 +3 星光友誼！" });
      bondBonus += 3;
      hasNonPonyTwoPet = true;
    }
    if (has("pet_berry_cat") && has("pet_cloud_duck")) {
      synergies.push({ icon: "🐱", name: "貓鴨午茶小隊", tierLabel: "雙寵連攜", desc: "戰鬥掉寶率 +2% ＋ 每場通關額外 +2 星光友誼！" });
      dropBonus += 0.02;
      bondBonus += 2;
      hasNonPonyTwoPet = true;
    }
    if (has("pet_mint_hamster") && has("pet_cloud_duck")) {
      synergies.push({ icon: "🍬", name: "點心尋寶隊", tierLabel: "雙寵連攜", desc: "散步叼寶獲得星星 +30%！" });
      walkStarMult = Number((walkStarMult + 0.3).toFixed(2));
      hasNonPonyTwoPet = true;
    }
    if (has("pet_lucky_pony") && has("pet_star_unicorn")) {
      synergies.push({ icon: "🪙", name: "雙馬星光金庫", tierLabel: "雙寵連攜", desc: "戰鬥星星 +5% ＋ 散步收禮額外 +20 ⭐！" });
      starPct += 5;
      walkBonusStars += 20;
      hasDualHorse = true;
    }
    if (has("pet_star_unicorn") && lv3OthersForUni >= 1) {
      synergies.push({ icon: "🌈", name: "星光守護團", tierLabel: "雙寵連攜", desc: "全科星光威力額外 +5%！" });
      dmgPct += 5;
      hasNonPonyTwoPet = true;
    }
  }

  // Three-pet wildcard bonus: Lucky Pony joins ANY non-pony 2-pet synergy (no double-dip with 雙馬星光金庫)
  if (!hasTriSpecific && !hasDualHorse && hasNonPonyTwoPet && synergies.length === 1 && has("pet_lucky_pony") && activePets.length >= 3) {
    walkBonusStars += 15;
    starPct += 3;
    synergies[0] = {
      ...synergies[0],
      tierLabel: "三寵百搭連攜",
      name: `${synergies[0].name} × 金馬加持`,
      desc: `${synergies[0].desc} 🪙 金馬百搭額外：散步收禮 +15 ⭐・戰鬥星星 +3%！`
    };
  }

  // Three-pet fallback synergy when 3 pets have no specific combo
  if (synergies.length === 0 && activePets.length >= 3) {
    synergies.push({ icon: "✨", name: "星光好夥伴", tierLabel: "三寵連攜", desc: "三隻小跟班齊心同行！戰鬥星星 +2%＋每場通關額外 +1 星光友誼！" });
    starPct += 2;
    bondBonus += 1;
  }

  synergy = synergies.length === 1
    ? synergies[0]
    : (synergies.length > 1
      ? {
          icon: synergies[0].icon,
          tierLabel: `雙寵連攜 ×${synergies.length}`,
          name: synergies.map(s => s.name).join("＋"),
          desc: synergies.map(s => `【${s.name}】${s.desc}`).join(" ")
        }
      : null);

  const eligibleAssists = activePets.filter(p => p.lv >= 3);
  const assistPet = eligibleAssists.length ? eligibleAssists[Math.floor(Math.random() * eligibleAssists.length)] : null;
  return {
    activePets, maxPets, expPct, starPct, dropBonus, bondBonus, atkBonus, dmgPct, eggBoostPct, startShieldBonus, hintBonus,
    walkNeed, walkBonusStars, walkStarMult, walkItemBonusPct, synergy, synergies, assistPet
  };
}

function claimPetWalkGift(pet) {
  const petB = getActivePetBonuses();
  const lv = Math.min(5, (state.ownedMiniPets && state.ownedMiniPets[pet.id]) || 1);
  const baseStars = lv >= 5 ? 80 : (lv >= 3 ? 50 : 35);
  const totalStars = Math.round((baseStars + petB.walkBonusStars) * petB.walkStarMult);
  state.stars = (state.stars || 0) + totalStars;
  state.petWalkClears = 0;
  state.petWalkGiftCount = (state.petWalkGiftCount || 0) + 1;
  if (typeof markDailyAction === "function") markDailyAction("petInteract", 1);

  const today = getTodayStr();
  if (!state.petWalkItemDaily || state.petWalkItemDaily.date !== today) {
    state.petWalkItemDaily = { date: today, count: 0 };
  }

  let itemMsg = "";
  const baseItemPct = lv >= 5 ? 35 : (lv >= 3 ? 20 : 0);
  const finalItemPct = baseItemPct + (petB.walkItemBonusPct || 0);
  if (finalItemPct > 0 && Math.random() * 100 < finalItemPct) {
    if (state.petWalkItemDaily.count < PET_WALK_DAILY_ITEM_CAP && typeof grantRandomBattleItem === "function") {
      state.petWalkItemDaily.count += 1;
      const it = grantRandomBattleItem();
      itemMsg = ` 與 ${it.label}`;
    } else {
      state.stars += 25;
      itemMsg = `（今日叼寶道具已滿 3/3，改送 +25 ⭐！）`;
    }
  }
  saveState();
  renderHUD();
  SFX.win();
  if (typeof confetti === "function") confetti({ particleCount: 40, spread: 55, origin: { y: 0.55 } });
  const dName = getMiniPetDisplayName(pet);
  const hasSyn = (n) => (petB.synergies || []).some(s => s && s.name && s.name.includes(n));
  if (hasSyn("毛絨三寶派對")) {
    return `🎀 毛絨三寶派對出動！小汪、倉鼠與小龍貓一起帶回 +${totalStars} ⭐${itemMsg}！`;
  }
  if (hasSyn("汪汪與倉鼠姊妹")) {
    return `💗 汪汪與倉鼠姊妹出動！三人分工搬回滿滿 +${totalStars} ⭐${itemMsg}！`;
  }
  if (hasSyn("汪鼠黃金拍檔")) {
    return `🌟 汪鼠黃金拍檔出動！${hasSyn("金馬加持") ? "還有金馬幫忙招財，" : "小汪探路、倉鼠用頰囊"}裝回 +${totalStars} ⭐${itemMsg}！`;
  }
  if (hasSyn("蓬鬆毛球茶會")) {
    return `🧁 蓬鬆毛球茶會出動！${hasSyn("金馬加持") ? "搭配金馬加持" : "龍貓與倉鼠"}帶回 +${totalStars} ⭐${itemMsg}！`;
  }
  if (hasSyn("點心尋寶隊")) {
    return `🍬 點心尋寶隊出動！${hasSyn("金馬加持") ? "金馬加持大豐收，" : "倉鼠與小鴨"}搬回 +${totalStars} ⭐${itemMsg}！`;
  }
  if (hasSyn("雙馬星光金庫")) {
    return `🪙 雙馬星光金庫閃耀！獨角獸與元寶小馬一起送回 +${totalStars} ⭐${itemMsg}！`;
  }
  if (hasSyn("金馬加持")) {
    return `🪙 金馬招財加持！${dName} 帶隊開心送回 +${totalStars} ⭐${itemMsg}！`;
  }
  return `🎁 ${dName} 剛去散步回來，開心送給主人 +${totalStars} ⭐${itemMsg}！`;
}
function openRenameMiniPetModal(petId, returnTo = "egg") {
  const pet = MINI_PETS.find(p => p.id === petId);
  if (!pet || !(state.ownedMiniPets && state.ownedMiniPets[petId] > 0)) return;
  if (!state.miniPetNames || typeof state.miniPetNames !== "object") state.miniPetNames = {};
  if (!state.miniPetRenameCount || typeof state.miniPetRenameCount !== "object") state.miniPetRenameCount = {};
  const usedCount = state.miniPetRenameCount[petId] || 0;
  const isFree = usedCount === 0;
  const cost = isFree ? 0 : PET_RENAME_COST;
  const curName = getMiniPetDisplayName(pet);

  showModal("✏️ 幫小跟班取名字", `
    <div class="text-center space-y-3 py-1">
      <div class="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-amber-50 to-pink-50 border-2 border-pink-200 flex items-center justify-center shadow-sm">
        <img referrerpolicy="no-referrer" src="${pet.img}" alt="${curName}" class="w-20 h-20 object-contain sprite-cutout" />
      </div>
      <div>
        <div class="text-sm font-black text-stone-800">${pet.icon} 目前名字：${curName}</div>
        <div class="text-[11px] font-bold mt-1 ${isFree ? "text-emerald-700" : "text-amber-700"}">
          ${isFree ? "🎁 第一次幫牠命名完全免費喔！" : `⭐ 再次改名需要 ${cost} ⭐（目前 ⭐ ${(state.stars || 0).toLocaleString()}）`}
        </div>
      </div>
      <div class="space-y-1.5 text-left">
        <input id="inp-pet-nickname" type="text" maxlength="12" value="${curName}" placeholder="輸入可愛名字（最多 12 字，如：麻糬、小星）" class="w-full px-3.5 py-2.5 rounded-2xl border-2 border-pink-300 bg-white text-sm font-black text-stone-800 focus:outline-none focus:border-pink-500" />
        <div id="pet-rename-msg" class="hidden text-center text-xs font-black text-rose-600"></div>
      </div>
      <div class="grid grid-cols-2 gap-2 pt-1">
        <button id="btn-pet-rename-cancel" class="sanrio-btn py-2.5 rounded-2xl bg-stone-200 hover:bg-stone-300 text-stone-700 font-black text-sm">取消返回</button>
        <button id="btn-pet-rename-save" class="sanrio-btn py-2.5 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-rose-400 text-[#7A1F42] font-black text-sm border border-[#E49BB2]">${isFree ? "✨ 免費命名" : `⭐ ${cost} 確定改名`}</button>
      </div>
    </div>
  `);

  const goBack = () => {
    if (returnTo === "cottage") openShopAndCottageModal();
    else openPetEggModal();
  };
  document.getElementById("btn-pet-rename-cancel").addEventListener("click", () => { SFX.click(); goBack(); });
  document.getElementById("btn-pet-rename-save").addEventListener("click", () => {
    const inp = document.getElementById("inp-pet-nickname");
    const msg = document.getElementById("pet-rename-msg");
    const clean = sanitizePetName(inp ? inp.value : "");
    if (!clean) {
      SFX.hit();
      if (msg) { msg.classList.remove("hidden"); msg.textContent = "⚠️ 請先輸入一個可愛的名字喔！"; }
      return;
    }
    if (clean === curName && usedCount > 0) {
      SFX.click();
      goBack();
      return;
    }
    if (!isFree && (state.stars || 0) < cost) {
      SFX.hit();
      if (msg) { msg.classList.remove("hidden"); msg.textContent = `⚠️ 星星不足！改名需要 ${cost} ⭐（目前 ⭐ ${state.stars || 0}）。`; }
      return;
    }
    if (!isFree) state.stars -= cost;
    state.miniPetNames[petId] = clean;
    state.miniPetRenameCount[petId] = usedCount + 1;
    saveState();
    renderHUD();
    SFX.win();
    goBack();
  });
}

function openPetEggModal() {
  if (!state.ownedMiniPets || typeof state.ownedMiniPets !== "object") state.ownedMiniPets = {};
  if (!Array.isArray(state.activeMiniPets)) state.activeMiniPets = [];
  syncPinkHamsterSister(false);
  syncLuckyPonyVisitor(false);

  const egg = state.petEgg;
  let incubatorHtml = "";
  if (egg) {
    const meta = PET_EGG_TYPES[egg.type] || PET_EGG_TYPES.star;
    const prog = Math.min(egg.target, egg.progress || 0);
    const pct = Math.round((prog / Math.max(1, egg.target)) * 100);
    const ready = prog >= egg.target;
    incubatorHtml = `
      <div class="p-4 rounded-2xl border-2 ${ready ? "border-amber-400 bg-gradient-to-r from-amber-50 via-pink-50 to-purple-50" : "border-indigo-200 bg-indigo-50/70"} text-center space-y-2.5">
        <div class="flex justify-center ${ready ? "animate-bounce" : ""}">${meta.img ? `<img src="${meta.img}" alt="${meta.name}" class="w-16 h-16 object-contain" />` : `<span class="text-5xl">${meta.icon}</span>`}</div>
        <div class="text-sm sm:text-base font-black text-indigo-950">${meta.name}${ready ? " — 孵化完成！" : " 孵育中..."}</div>
        <div class="w-full h-3 bg-white rounded-full overflow-hidden border border-indigo-200">
          <div class="h-full ${ready ? "bg-gradient-to-r from-amber-400 to-[#F5C5D9]" : "bg-indigo-400"} transition-all duration-300" style="width:${pct}%"></div>
        </div>
        <div class="text-xs font-black ${ready ? "text-pink-600" : "text-indigo-700"}">
          ${ready ? "✨ 蛋殼裂開啦！快點下方按鈕看看是哪隻小跟班！" : `📚 再答對 ${egg.target - prog} 題即可破殼（目前 ${prog} / ${egg.target} 題）`}
        </div>
        ${ready ? `<button id="btn-hatch-egg" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#FFF0C8] via-[#FAD9E6] to-[#E8DDFB] hover:from-[#FDE6B0] hover:via-[#F5C5DA] hover:to-[#DDD0F7] border-2 border-[#DF8EAA] text-[#7A2044] font-black text-sm sm:text-base shadow-sm">✨ 敲開寵物蛋！</button>` : ""}
      </div>
    `;
  } else {
    const _petStats = getBasePetProgressStats();
    const _resNow = Math.max(0, Math.min(WARM_EGG_RESERVE_MAX, Math.floor(Number(state.warmEggReserve) || 0)));
    const reserveBannerHtml = _petStats.allMaxed
      ? `<div class="p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5B05A] text-xs font-bold text-[#7A4A0A] leading-relaxed">👑 6 隻基礎萌寵已全數 5 級滿等！額外 🥚 獎勵會直接轉化為 <b>+15 ⭐ ＋ 1 友誼</b>（彩虹蛋購後破殼改贈慶祝禮包 1,800⭐＋2 道具＋25 友誼）。</div>`
      : `<div class="p-2.5 rounded-2xl bg-[#FFF8E6] border-2 border-[#E8CE96] text-xs font-bold text-[#7A4A0A] flex items-center justify-between gap-2 flex-wrap">
          <span>✨ 暖蛋儲備能量：<b>${_resNow} / ${WARM_EGG_RESERVE_MAX}</b>（買蛋即自動注入！）</span>
          <span class="text-[11px] text-stone-600">滿 ${WARM_EGG_RESERVE_MAX} 後每點額外 🥚 轉 +${EGG_OVERFLOW_STARS}⭐＋${EGG_OVERFLOW_BOND}友誼</span>
        </div>`;
    const eggCardsGrid = `
      <div class="space-y-2">
        ${reserveBannerHtml}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${Object.values(PET_EGG_TYPES).map(et => `
            <div class="p-3 rounded-2xl border-2 ${et.id === "rainbow" ? "border-[#CBB6EC] bg-gradient-to-br from-[#F7F1FF] via-[#FFF4F8] to-[#FFF9EC]" : "border-[#E8CE96] bg-[#FFFDF9]"} flex flex-col justify-between gap-2">
              <div class="flex items-center gap-2.5">
                ${et.img ? `<img src="${et.img}" alt="${et.name}" class="w-12 h-12 object-contain shrink-0" />` : `<span class="text-3xl shrink-0">${et.icon}</span>`}
                <div class="min-w-0">
                  <div class="text-sm font-black text-stone-800">${et.name}</div>
                  <div class="text-[11px] font-bold text-stone-600 leading-snug">${et.desc}</div>
                </div>
              </div>
              <button data-buy-egg="${et.id}" class="buy-egg-btn sanrio-btn w-full py-2 rounded-xl border-2 ${et.id === "rainbow" ? "bg-gradient-to-r from-[#E2E4FA] to-[#FAD9E6] border-[#B9A4E8] text-[#4C2A78]" : "bg-gradient-to-r from-[#FFF0C8] to-[#FFE1A0] border-[#E5B05A] text-[#7A4A0A]"} text-xs font-black">⭐ ${et.price.toLocaleString()} 購買放入孵化槽${_resNow > 0 && !_petStats.allMaxed ? `（起跳 ${_resNow}/${et.target}）` : ""}</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    const allOwnedNow = _petStats.allOwned;
    incubatorHtml = allOwnedNow ? `
      <details class="p-2.5 rounded-2xl bg-[#FFFBF0] border border-[#E8CE96]">
        <summary class="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-black text-[#7A4A0A]">
          <span class="min-w-0 leading-snug">🥚 孵蛋升等專區（基礎全收集 ${_petStats.ownedCount}/${_petStats.total}${!_petStats.allMaxed && _resNow > 0 ? `・暖蛋 ${_resNow}/${WARM_EGG_RESERVE_MAX}` : ""}）</span>
          <span class="px-2 py-0.5 rounded-full bg-white border border-[#E8CE96] text-[11px] text-[#7A4A0A] whitespace-nowrap shrink-0">展開買蛋 ▾</span>
        </summary>
        <div class="pt-2.5 mt-2 border-t border-[#EEDAB8]">${eggCardsGrid}</div>
      </details>
    ` : eggCardsGrid;
  }

  const rarityBadge = {
    R: "bg-sky-100 text-sky-800 border-sky-300",
    SR: "bg-purple-100 text-purple-800 border-purple-300",
    SSR: "bg-gradient-to-r from-amber-300 to-pink-300 text-amber-950 border-amber-400"
  };
  const ownedCount = Object.keys(state.ownedMiniPets).length;

  const getMiniPetShortBuff = (p, lv) => {
    if (p.id === "pet_hood_dog") return `戰鬥經驗 +${lv * 2}%${lv >= 5 ? "・友誼 +2" : ""}`;
    if (p.id === "pet_mint_hamster") return `戰鬥星星 +${lv * 2}%${lv >= 5 ? "・叼寶 +15⭐" : ""}`;
    if (p.id === "pet_pink_hamster") return `戰鬥經驗 +${lv * 1}%・通關友誼 +${lv * 1}${lv >= 5 ? "・小提示 +1" : ""}`;
    if (p.id === "pet_chinchilla") return `全科攻擊 +${lv + (lv >= 5 ? 3 : 0)}%・孵蛋 +${lv * 5}%`;
    if (p.id === "pet_berry_cat") return `關卡掉寶率 +${lv + (lv >= 5 ? 3 : 0)}%`;
    if (p.id === "pet_cloud_duck") return `通關友誼 +${lv}${lv >= 5 ? "・星星 +2%" : ""}`;
    if (p.id === "pet_star_unicorn") return `星光威力 +${lv * 2}・星星 +${lv}%${lv >= 5 ? "・開局愛心護盾 +1" : ""}`;
    if (p.id === "pet_lucky_pony") return `戰鬥星星 +${lv}%・叼寶星星 +${lv * 6}%${lv >= 5 ? "・叼寶 +25⭐・友誼 +1" : ""}`;
    return p.skillDesc || "";
  };

  const visibleMiniPets = MINI_PETS.filter(p => !p.special || (state.ownedMiniPets && state.ownedMiniPets[p.id] > 0));
  const dexHtml = visibleMiniPets.map(p => {
    const lv = state.ownedMiniPets[p.id] || 0;
    const owned = lv > 0;
    const isActive = state.activeMiniPets.includes(p.id);
    const dispName = getMiniPetDisplayName(p);
    const pRar = (typeof getPetRarityMeta === "function") ? getPetRarityMeta(p.rarity, { isSpecial: !!p.special }) : { label: p.rarity, badgeCls: rarityBadge[p.rarity] || "" };
    return `
      <div class="p-2.5 rounded-2xl border-2 ${owned ? (isActive ? "border-[#E59BB5] bg-[#FFF6FA] shadow-2xs" : "border-[#EAD8B8] bg-[#FFFDF9]") : "border-stone-200 bg-stone-100 opacity-70"} flex items-center gap-2.5">
        <button type="button" ${owned ? `data-open-minipet="${p.id}"` : "disabled"} class="${owned ? "open-minipet-btn cursor-pointer active:scale-95 transition-transform" : ""} w-16 h-16 rounded-2xl bg-amber-50/80 border border-pink-100 flex items-center justify-center shrink-0 overflow-hidden relative" title="${owned ? "點我看大圖與詳細技能" : ""}">
          ${owned
            ? `<img referrerpolicy="no-referrer" src="${p.img}" alt="${escapeHtmlSafe(dispName)}" class="w-14 h-14 object-contain sprite-cutout" /><span class="absolute bottom-0.5 right-0.5 text-[10px] leading-none bg-white/90 rounded-full px-1 py-0.5 shadow-2xs">🔍</span>`
            : `<span class="text-2xl">❔</span>`}
        </button>
        <div class="min-w-0 flex-1 ${owned ? "open-minipet-btn cursor-pointer" : ""}" ${owned ? `data-open-minipet="${p.id}"` : ""}>
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-sm font-black text-stone-800 inline-flex items-center gap-1">${owned && typeof renderPetEmblemHtml === "function" ? renderPetEmblemHtml(p, "w-4 h-4 inline-block object-contain shrink-0") : ""}${owned ? escapeHtmlSafe(dispName) : "神秘小跟班"}</span>
            <span class="text-[11px] font-black px-2 py-0.5 rounded-full ${pRar.badgeCls}">${pRar.label}</span>
            ${owned ? `<span class="text-[11px] font-black px-2 py-0.5 rounded-full ${lv >= 5 ? "bg-[#FDECC8] text-[#6E3B09] border border-[#E0B06A]" : "bg-[#FFF6E0] text-[#7A4B14] border border-[#EAD4A5]"}">${lv >= 5 ? "👑 5 級" : `${lv} 級`}</span>` : ""}
          </div>
          <div class="text-[12.5px] sm:text-[13px] font-black leading-snug break-words mt-1 ${owned && !isActive ? "text-[#7E6F5E]" : "text-[#6B3E8C]"}">
            ${owned ? (isActive ? `✨ ${getMiniPetShortBuff(p, lv)}` : `休息中・${getMiniPetShortBuff(p, lv)}`) : "購買寵物蛋並答題即可孵化解鎖！"}
          </div>
        </div>
        ${owned ? `
          <button type="button" data-toggle-minipet="${p.id}" class="toggle-minipet-btn sanrio-btn shrink-0 px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap ${isActive ? "bg-[#FCE1EC] hover:bg-[#F9D0E2] border-2 border-[#E39BB8] text-[#7D2B4C] shadow-2xs" : "bg-[#FFF4D6] hover:bg-[#FDE8B4] text-[#6E3B09] border-2 border-[#E3C17A] shadow-2xs"}">${isActive ? "🏠 陪伴中" : "放進小屋"}</button>
        ` : ""}
      </div>
    `;
  }).join("");

  const baseOwnedCnt = MINI_PETS.filter(p => !p.special && (state.ownedMiniPets || {})[p.id] > 0).length; const specialOwnedCnt = MINI_PETS.filter(p => p.special && (state.ownedMiniPets || {})[p.id] > 0).length; const maxActivePetsNow = getMaxActiveMiniPets(); const activePetCntNow = (state.activeMiniPets || []).slice(0, maxActivePetsNow).filter(id => (state.ownedMiniPets || {})[id] > 0).length;
  showModal(baseOwnedCnt >= 6 && !state.petEgg ? "🐾 星光寵物屋" : "🥚 星光寵物蛋屋", (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="space-y-3">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-black text-amber-900 bg-amber-100 border border-amber-300 px-2.5 py-1 rounded-full">目前 ⭐ ${(state.stars || 0).toLocaleString()}</span>
        ${_cottageSubReturn ? "" : `<button id="btn-egg-back-cottage" class="sanrio-btn px-3 py-1 rounded-full bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] text-xs font-black">🏠 回小屋</button>`}
      </div>
      ${(() => {
        const pb = getActivePetBonuses();
        const walkProg = Math.min(pb.walkNeed, state.petWalkClears || 0);
        const synBox = (pb.synergies && pb.synergies.length > 1)
          ? `<div class="p-2.5 rounded-2xl bg-gradient-to-r from-[#FFF6DC] via-[#FFF1F5] to-[#F4F0FD] border-2 border-[#E5B869] text-xs font-black text-[#6E440B] space-y-1">
              <div>✨ ${pb.synergy.tierLabel}啟用（同時生效 ${pb.synergies.length} 組）：</div>
              ${pb.synergies.map(s => `<div class="text-[11.5px] font-bold text-[#5A3A18] leading-snug">${s.icon} <b>【${s.name}】</b>${s.desc}</div>`).join("")}
            </div>`
          : (pb.synergy
            ? `<div class="p-2.5 rounded-2xl bg-gradient-to-r from-[#FFF6DC] via-[#FFF1F5] to-[#F4F0FD] border-2 border-[#E5B869] text-xs font-black text-[#6E440B]">${pb.synergy.icon} ${pb.synergy.tierLabel || "雙寵連攜"}啟用：【${pb.synergy.name}】${pb.synergy.desc}</div>`
            : `<div class="p-2 rounded-2xl bg-[#F2FAFE] border border-[#B6DDF0] text-xs font-bold text-[#1A5478]">💞 連攜提示：自由搭配 2～3 隻小跟班可觸發專屬連攜，沒湊到三寵時多組雙寵連攜可同時並存喔！點寵物檔案看配方～</div>`);
        const walkBox = pb.activePets.length > 0
          ? `<div class="text-xs font-black text-pink-700 text-center">🎁 散步叼寶進度：${walkProg} / ${pb.walkNeed} 場${walkProg >= pb.walkNeed ? "（已就緒！回小屋點寵物收禮！）" : ""}</div>`
          : "";
        return `${synBox}${walkBox}`;
      })()}
      ${incubatorHtml}
      <div id="egg-msg" class="hidden text-center text-xs font-black text-rose-600"></div>
      <div class="space-y-2">
        <div class="space-y-0.5">
          <div class="flex items-center justify-between gap-2 text-xs font-black text-stone-700">
            <span class="min-w-0">🐾 小跟班 ${baseOwnedCnt}/6${specialOwnedCnt > 0 ? `・✨ 特別 ${specialOwnedCnt} 隻` : ""}</span>
            <span class="px-2 py-0.5 rounded-full bg-[#FFF0F5] border border-[#EAB8CB] text-[11px] font-black text-[#8F2652] whitespace-nowrap shrink-0">陪伴 ${activePetCntNow}/${maxActivePetsNow}・僅陪伴生效</span>
          </div>
          <div class="text-[11px] font-bold text-stone-400">💡 點任一張寵物卡片可看大圖、命名與詳細技能（放進小屋才會幫忙喔）</div>
        </div>
        ${getMaxActiveMiniPets() < 3 ? `
          <div class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 to-pink-50 border-2 border-amber-300 flex items-center justify-between gap-2">
            <div class="text-xs font-black text-amber-950 leading-snug">🐾 解鎖第 3 個寵物位（可同時帶 3 隻小跟班，解鎖多種「三寵彩蛋連攜」！）<br/><span class="text-[11px] font-bold text-emerald-700">💡 擴建「2 號甜點吧」也會自動免費解鎖喔！</span></div>
            <button id="btn-unlock-pet-slot3" class="sanrio-btn shrink-0 px-2.5 py-1.5 rounded-xl bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black whitespace-nowrap">⭐ ${PET_SLOT3_COST.toLocaleString()} 開通</button>
          </div>
        ` : ""}
        <div class="space-y-2">${dexHtml}</div>
      </div>
    </div>
  `), false, _cottageSubReturn ? { closeLabel: "🏠 回小屋", hideFontBtn: true, onClose: () => { _cottageSubReturn = false; openShopAndCottageModal(); } } : { closeLabel: "🗺️ 返回地圖", hideFontBtn: true });

  const eggBackEl = document.getElementById("btn-egg-back-cottage"); if (eggBackEl) eggBackEl.addEventListener("click", () => { SFX.click(); openShopAndCottageModal(); });

  document.querySelectorAll(".buy-egg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (state.petEgg) { SFX.hit(); openPetEggModal(); return; }
      const et = PET_EGG_TYPES[btn.getAttribute("data-buy-egg")];
      if (!et) return;
      if ((state.stars || 0) < et.price) {
        const msg = document.getElementById("egg-msg");
        if (msg) { msg.classList.remove("hidden"); msg.textContent = `⚠️ 星星還不夠喔！需要 ${et.price.toLocaleString()} ⭐。`; }
        SFX.hit();
        return;
      }
      state.stars -= et.price;
      const _statsBuy = getBasePetProgressStats();
      const _availRes = _statsBuy.allMaxed ? 0 : Math.max(0, Math.min(WARM_EGG_RESERVE_MAX, Math.floor(Number(state.warmEggReserve) || 0)));
      const _seedProg = Math.min(et.target, _availRes);
      if (_seedProg > 0) state.warmEggReserve = Math.max(0, _availRes - _seedProg);
      state.petEgg = { type: et.id, progress: _seedProg, target: et.target };
      saveState();
      renderHUD();
      SFX.win();
      openPetEggModal();
    });
  });

  let _eggHatchingLock = false;
  const completeEggHatchResult = (pet, eggType) => {
    if (!state.petEgg || !pet || _eggHatchingLock) return;
    _eggHatchingLock = true;
    const prevLv = Number(state.ownedMiniPets[pet.id] || 0);
    const isRainbow = eggType === "rainbow";
    const statsBefore = getBasePetProgressStats();
    let newLv = prevLv;
    let isOverflowMax = false;
    let refundStars = 0;
    let bonusBond = 0;
    const itemLabels = [];
    let headlineHtml = "";
    const hIc = (tok, cls) => (typeof renderStickerIconHtml === "function") ? renderStickerIconHtml(tok, cls) : tok;

    if (isRainbow) {
      if (statsBefore.allMaxed) {
        isOverflowMax = true;
        refundStars = 1800;
        bonusBond = 25;
        state.stars = (Number(state.stars) || 0) + refundStars;
        state.bondExp = (state.bondExp || 0) + bonusBond;
        if (typeof grantRandomBattleItem === "function") {
          itemLabels.push(grantRandomBattleItem().label);
          itemLabels.push(grantRandomBattleItem().label);
        }
        headlineHtml = `${hIc("👑", "w-4 h-4 inline-block object-contain mr-1")}基礎 6 寵全滿等・彩虹慶祝禮包！獲得 +1,800 ⭐ ＋ 25 友誼${itemLabels.length ? " ＋ " + itemLabels.join("、") : ""}！`;
      } else if (prevLv === 0) {
        newLv = 2;
        bonusBond = 15;
        state.ownedMiniPets[pet.id] = 2;
        state.bondExp = (state.bondExp || 0) + bonusBond;
        headlineHtml = `${hIc("🌈", "w-4 h-4 inline-block object-contain mr-1")}彩虹奇蹟！新夥伴直接升為 <b>2 級</b>，再送 +15 星光友誼！`;
      } else if (prevLv === 4) {
        newLv = 5;
        refundStars = 1000;
        bonusBond = 15;
        state.ownedMiniPets[pet.id] = 5;
        if (state.petFeedExp) state.petFeedExp[pet.id] = 0;
        state.stars = (Number(state.stars) || 0) + refundStars;
        state.bondExp = (state.bondExp || 0) + bonusBond;
        if (typeof grantRandomBattleItem === "function") itemLabels.push(grantRandomBattleItem().label);
        headlineHtml = `${hIc("👑", "w-4 h-4 inline-block object-contain mr-1")}直衝 5 級滿等！溢出 1 級退還 +1,000 ⭐ ＋ 15 友誼${itemLabels.length ? " ＋ " + itemLabels[0] : ""}！`;
      } else {
        newLv = Math.min(5, prevLv + 2);
        bonusBond = 15;
        state.ownedMiniPets[pet.id] = newLv;
        state.bondExp = (state.bondExp || 0) + bonusBond;
        headlineHtml = `${hIc("🌈", "w-4 h-4 inline-block object-contain mr-1")}彩虹飛躍！由 ${prevLv} 級<b>連升 2 級</b>至 <b>${newLv} 級</b>，再送 +15 星光友誼！`;
      }
    } else {
      isOverflowMax = prevLv >= 5;
      newLv = Math.min(5, prevLv + 1);
      state.ownedMiniPets[pet.id] = newLv;
      if (isOverflowMax) {
        refundStars = 800;
        state.stars = (Number(state.stars) || 0) + refundStars;
        if (typeof grantRandomBattleItem === "function") itemLabels.push(grantRandomBattleItem().label);
        headlineHtml = `${hIc("👑", "w-4 h-4 inline-block object-contain mr-1")}已滿等 5 級・星光驚喜小蛋！獲得 +800 ⭐ 幸運回饋${itemLabels.length ? " ＋ " + itemLabels[0] : ""}！`;
      } else if (prevLv > 0) {
        headlineHtml = `${hIc("✨", "w-4 h-4 inline-block object-contain mr-1")}閃耀升級！成長為 ${newLv} 級星光小跟班！`;
      } else {
        headlineHtml = `${hIc("⭐", "w-4 h-4 inline-block object-contain mr-1")}新夥伴加入！已自動幫你放進冒險小屋一起散步！`;
      }
    }

    let overflowFootprintCnt = 0;
    let overflowQuote = "";
    if (isOverflowMax) {
      if (!state.maxPetFootprints || typeof state.maxPetFootprints !== "object") state.maxPetFootprints = {};
      state.maxPetFootprints[pet.id] = (state.maxPetFootprints[pet.id] || 0) + 1;
      overflowFootprintCnt = state.maxPetFootprints[pet.id];
      const petDisp = getMiniPetDisplayName(pet);
      const maxQuotes = [
        `「雖然我已經滿等了，還是最喜歡陪你每天一起散步冒險喔！」`,
        `「我把沿路撿到的閃亮小星星都打包成驚喜禮物送給你啦 ✨」`,
        `「這是我們第 ${overflowFootprintCnt} 次滿等驚喜小蛋紀念！以後也一直在一起吧 🐾」`,
        `「散步的時候想到你，特地帶了小點心和滿滿元氣回來喔！」`
      ];
      overflowQuote = `${pet.icon} ${petDisp}：${maxQuotes[(overflowFootprintCnt - 1) % maxQuotes.length]}`;
    }
    if (pet.id === "pet_mint_hamster" && newLv >= 2 && typeof syncPinkHamsterSister === "function") {
      syncPinkHamsterSister(false);
    }
    if (state.activeMiniPets.length < getMaxActiveMiniPets() && !state.activeMiniPets.includes(pet.id)) {
      state.activeMiniPets.push(pet.id);
    }
    state.petEgg = null;
    saveState();
    renderHUD();
    SFX.win();
    if (typeof confetti === "function") confetti({ particleCount: isRainbow ? 95 : 75, spread: 80, origin: { y: 0.55 } });

    const petBadgeIc = pet.headImg
      ? `<img src="${pet.headImg}" alt="" class="w-6 h-6 inline-block object-contain align-[-4px] mr-1" />`
      : hIc(pet.icon, "w-5 h-5 inline-block object-contain align-[-3px] mr-1");
    showModal(isRainbow ? "🌈 奇蹟彩虹蛋孵化成功！" : "🎉 寵物蛋孵化成功！", `
      <div class="text-center space-y-3 py-2">
        <div class="w-32 h-32 mx-auto rounded-3xl bg-gradient-to-br from-amber-50 via-pink-50 to-purple-50 border-2 border-amber-300 flex items-center justify-center shadow">
          <img referrerpolicy="no-referrer" src="${pet.portraitImg || pet.img}" alt="${pet.name}" class="w-28 h-28 object-contain sprite-cutout" />
        </div>
        <div class="text-lg sm:text-xl font-black text-pink-800 inline-flex items-center justify-center">${petBadgeIc}${getMiniPetDisplayName(pet)}（${(typeof getPetRarityMeta==="function"?getPetRarityMeta(pet.rarity,{isSpecial:!!pet.special}).label:pet.rarity)}）</div>
        <div class="text-sm font-black ${prevLv > 0 ? "text-amber-800" : "text-emerald-800"}">${headlineHtml}</div>
        ${isOverflowMax ? `<div class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-pink-50 to-sky-50 border border-pink-200 text-xs sm:text-sm font-bold text-pink-900 space-y-1"><div>${overflowQuote}</div><div class="text-xs font-black text-amber-800">${hIc("🐾", "w-4 h-4 inline-block object-contain mr-1")}滿等陪伴足跡：累計第 ${overflowFootprintCnt} 次驚喜相遇</div></div>` : ""}
        <p class="text-sm font-bold text-stone-700 leading-relaxed">${pet.desc}</p>
        ${prevLv === 0 ? `<button id="hatch-rename-now" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#D6F0E4] hover:bg-[#C3E7D6] border-2 border-[#7BC2A4] text-[#1E5D46] font-black text-sm shadow-xs inline-flex items-center justify-center gap-1">${hIc("✏️", "w-4 h-4 inline-block object-contain")}幫新夥伴取個名字（首次免費！）</button>` : ""}
        <div class="grid grid-cols-2 gap-2.5 pt-1">
          <button id="hatch-go-cottage" class="sanrio-btn py-2.5 rounded-2xl bg-[#FAD9E6] hover:bg-[#F6C4D8] border-2 border-[#DF8EAA] text-[#6E1F3F] font-black text-sm inline-flex items-center justify-center gap-1">${hIc("🏠", "w-4 h-4 inline-block object-contain")}去小屋看牠</button>
          <button id="hatch-go-egg" class="sanrio-btn py-2.5 rounded-2xl bg-[#E2E4FA] hover:bg-[#D2D5F5] border-2 border-[#9AA0DF] text-[#373982] font-black text-sm inline-flex items-center justify-center gap-1">${hIc("🐾", "w-4 h-4 inline-block object-contain")}回寵物屋</button>
        </div>
      </div>
    `, false, { hideFontBtn: true });
    const rnNow = document.getElementById("hatch-rename-now");
    if (rnNow) rnNow.addEventListener("click", () => { SFX.click(); openRenameMiniPetModal(pet.id, "cottage"); });
    document.getElementById("hatch-go-cottage").addEventListener("click", () => { SFX.click(); openShopAndCottageModal(); });
    document.getElementById("hatch-go-egg").addEventListener("click", () => { SFX.click(); openPetEggModal(); });
  };

  const openRainbowEggPickModal = () => {
    const { basePets } = getBasePetProgressStats();
    const cardsHtml = basePets.map(p => {
      const lv = Number(state.ownedMiniPets[p.id] || 0);
      const isMax = lv >= 5;
      const disp = getMiniPetDisplayName(p);
      const tag = isMax ? "👑 已滿等" : (lv === 4 ? "升至 5 級＋退 1,000⭐＋道具" : `連升 2 級（${lv}→${lv + 2} 級）`);
      return `
        <button type="button" data-rb-pick="${p.id}" ${isMax ? "disabled" : ""} class="btn-rb-pick sanrio-btn p-2.5 rounded-2xl border-2 text-left flex items-center gap-2.5 ${isMax ? "bg-stone-100 border-stone-200 opacity-55 cursor-not-allowed" : (lv === 4 ? "bg-[#FFF8E6] hover:bg-[#FFF0C8] border-[#E5B05A]" : "bg-[#FFFDF9] hover:bg-[#F7F1FF] border-[#CBB6EC]")}">
          <img src="${p.portraitImg || p.img}" alt="${escapeHtmlSafe(disp)}" class="w-12 h-12 object-contain shrink-0 sprite-cutout" />
          <div class="min-w-0 flex-1">
            <div class="text-sm font-black text-stone-800 truncate">${escapeHtmlSafe(disp)} <span class="text-xs text-stone-500">Lv.${lv}</span></div>
            <div class="text-[11px] font-bold ${isMax ? "text-stone-400" : (lv === 4 ? "text-[#7A4A0A]" : "text-[#4C2A78]")} mt-0.5">${tag}</div>
          </div>
        </button>`;
    }).join("");
    showModal("🌈 挑選彩虹蛋的升級夥伴！", (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
      <div class="space-y-2.5">
        <div class="p-2.5 rounded-2xl bg-[#F7F1FF] border border-[#CBB6EC] text-xs font-bold text-[#4C2A78] leading-relaxed">
          ✨ 基礎 6 隻萌寵已全收集！請點選 1 隻要使用彩虹蛋飛躍升級（再送 <b>+15 星光友誼</b>，原本吃過的點心進度都會保留喔！）：
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${cardsHtml}</div>
        <button id="btn-rb-keep-egg" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-[#FFFDF9] hover:bg-[#F5EFE6] border-2 border-[#DFC19A] text-[#7A4A0A] text-xs font-black">🥚 先不破殼（留在孵化槽以後再選）</button>
      </div>
    `), false, { hideFontBtn: true, closeLabel: "← 回寵物屋", onClose: () => openPetEggModal() });
    document.querySelectorAll(".btn-rb-pick").forEach(b => {
      b.addEventListener("click", () => {
        if (b.disabled || _eggHatchingLock || !state.petEgg) return;
        const pid = b.getAttribute("data-rb-pick");
        const chosen = basePets.find(x => x.id === pid);
        if (!chosen) return;
        document.querySelectorAll(".btn-rb-pick").forEach(el => { el.disabled = true; });
        completeEggHatchResult(chosen, "rainbow");
      });
    });
    const keepBtn = document.getElementById("btn-rb-keep-egg");
    if (keepBtn) keepBtn.addEventListener("click", () => { SFX.click(); openPetEggModal(); });
  };

  const hatchBtn = document.getElementById("btn-hatch-egg");
  if (hatchBtn) {
    hatchBtn.addEventListener("click", () => {
      if (hatchBtn.disabled || _eggHatchingLock || !state.petEgg) return;
      const eggType = state.petEgg.type;
      const stNow = getBasePetProgressStats();
      if (eggType === "rainbow" && stNow.allOwned && !stNow.allMaxed) {
        SFX.click();
        openRainbowEggPickModal();
        return;
      }
      hatchBtn.disabled = true;
      const pet = rollPetFromEgg(eggType);
      completeEggHatchResult(pet, eggType);
    });
  }

  const slot3Btn = document.getElementById("btn-unlock-pet-slot3");
  if (slot3Btn) {
    slot3Btn.addEventListener("click", () => {
      if ((state.stars || 0) < PET_SLOT3_COST) {
        const msg = document.getElementById("egg-msg");
        if (msg) { msg.classList.remove("hidden"); msg.textContent = `⚠️ 星星不足！提早解鎖第 3 寵物位需要 ${PET_SLOT3_COST.toLocaleString()} ⭐（或擴建 2 號甜點吧免費解鎖）。`; }
        SFX.hit();
        return;
      }
      state.stars -= PET_SLOT3_COST;
      state.petSlot3Unlocked = true;
      saveState();
      renderHUD();
      SFX.win();
      if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.55 } });
      openPetEggModal();
    });
  }

  document.querySelectorAll(".open-minipet-btn").forEach(el => {
    el.addEventListener("click", () => {
      SFX.click();
      openMiniPetDetailModal(el.getAttribute("data-open-minipet"));
    });
  });

  document.querySelectorAll(".toggle-minipet-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const pid = btn.getAttribute("data-toggle-minipet");
      const maxP = getMaxActiveMiniPets();
      if (state.activeMiniPets.includes(pid)) {
        state.activeMiniPets = state.activeMiniPets.filter(x => x !== pid);
      } else {
        while (state.activeMiniPets.length >= maxP) state.activeMiniPets.shift();
        state.activeMiniPets.push(pid);
      }
      saveState();
      openPetEggModal();
    });
  });
}

function openMiniPetDetailModal(petId) {
  const p = MINI_PETS.find(x => x.id === petId);
  if (!p) return;
  const lv = (state.ownedMiniPets && state.ownedMiniPets[p.id]) || 0;
  if (lv <= 0) return;
  const isActive = (state.activeMiniPets || []).includes(p.id);
  const dispName = getMiniPetDisplayName(p);
  const hasCustom = dispName !== p.name;
  const isFreeRename = !((state.miniPetRenameCount && state.miniPetRenameCount[p.id]) > 0);
  const feedCnt = (state.petFeedExp && state.petFeedExp[p.id]) || 0;
  const rarityBadge = {
    R: "bg-sky-100 text-sky-800 border-sky-300",
    SR: "bg-purple-100 text-purple-800 border-purple-300",
    SSR: "bg-gradient-to-r from-amber-300 to-pink-300 text-amber-950 border-amber-400"
  };

  showModal(`寵物護照檔案`, (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
    <div class="space-y-3">
      <div class="flex flex-col items-center p-4 rounded-3xl bg-gradient-to-b from-amber-50 via-pink-50/60 to-white border-2 border-pink-200 relative">
        <span class="absolute top-2.5 left-3 text-xs font-black px-2.5 py-0.5 rounded-full ${(typeof getPetRarityMeta === "function" ? getPetRarityMeta(p.rarity, { isSpecial: !!p.special }).badgeCls : ("border " + (rarityBadge[p.rarity] || "")))}">${(typeof getPetRarityMeta === "function" ? getPetRarityMeta(p.rarity, { isSpecial: !!p.special }).label : p.rarity)}</span>
        <span class="absolute top-2.5 right-3 text-xs font-black px-2.5 py-0.5 rounded-full ${lv >= 5 ? "bg-amber-300 text-amber-950" : "bg-amber-100 text-amber-900"}">${lv >= 5 ? "👑 5 級 滿等" : `${lv} 級 / 5`}</span>
        <button id="btn-pet-detail-boop" type="button" class="w-40 h-40 rounded-3xl flex items-center justify-center active:scale-95 transition-transform focus:outline-none" title="摸摸牠聽撒嬌！">
          <img referrerpolicy="no-referrer" src="${p.portraitImg || p.img}" alt="${escapeHtmlSafe(dispName)}" class="w-36 h-36 object-contain sprite-cutout drop-shadow-md" />
        </button>
        <div class="text-lg font-black text-stone-800 mt-1 inline-flex items-center justify-center gap-1.5">${typeof renderPetEmblemHtml === "function" ? renderPetEmblemHtml(p, "w-5 h-5 inline-block object-contain shrink-0") : p.icon}<span>${escapeHtmlSafe(dispName)}</span></div>
        ${hasCustom ? `<div class="text-xs font-bold text-stone-400 mt-0.5">品種：${escapeHtmlSafe(p.name)}</div>` : ""}
        <div id="pet-detail-quote" class="mt-2 px-3 py-1.5 rounded-2xl bg-white/95 border border-pink-200 text-xs font-bold text-pink-900 text-center shadow-2xs">
          💬 ${escapeHtmlSafe(lv >= 5 ? (p.maxQuote || p.quote) : p.quote)}
        </div>
        <div class="text-[11px] font-bold text-stone-400 mt-1">👆 點點牠可以摸頭互動喔！</div>
      </div>

      <div id="pet-detail-msg" class="hidden text-center text-xs font-black text-rose-600"></div>
      <div class="grid grid-cols-2 gap-2">
        <button id="btn-pd-toggle" type="button" class="sanrio-btn py-2 px-3 rounded-2xl text-xs font-black ${isActive ? "bg-[#FCE1EC] hover:bg-[#F9D0E2] border-2 border-[#E39BB8] text-[#7D2B4C] shadow-2xs" : "bg-[#FFF4D6] hover:bg-[#FDE8B4] text-[#6E3B09] border-2 border-[#E3C17A]"}">${isActive ? "🏠 小屋陪伴中" : "🏠 放進小屋陪伴"}</button>
        <button id="btn-pd-rename" type="button" class="sanrio-btn py-2 px-3 rounded-2xl text-xs font-black ${isFreeRename ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300" : "bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300"}">${isFreeRename ? "✏️ 免費命名" : `✏️ 改名 ${PET_RENAME_COST}⭐`}</button>
      </div>
      ${p.id === "pet_lucky_pony" ? (() => {
        const sp = getLuckyPonyStarProgress();
        const isMax = lv >= 5;
        const span = Math.max(1, sp.nextMilestone - sp.prevMilestone);
        const pct = isMax ? 100 : Math.max(0, Math.min(100, Math.round(((sp.earned - sp.prevMilestone) / span) * 100)));
        return `
        <div class="p-3 rounded-2xl bg-amber-50 border-2 border-amber-200 space-y-1.5 text-xs font-black text-amber-950">
          <div class="flex items-center justify-between gap-2">
            <span>🪙 累積星星自動升等（免餵點心）</span>
            <span class="px-2 py-0.5 rounded-full bg-white border border-amber-300 text-amber-800 text-[11px]">${isMax ? "👑 已滿等" : `${lv} 級 → ${lv + 1} 級`}</span>
          </div>
          <div class="w-full h-2.5 bg-white rounded-full overflow-hidden border border-amber-200">
            <div class="h-full bg-gradient-to-r from-amber-400 to-pink-400 transition-all duration-300" style="width:${pct}%"></div>
          </div>
          <div class="text-[11px] font-bold text-amber-900 flex items-center justify-between">
            <span>已累積獲得 ⭐ ${sp.earned.toLocaleString()}</span>
            <span>${isMax ? "已達 50,000 ⭐ 皇家滿等！" : `下一級：⭐ ${sp.nextMilestone.toLocaleString()}（還差 ${Math.max(0, sp.nextMilestone - sp.earned).toLocaleString()}）`}</span>
          </div>
        </div>`;
      })() : (p.special ? `
        <div class="p-2.5 rounded-2xl bg-pink-50 border border-pink-200 text-center text-xs font-black text-pink-900">
          💗 姊妹同心等級：會跟著「薄荷緞帶小倉鼠」同步升等（目前 ${lv} 級 / 5），免重複餵食喔！
        </div>
      ` : (lv < 5 ? `
        <button id="btn-pd-feed" type="button" class="sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-pink-100 to-rose-100 border-2 border-pink-300 text-pink-900 text-xs sm:text-sm font-black shadow-2xs flex items-center justify-between gap-2">
          <span>🍓 餵星光點心升級（目前 ⭐ ${(state.stars || 0).toLocaleString()}）</span>
          <span class="px-2 py-0.5 rounded-full bg-white/80 text-pink-900 border border-pink-200 text-xs">${PET_SNACK_COST}⭐・${feedCnt}/${PET_SNACKS_PER_LV}</span>
        </button>
      ` : `
        <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-300 text-center text-xs font-black text-amber-900">
          👑 已達滿等 5 級皇家覺醒！${(state.maxPetFootprints && state.maxPetFootprints[p.id]) ? `・🐾 滿等陪伴足跡 ×${state.maxPetFootprints[p.id]}` : ""}
        </div>
      `))} 

      <div class="p-3 rounded-2xl bg-white border border-stone-200 text-xs font-bold text-stone-700 leading-relaxed">
        <div class="font-black text-stone-800 mb-1">📖 小檔案介紹</div>
        ${escapeHtmlSafe(p.desc)}
      </div>

      <div class="p-3 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="text-xs font-black text-purple-900">✨ 技能成長階段</div>
          <span class="px-2 py-0.5 rounded-full text-[11px] font-black whitespace-nowrap shrink-0 ${isActive ? "bg-[#D6F0E4] text-[#1E5D46] border border-[#A8DEC4]" : "bg-[#FFF4D6] text-[#6E3B09] border border-[#E3C17A]"}">${isActive ? "🏠 陪伴生效中" : "放進小屋才會生效"}</span>
        </div>
        <div class="space-y-1.5 text-xs">
          <div class="p-2 rounded-xl bg-white border border-emerald-200 flex items-start gap-2">
            <span class="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-black text-[11px] shrink-0">1 級</span>
            <span class="font-bold text-stone-700">${escapeHtmlSafe(p.lv1Skill || p.skillDesc)}</span>
          </div>
          <div class="p-2 rounded-xl ${lv >= 3 ? "bg-white border border-emerald-200" : "bg-stone-50/80 border border-stone-200 opacity-75"} flex items-start gap-2">
            <span class="px-1.5 py-0.5 rounded-md ${lv >= 3 ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-500"} font-black text-[11px] shrink-0">${lv >= 3 ? "3 級" : "3 級 🔒"}</span>
            <span class="font-bold ${lv >= 3 ? "text-stone-700" : "text-stone-500"}">${escapeHtmlSafe(p.lv3Skill || "3 連對助陣技能")}</span>
          </div>
          <div class="p-2 rounded-xl ${lv >= 5 ? "bg-amber-50 border border-amber-300" : "bg-stone-50/80 border border-stone-200 opacity-75"} flex items-start gap-2">
            <span class="px-1.5 py-0.5 rounded-md ${lv >= 5 ? "bg-amber-300 text-amber-950" : "bg-stone-200 text-stone-500"} font-black text-[11px] shrink-0">${lv >= 5 ? "5 級" : "5 級 🔒"}</span>
            <span class="font-bold ${lv >= 5 ? "text-amber-950" : "text-stone-500"}">${escapeHtmlSafe(p.lv5Skill || "滿等皇家覺醒加成")}</span>
          </div>
        </div>
      </div>

      ${(() => {
        const hasPink = !!(state.ownedMiniPets && state.ownedMiniPets.pet_pink_hamster > 0);
        const synTxt = (hasPink && p.synergyHintWithSister) ? p.synergyHintWithSister : p.synergyHint;
        return synTxt ? `
        <div class="p-2.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs font-bold text-sky-900 leading-relaxed">
          <span class="font-black">💞 連攜小抄：</span>${escapeHtmlSafe(synTxt)}
        </div>` : "";
      })()}
    </div>
  `), false, { closeLabel: "← 回寵物屋", titleIconImg: p.emblemImg || undefined, onClose: () => openPetEggModal() });

  const boopBtn = document.getElementById("btn-pet-detail-boop");
  if (boopBtn) {
    boopBtn.addEventListener("click", () => {
      if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
      const qEl = document.getElementById("pet-detail-quote");
      if (qEl) {
        qEl.classList.remove("animate-bounce");
        void qEl.offsetWidth;
        qEl.classList.add("animate-bounce");
        setTimeout(() => qEl.classList.remove("animate-bounce"), 700);
      }
    });
  }
  const pdToggle = document.getElementById("btn-pd-toggle");
  if (pdToggle) {
    pdToggle.addEventListener("click", () => {
      SFX.click();
      const maxP = getMaxActiveMiniPets();
      if (state.activeMiniPets.includes(p.id)) {
        state.activeMiniPets = state.activeMiniPets.filter(x => x !== p.id);
      } else {
        while (state.activeMiniPets.length >= maxP) state.activeMiniPets.shift();
        state.activeMiniPets.push(p.id);
      }
      saveState();
      openMiniPetDetailModal(p.id);
    });
  }
  const pdRename = document.getElementById("btn-pd-rename");
  if (pdRename) {
    pdRename.addEventListener("click", () => {
      SFX.click();
      openRenameMiniPetModal(p.id, "egg");
    });
  }
  const pdFeed = document.getElementById("btn-pd-feed");
  if (pdFeed) {
    pdFeed.addEventListener("click", () => {
      const curLv = (state.ownedMiniPets && state.ownedMiniPets[p.id]) || 0;
      if (curLv <= 0 || curLv >= 5) return;
      if ((state.stars || 0) < PET_SNACK_COST) {
        const msg = document.getElementById("pet-detail-msg");
        if (msg) { msg.classList.remove("hidden"); msg.textContent = `⚠️ 星星不足！餵一顆星光點心需要 ${PET_SNACK_COST} ⭐。`; }
        SFX.hit();
        return;
      }
      state.stars -= PET_SNACK_COST;
      state.petFeedCount = (state.petFeedCount || 0) + 1;
      if (typeof markDailyAction === "function") markDailyAction("petInteract", 1);
      if (!state.petFeedExp || typeof state.petFeedExp !== "object") state.petFeedExp = {};
      const nextFeed = (state.petFeedExp[p.id] || 0) + 1;
      if (nextFeed >= PET_SNACKS_PER_LV) {
        state.petFeedExp[p.id] = 0;
        state.ownedMiniPets[p.id] = Math.min(5, curLv + 1);
        if (p.id === "pet_mint_hamster") syncPinkHamsterSister(false);
        if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.55 } });
      } else {
        state.petFeedExp[p.id] = nextFeed;
      }
      saveState();
      renderHUD();
      SFX.win();
      openMiniPetDetailModal(p.id);
    });
  }
}


// ====== 🏡 三房擴建 ＋ 🔮 天氣魔法球 ＋ 🪧 小黑板 ＋ 👑 12×12 拼裝稱號＆發光頭像框 ======










function ensureCottageRooms() {
  if (!Array.isArray(state.unlockedRooms) || state.unlockedRooms.length === 0) state.unlockedRooms = ["room1"];
  if (!state.activeRoomId || !state.unlockedRooms.includes(state.activeRoomId)) state.activeRoomId = "room1";
  if (!Array.isArray(state.ownedWeathers)) state.ownedWeathers = ["none"];
  if (!Array.isArray(state.ownedBgs)) state.ownedBgs = ["bg_default"];
  if (!Array.isArray(state.placedFurniture)) state.placedFurniture = [];
  if (!state.furniturePos || typeof state.furniturePos !== "object") state.furniturePos = {};
  if (!state.cottageRooms || typeof state.cottageRooms !== "object") {
    state.cottageRooms = {
      room1: {
        activeBg: state.activeBg || "bg_default",
        wallArt: state.wallArt || "",
        placedFurniture: Array.isArray(state.placedFurniture) ? [...state.placedFurniture] : [],
        furniturePos: state.furniturePos ? JSON.parse(JSON.stringify(state.furniturePos)) : {},
        weather: state.activeWeather || "none"
      },
      room2: { activeBg: "bg_dessert_cafe", wallArt: "", placedFurniture: [], furniturePos: {}, weather: "sakura" },
      room3: { activeBg: "bg_star_balcony", wallArt: "", placedFurniture: [], furniturePos: {}, weather: "firefly" }
    };
  }
  ["room1", "room2", "room3"].forEach((rid, idx) => {
    if (!state.cottageRooms[rid]) {
      state.cottageRooms[rid] = { activeBg: COTTAGE_ROOM_DEFS[idx].defaultBg, wallArt: "", placedFurniture: [], furniturePos: {}, weather: "none" };
    }
  });
  // v6.2.0 Save-data guard: restore legacy placedFurniture if room1 is empty on cloud load
  if (state.cottageRooms.room1 && (!Array.isArray(state.cottageRooms.room1.placedFurniture) || state.cottageRooms.room1.placedFurniture.length === 0) && Array.isArray(state.placedFurniture) && state.placedFurniture.length > 0) {
    state.cottageRooms.room1.placedFurniture = [...state.placedFurniture];
  }
}

function loadActiveRoomIntoLegacyState() {
  ensureCottageRooms();
  const rm = state.cottageRooms[state.activeRoomId] || state.cottageRooms.room1;
  state.activeBg = rm.activeBg || "bg_default";
  state.wallArt = rm.wallArt || "";
  state.placedFurniture = Array.isArray(rm.placedFurniture) ? rm.placedFurniture : [];
  state.furniturePos = rm.furniturePos || {};
  state.activeWeather = rm.weather || "none";
}

const WALL_ART_SIZE_WIDTH = { sm: 17, md: 21, lg: 26 };

function getAllOwnedWallArts() {
  const list = [];
  const ownedArts = state.ownedArts || [];
  ART_CARDS.forEach(a => {
    if (ownedArts.includes(a.id)) list.push({ id: a.id, title: a.title, rarity: a.rarity, img: a.img, story: a.story });
  });
  const HONOR_ART_EMBLEMS = {
    honor_art_sports: "./assets/images/icons/icon_ui_trophy.webp",
    honor_art_royal: "./assets/images/icons/icon_mono_crown.webp",
    honor_art_concert: "./assets/images/icons/icon_ui_mic.webp"
  };
  const hOwned = new Set(state.ownedHonorItems || []);
  HONOR_PASS_TIERS.filter(t => t.type === "art" && hOwned.has(t.id) && t.imgKey && ASSETS[t.imgKey]).forEach(t => {
    list.push({ id: t.imgKey, title: formatSquadText(t.title), emblemImg: HONOR_ART_EMBLEMS[t.imgKey] || "", rarity: "SSR", img: ASSETS[t.imgKey], story: t.desc });
  });
  if (typeof SPECIAL_PET_WALL_ARTS !== "undefined" && state && state.ownedMiniPets) {
    SPECIAL_PET_WALL_ARTS.forEach(pa => {
      if ((state.ownedMiniPets[pa.petId] || 0) > 0) {
        const petObj = (typeof MINI_PETS !== "undefined") ? MINI_PETS.find(p => p.id === pa.petId) : null;
        const petNm = (petObj && typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(petObj) : (petObj ? petObj.name : "小夥伴");
        const dynTitle = String(pa.title || "").replace(/\{name\}/g, petNm);
        const dynStory = String(pa.story || "").replace(/\{name\}/g, petNm);
        list.push({ id: pa.id, petId: pa.petId, title: dynTitle, emblemImg: pa.emblemImg || "", rarity: pa.rarity, img: pa.img, story: dynStory });
      }
    });
  }
  return list;
}

function renderWallArtTitleHtml(a) {
  if (!a) return "";
  const titleHtml = (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe(a.title || "") : (a.title || "");
  if (a.emblemImg) {
    return `<img src="${a.emblemImg}" alt="" class="w-4 h-4 inline-block object-contain align-[-3px] mr-1 shrink-0 pointer-events-none select-none" />${titleHtml}`;
  }
  return titleHtml;
}

function resolveWallArtObj(artKey) {
  if (!artKey) return null;
  const list = getAllOwnedWallArts();
  return list.find(x => x.id === artKey || x.img === artKey) || null;
}

function setActiveRoomWallArt(artKey) {
  ensureCottageRooms();
  state.wallArt = artKey || "";
  saveLegacyStateIntoActiveRoom();
  saveState();
}

function getActiveRoomWallArtPos() {
  ensureCottageRooms();
  const rid = state.activeRoomId || "room1";
  const rm = state.cottageRooms && state.cottageRooms[rid];
  const p = (rm && rm.wallArtPos) ? rm.wallArtPos : {};
  return {
    left: typeof p.left === "number" ? p.left : 65,
    top: typeof p.top === "number" ? p.top : 11,
    size: WALL_ART_SIZE_WIDTH[p.size] ? p.size : "md"
  };
}

function setActiveRoomWallArtPos(patch) {
  ensureCottageRooms();
  const rid = state.activeRoomId || "room1";
  const cur = getActiveRoomWallArtPos();
  state.cottageRooms[rid].wallArtPos = { ...cur, ...patch };
  saveState();
}

function openRandomWallArtModal() {
  const list = getAllOwnedWallArts();
  if (!list.length) return;
  const curObj = resolveWallArtObj(state.wallArt);
  const curId = curObj ? curObj.id : (state.wallArt || "");
  const pool = list.filter(a => a.id !== curId);
  const pick = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length ? pool.length : list.length))];
  if (!pick) return;
  SFX.win();
  setActiveRoomWallArt(pick.id);
  const aRar = (typeof getPetRarityMeta === "function")
    ? getPetRarityMeta(pick.rarity, { isMemorial: pick.rarity === "紀念" })
    : { label: pick.rarity, badgeCls: "bg-amber-100 text-amber-900 border border-amber-300" };
  const buddyNotes = [
    "布丁狗已經把這張新畫掛在小屋牆上囉！",
    "帕恰狗說這張掛在小屋裡超有氣氛的！",
    "小屋牆面煥然一新，快回小屋看看吧！"
  ];
  const note = buddyNotes[Math.floor(Math.random() * buddyNotes.length)];
  showModal("🖼️ 小屋新掛畫換好囉！", `
    <div class="space-y-3 text-center">
      <div class="relative rounded-2xl overflow-hidden border-4 border-[#F0CFA0] bg-[#FFFDF9] shadow-md">
        <img src="${pick.img}" class="w-full aspect-[4/3] object-cover" alt="${pick.title}" />
        <span class="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10.5px] font-black shadow-2xs ${aRar.badgeCls}">${aRar.label}</span>
      </div>
      <div class="space-y-1">
        <div class="text-base font-black text-[#7D2B4C] inline-flex items-center justify-center gap-1">${renderWallArtTitleHtml(pick)}</div>
        <p class="text-xs font-bold text-[#6E5648] leading-relaxed px-2">${note}</p>
      </div>
      <div class="grid grid-cols-2 gap-2 pt-1">
        <button id="btn-rand-art-again" class="sanrio-btn py-2.5 px-3 rounded-2xl bg-[#FFF3D6] hover:bg-[#FDE8BA] border-2 border-[#E3BE74] text-[#734A0E] font-black text-xs shadow-2xs inline-flex items-center justify-center gap-1.5"><img src="./assets/images/icons/icon_mode_monopoly.webp" alt="" class="w-4 h-4 object-contain shrink-0 pointer-events-none select-none" /><span>再換一張</span></button>
        <button id="btn-rand-art-cottage" class="sanrio-btn py-2.5 px-3 rounded-2xl bg-[#FCE1EC] hover:bg-[#F9D0E1] border-2 border-[#E39BB8] text-[#7D2B4C] font-black text-xs shadow-2xs inline-flex items-center justify-center gap-1.5"><img src="./assets/images/icons/icon_ui_house.webp" alt="" class="w-4 h-4 object-contain shrink-0 pointer-events-none select-none" /><span>去小屋欣賞</span></button>
      </div>
    </div>
  `, false, {
    hideFontBtn: true, closeLabel: "🎨 回畫廊",
    onClose: () => {
      if (typeof starHubTab !== "undefined") starHubTab = "art";
      openStarHubModal();
    }
  });
  const againBtn = document.getElementById("btn-rand-art-again");
  if (againBtn) againBtn.addEventListener("click", () => { openRandomWallArtModal(); });
  const goBtn = document.getElementById("btn-rand-art-cottage");
  if (goBtn) goBtn.addEventListener("click", () => { SFX.click(); openShopAndCottageModal(); });
}

let _artSlideTimer = null;
function openArtSlideshowModal(startIdx = 0) {
  if (_artSlideTimer) { clearTimeout(_artSlideTimer); _artSlideTimer = null; }
  if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
  const list = getAllOwnedWallArts();
  if (list.length === 0) return;
  let idx = Math.max(0, startIdx % list.length);
  let autoPlay = true;
  let storyMode = false;
  let slideRunId = 0;

  const clearSlideTimer = () => {
    if (_artSlideTimer) { clearTimeout(_artSlideTimer); _artSlideTimer = null; }
  };

  const isModalClosed = () => {
    const ov = document.getElementById("modal-overlay");
    return !ov || ov.classList.contains("hidden");
  };

  const scheduleSilentNext = (runToken) => {
    clearSlideTimer();
    if (!autoPlay || storyMode || list.length <= 1) return;
    _artSlideTimer = setTimeout(() => {
      _artSlideTimer = null;
      if (runToken !== slideRunId || !autoPlay || storyMode || isModalClosed()) return;
      idx = (idx + 1) % list.length;
      renderSlide();
    }, 5000);
  };

  const speakCurrentStory = (runToken) => {
    clearSlideTimer();
    const a = list[idx];
    const rawText = `${a.title}。${a.story || ""}`;
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      storyMode = false;
      renderSlide();
      return;
    }
    let clean = String(rawText)
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
      .replace(/[【】〈〉《》「」『』]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (window.SANRIO_TTS_FIX && typeof window.SANRIO_TTS_FIX.sanitizeForTTS === "function") {
      clean = window.SANRIO_TTS_FIX.sanitizeForTTS(clean, "");
    }
    if (!clean) {
      storyMode = false;
      renderSlide();
      return;
    }
    try {
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = "zh-TW";
      u.rate = 0.93;
      u.volume = 1.0;
      const isAndroid = /Android/i.test(navigator.userAgent || "");
      if (!isAndroid && typeof pickBestTtsVoice === "function") {
        const v = pickBestTtsVoice("zh-TW", false);
        if (v) u.voice = v;
      }
      const onFinish = () => {
        if (typeof activeUtterance !== "undefined") activeUtterance = null;
        if (runToken !== slideRunId || !storyMode || isModalClosed()) return;
        if (autoPlay && list.length > 1) {
          _artSlideTimer = setTimeout(() => {
            _artSlideTimer = null;
            if (runToken !== slideRunId || !storyMode || !autoPlay || isModalClosed()) return;
            idx = (idx + 1) % list.length;
            renderSlide(true);
          }, 1200);
        } else {
          storyMode = false;
          renderSlide(false);
        }
      };
      if (typeof _dispatchSafeTts === "function") {
        _dispatchSafeTts(u);
      } else {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }
      // Bind after _dispatchSafeTts so our onend/onerror callbacks aren't overwritten
      u.onend = onFinish;
      u.onerror = () => {
        if (typeof activeUtterance !== "undefined") activeUtterance = null;
        if (runToken !== slideRunId) return;
        storyMode = false;
        if (!isModalClosed()) renderSlide(false);
      };
      state.ttsUses = (state.ttsUses || 0) + 1;
      if (typeof markDailyAction === "function") markDailyAction("tts", 1);
      saveState();
    } catch (e) {
      storyMode = false;
      if (!isModalClosed()) renderSlide(false);
    }
  };

  const renderSlide = (autoSpeakNow = false) => {
    slideRunId += 1;
    const myRun = slideRunId;
    clearSlideTimer();
    const a = list[idx];
    const aRar = (typeof getPetRarityMeta === "function")
      ? getPetRarityMeta(a.rarity, { isMemorial: a.rarity === "紀念" })
      : { label: a.rarity, badgeCls: "bg-amber-100 text-amber-900 border border-amber-300" };
    showModal(`🎬 繪本畫廊鑑賞（${idx + 1} / ${list.length}）`, `
      <div class="space-y-3 text-center">
        <div class="relative rounded-2xl overflow-hidden border-4 border-amber-200 bg-white shadow-md">
          <img src="${a.img}" class="w-full aspect-[4/3] object-cover" alt="${a.title}" />
          <span class="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10.5px] font-black shadow-2xs ${aRar.badgeCls}">${aRar.label}</span>
          ${storyMode ? `<span class="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-full text-[10.5px] font-black border border-[#E5B869] text-[#7A4212] shadow-2xs inline-flex items-center gap-1" style="background:rgba(255,248,232,0.95);"><img src="./assets/images/icons/icon_ui_speaker.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0 pointer-events-none select-none" /><span>故事朗讀中…</span></span>` : ""}
        </div>
        <div class="text-base font-black text-pink-800 inline-flex items-center justify-center gap-1">${renderWallArtTitleHtml(a)}</div>
        <p class="text-xs sm:text-sm font-bold text-stone-600 leading-relaxed px-2">${a.story || ""}</p>
        <div class="flex items-center justify-center gap-2 flex-wrap">
          <button id="btn-sl-prev" class="sanrio-btn px-3 py-1.5 rounded-xl bg-white border border-pink-200 text-pink-700 text-xs font-black inline-flex items-center gap-1"><img src="./assets/images/icons/icon_ui_arrow_left.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0 pointer-events-none select-none" /><span>上一張</span></button>
          <button id="btn-sl-speak" class="sanrio-btn px-3 py-1.5 rounded-xl ${storyMode ? "bg-[#FCE1EC] border border-[#E39BB8] text-[#7D2B4C]" : "bg-[#E8F4FA] border border-[#B5D6E8] text-[#1A5276]"} text-xs font-black inline-flex items-center gap-1"><img src="${storyMode ? "./assets/images/icons/icon_ui_mute.webp" : "./assets/images/icons/icon_ui_speaker.webp"}" alt="" class="w-3.5 h-3.5 object-contain shrink-0 pointer-events-none select-none" /><span>${storyMode ? "停止朗讀" : "聽故事"}</span></button>
          <button id="btn-sl-auto" class="sanrio-btn px-3 py-1.5 rounded-xl ${autoPlay ? "bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3]" : "bg-stone-100 text-stone-600 border border-stone-200"} text-xs font-black inline-flex items-center gap-1"><img src="${autoPlay ? "./assets/images/icons/icon_mode_clock.webp" : "./assets/images/icons/icon_ui_stage.webp"}" alt="" class="w-3.5 h-3.5 object-contain shrink-0 pointer-events-none select-none" /><span>${autoPlay ? (storyMode ? "唸完自動換頁" : "輪播中") : "自動輪播"}</span></button>
          <button id="btn-sl-next" class="sanrio-btn px-3 py-1.5 rounded-xl bg-white border border-pink-200 text-pink-700 text-xs font-black inline-flex items-center gap-1"><span>下一張</span><img src="./assets/images/icons/icon_ui_arrow_right.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0 pointer-events-none select-none" /></button>
        </div>
      </div>
    `, false, {
      closeLabel: "🎨 回畫廊",
      onClose: () => {
        slideRunId += 1;
        storyMode = false;
        clearSlideTimer();
        if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
        if (typeof starHubTab !== "undefined") starHubTab = "art";
        openStarHubModal();
      }
    });

    document.getElementById("btn-sl-prev").addEventListener("click", () => {
      SFX.click();
      if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
      idx = (idx - 1 + list.length) % list.length;
      renderSlide(storyMode);
    });
    document.getElementById("btn-sl-next").addEventListener("click", () => {
      SFX.click();
      if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
      idx = (idx + 1) % list.length;
      renderSlide(storyMode);
    });
    document.getElementById("btn-sl-speak").addEventListener("click", () => {
      if (storyMode) {
        SFX.click();
        storyMode = false;
        if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
        renderSlide(false);
      } else {
        storyMode = true;
        renderSlide(true);
      }
    });
    document.getElementById("btn-sl-auto").addEventListener("click", () => {
      SFX.click();
      autoPlay = !autoPlay;
      if (storyMode) {
        // Keep current narration running without restarting speech; just update button label
        const btn = document.getElementById("btn-sl-auto");
        if (btn) {
          btn.className = `sanrio-btn px-3 py-1.5 rounded-xl ${autoPlay ? "bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3]" : "bg-stone-100 text-stone-600 border border-stone-200"} text-xs font-black inline-flex items-center gap-1`;
          btn.innerHTML = `<img src="${autoPlay ? "./assets/images/icons/icon_mode_clock.webp" : "./assets/images/icons/icon_ui_stage.webp"}" alt="" class="w-3.5 h-3.5 object-contain shrink-0 pointer-events-none select-none" /><span>${autoPlay ? "唸完自動換頁" : "自動輪播"}</span>`;
        }
      } else {
        renderSlide(false);
      }
    });

    if (autoSpeakNow && storyMode) {
      speakCurrentStory(myRun);
    } else if (!storyMode && autoPlay) {
      scheduleSilentNext(myRun);
    }
  };

  renderSlide(false);
}

function openArtGalleryModal(startKey = "", fromCottage = true) {
  const list = getAllOwnedWallArts();
  const modalOpts = fromCottage
    ? { closeLabel: "🏠 回小屋", onClose: () => openShopAndCottageModal() }
    : { closeLabel: "↩️ 回相簿", onClose: () => { starHubTab = "art"; openStarHubModal(); } };
  if (!list.length) {
    showModal("🖼️ 收藏畫作畫廊", `
      <div class="space-y-3 text-center py-2">
        <img src="./assets/images/icons/icon_park_art.webp" alt="畫作畫廊" decoding="sync" class="w-16 h-16 mx-auto object-contain drop-shadow-sm" />
        <p class="text-sm font-bold text-stone-600">目前還沒有收藏插畫，去「🌟 星星樂園 → 插畫扭蛋」抽一張掛在小屋吧！</p>
        <button id="btn-gallery-go-gacha" class="sanrio-btn px-4 py-2 rounded-xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] text-xs font-black">🎨 前往插畫扭蛋</button>
      </div>
    `, true, modalOpts);
    const gg = document.getElementById("btn-gallery-go-gacha");
    if (gg) gg.addEventListener("click", () => { SFX.click(); starHubTab = "art"; openStarHubModal(); });
    return;
  }
  const curWallObj = resolveWallArtObj(state.wallArt);
  let idx = list.findIndex(x => x.id === startKey || x.img === startKey);
  if (idx < 0 && curWallObj) idx = list.findIndex(x => x.id === curWallObj.id);
  if (idx < 0) idx = 0;
  const a = list[idx];
  const isHung = !!(curWallObj && curWallObj.id === a.id);
  const pos = getActiveRoomWallArtPos();
  const prevKey = list[(idx - 1 + list.length) % list.length].id;
  const nextKey = list[(idx + 1) % list.length].id;
  const galRar = (typeof getPetRarityMeta === "function") ? getPetRarityMeta(a.rarity, { isMemorial: a.rarity === "紀念" }) : { label: a.rarity, badgeCls: "bg-pink-100 text-pink-800" };
  showModal(`${a.title}`, `
    <div class="space-y-2.5 text-center">
      <div class="flex items-center justify-between text-xs font-black px-1">
        <span class="text-[#7D2B4C] inline-flex items-center gap-1.5">
          <img src="./assets/images/icons/icon_park_art.webp" alt="" class="w-4 h-4 object-contain shrink-0" />
          <span>第 ${idx + 1} / ${list.length} 張</span>
          <span class="px-2 py-0.5 rounded-full text-[11px] font-black ${galRar.badgeCls}">${galRar.label}</span>
        </span>
        ${isHung ? `<span class="px-2 py-0.5 rounded-full bg-[#DCF2E5] text-[#1E563B] border border-[#9AD0B3] text-[10px]">✓ 小屋展示中</span>` : `<span class="text-[10px] text-stone-400">未掛上目前房間</span>`}
      </div>
      <img referrerpolicy="no-referrer" src="${a.img}" alt="${a.title}" class="w-full rounded-2xl border-2 border-[#EED3DC] shadow-md" />
      <p class="text-xs font-bold text-stone-700 bg-[#FFF8FB] p-2.5 rounded-2xl border border-[#F0D6DF] leading-snug inline-flex items-start gap-1.5 text-left w-full">
        <img src="./assets/images/icon_hub_book.webp" alt="" class="w-4 h-4 object-contain shrink-0 mt-0.5" />
        <span>${a.story}</span>
      </p>
      <div class="flex items-center justify-center gap-1.5 text-xs font-black">
        <span class="text-stone-500">畫框大小：</span>
        ${[["sm","小"],["md","中"],["lg","大"]].map(([sk, sl]) => `
          <button type="button" data-wall-size="${sk}" class="wall-size-btn sanrio-btn px-3 py-1 rounded-full border-2 ${pos.size === sk ? "bg-[#FDECC8] text-[#6E3B09] border-[#E0B06A]" : "bg-white text-stone-600 border-stone-200"}">${sl}</button>
        `).join("")}
      </div>
      <div class="grid grid-cols-3 gap-1.5 pt-0.5">
        <button id="btn-gal-prev" type="button" class="sanrio-btn dex-hub-play-btn py-2 px-1.5 rounded-xl bg-[#FFF3DF] hover:bg-[#FDE6C4] border-2 border-[#E6C792] text-[#6E3B09] font-black whitespace-nowrap inline-flex items-center justify-center gap-1"><img src="./assets/images/icons/icon_ui_arrow_left.webp" alt="" class="w-4 h-4 object-contain shrink-0" /><span>上一張</span></button>
        <button id="btn-gal-toggle" type="button" class="sanrio-btn dex-hub-play-btn py-2 px-1.5 rounded-xl font-black whitespace-nowrap border-2 ${isHung ? "bg-[#F5F2EE] hover:bg-[#EAE5DF] border-[#DCD5CC] text-stone-700" : "bg-[#FCE1EC] hover:bg-[#F8CEE0] border-[#E5A7BE] text-[#7D2B4C]"}">${isHung ? "撤下掛畫" : (curWallObj ? "掛上這張" : "掛回牆上")}</button>
        <button id="btn-gal-next" type="button" class="sanrio-btn dex-hub-play-btn py-2 px-1.5 rounded-xl bg-[#FFF3DF] hover:bg-[#FDE6C4] border-2 border-[#E6C792] text-[#6E3B09] font-black whitespace-nowrap inline-flex items-center justify-center gap-1"><span>下一張</span><img src="./assets/images/icons/icon_ui_arrow_right.webp" alt="" class="w-4 h-4 object-contain shrink-0" /></button>
      </div>
    </div>
  `, false, { ...modalOpts, titleIconImg: a.emblemImg || undefined });
  const prevBtn = document.getElementById("btn-gal-prev");
  const nextBtn = document.getElementById("btn-gal-next");
  const togBtn = document.getElementById("btn-gal-toggle");
  if (prevBtn) prevBtn.addEventListener("click", () => { SFX.click(); openArtGalleryModal(prevKey, fromCottage); });
  if (nextBtn) nextBtn.addEventListener("click", () => { SFX.click(); openArtGalleryModal(nextKey, fromCottage); });
  if (togBtn) togBtn.addEventListener("click", () => {
    SFX.click();
    setActiveRoomWallArt(isHung ? "" : a.id);
    openArtGalleryModal(a.id, fromCottage);
  });
  document.querySelectorAll(".wall-size-btn").forEach(b => {
    b.addEventListener("click", () => {
      SFX.click();
      setActiveRoomWallArtPos({ size: b.dataset.wallSize });
      openArtGalleryModal(a.id, fromCottage);
    });
  });
}

function saveLegacyStateIntoActiveRoom() {
  ensureCottageRooms();
  const rid = state.activeRoomId || "room1";
  const prevPos = (state.cottageRooms[rid] && state.cottageRooms[rid].wallArtPos) ? state.cottageRooms[rid].wallArtPos : undefined;
  state.cottageRooms[rid] = {
    activeBg: state.activeBg || "bg_default",
    wallArt: state.wallArt || "",
    wallArtPos: prevPos,
    placedFurniture: Array.isArray(state.placedFurniture) ? [...state.placedFurniture] : [],
    furniturePos: state.furniturePos ? JSON.parse(JSON.stringify(state.furniturePos)) : {},
    weather: state.activeWeather || "none"
  };
}

const CUSTOM_TITLE_ICONS = ["pet_dog","pet_mint","pet_pink","🍮","🍓","🍰","🍬","🐾","🎀","🧸","✨","🌟","🌈","🌸","👑","🏆","⚡","🦋"];
let _titleSubTab = "pre"; // "pre" | "suf" | "custom"
let _voucherParentMode = false;

function getComposedTitleText() {
  if (state.useCustomTitle && state.customTitleUnlocked && state.customTitleText && String(state.customTitleText).trim()) {
    const ic = state.customTitleIcon ? (state.customTitleIcon + " ") : "";
    return `${ic}${String(state.customTitleText).trim()}`;
  }
  const pre = TITLE_PREFIXES.find(x => x.id === (state.activeTitlePre || "pre_1")) || TITLE_PREFIXES[0];
  const suf = TITLE_SUFFIXES.find(x => x.id === (state.activeTitleSuf || "suf_1")) || TITLE_SUFFIXES[0];
  return `${pre.text} ${suf.text}`;
}

function renderTitleAndFrameHUD() {
  const titleEl = document.getElementById("hud-custom-title");
  if (titleEl) titleEl.innerHTML = (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(getComposedTitleText(), "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") : escapeHtmlSafe(getComposedTitleText());
  const fr = AVATAR_FRAMES.find(f => f.id === (state.activeFrame || "frame_default")) || AVATAR_FRAMES[0];
  const avEl = document.getElementById("hud-avatar-frame");
  if (avEl) {
    const ringBase = fr.id === "frame_default" ? "ring-2 ring-pink-300" : "";
    avEl.className = `sanrio-btn relative z-10 -ml-1.5 -my-1.5 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border-2 border-white overflow-hidden shadow-md flex items-center justify-center text-xl sm:text-2xl shrink-0 ${ringBase} ${fr.cls}`;
    avEl.innerHTML = getAvatarInnerHtml(state.activeAvatarId || "emoji_paw");
  }
  const npEl = document.getElementById("hud-nameplate");
  if (npEl) {
    const npMap = { frame_default: "nameplate-default", frame_sakura: "nameplate-sakura", frame_starlight: "nameplate-starlight", frame_royal: "nameplate-royal", frame_rainbow: "nameplate-rainbow" };
    npEl.className = `relative overflow-visible flex-1 min-w-0 flex items-center gap-1.5 rounded-full border-2 pl-0 pr-3 py-0.5 ml-1.5 shadow-sm transition-all cursor-pointer ${npMap[fr.id] || "nameplate-default"}`;
  }
}

function spawnFrameBattleCelebration(combo = 0) {
  const fr = AVATAR_FRAMES.find(f => f.id === (state && state.activeFrame)) || AVATAR_FRAMES[0];
  if (!fr || !fr.fxEmoji) return;
  const fx = document.getElementById("fx-layer");
  if (!fx) return;
  const cnt = combo >= 3 ? 4 : 2;
  for (let i = 0; i < cnt; i++) {
    const sp = document.createElement("span");
    sp.textContent = fr.fxEmoji;
    sp.className = "absolute pointer-events-none text-lg sm:text-2xl anim-float-dmg";
    sp.style.left = `${20 + Math.random() * 60}%`;
    sp.style.top = `${15 + Math.random() * 40}%`;
    fx.appendChild(sp);
    setTimeout(() => sp.remove(), 950);
  }
}

function buildCottageRoomTabsHtml() {
  ensureCottageRooms();
  const cur = state.activeRoomId || "room1";
  const shortNames = { room1: "溫馨小屋", room2: "甜點吧", room3: "觀星台" };
  return `
    <div class="cottage-room-tabs-row flex items-end gap-1 px-1.5 sm:px-2 pt-1.5 relative z-[3] -mb-[1px]">
      ${COTTAGE_ROOM_DEFS.map(rm => {
        const unlocked = state.unlockedRooms.includes(rm.id);
        const active = cur === rm.id;
        const disp = getRoomTabDisplay(rm.id);
        const shownName = unlocked ? String(disp.name || "") : String(shortNames[rm.id] || rm.name || "");
        const iconCls = active
          ? "w-6 h-6 sm:w-[26px] sm:h-[26px] inline-block object-contain shrink-0"
          : "w-[18px] h-[18px] inline-block object-contain shrink-0";
        const iconHtml = unlocked ? renderStickerIconHtml(disp.icon, iconCls) : renderStickerIconHtml("🔒", iconCls);
        return `
          <button data-pick-room="${rm.id}" class="pick-room-btn border-2 border-b-0 rounded-t-2xl text-center whitespace-nowrap font-black inline-flex items-center justify-center transition-all ${active ? "cottage-room-tab-active gap-1.5 px-2.5 py-2 -mt-1 bg-[#FCEBF2] text-[#7D2B4C] border-[#E5A7BE] border-t-[3px] border-t-[#DF87A8] text-xs sm:text-[13px] shadow-xs" : (unlocked ? "cottage-room-tab-idle gap-1 px-1.5 py-1.5 bg-[#FFFDF9] text-[#8A5A6C] border-[#F0D6DF] text-[11px] sm:text-xs opacity-90 hover:opacity-100" : "cottage-room-tab-idle gap-1 px-1.5 py-1.5 bg-[#FFFBF0] text-amber-800/90 border-[#EBD8B5] text-[11px] sm:text-xs opacity-85")}">
            ${iconHtml}<span class="${active ? "whitespace-nowrap" : "truncate"}">${escapeHtmlSafe(shownName)}</span>
          </button>
        `;
      }).join("")}
      ${(typeof isOnlineVipAllowed === "function" && isOnlineVipAllowed()) ? `
        <button id="btn-open-vip-gallery" type="button" title="打開個人專屬 VIP 全屏展間" class="sanrio-btn shrink-0 border-2 border-b-0 rounded-t-2xl px-2.5 py-1.5 bg-gradient-to-b from-[#FFF3C4] to-[#FCE4EC] hover:from-[#FFEA9E] hover:to-[#F9D0DE] text-[#6E3B09] border-[#E0B25B] border-t-[3px] border-t-[#D49A3A] text-[11px] sm:text-xs font-black whitespace-nowrap inline-flex items-center gap-1 shadow-xs">
          ${renderStickerIconHtml("👑", "w-3.5 h-3.5 inline-block object-contain shrink-0")}<span>VIP</span>
        </button>
      ` : ""}
    </div>
  `;
}

function buildCottageWeatherOverlayHtml() {
  ensureCottageRooms();
  const wid = state.activeWeather || "none";
  const wObj = COTTAGE_WEATHERS.find(w => w.id === wid);
  if (!wObj || wid === "none") return "";
  const sakuraCols = [
    "linear-gradient(135deg,#fff1f2,#fbcfe8)",
    "linear-gradient(135deg,#fbcfe8,#f9a8d4)",
    "linear-gradient(135deg,#fce7f3,#f472b6)"
  ];
  const starCols = ["#fef08a", "#fde047", "#ddd6fe", "#bae6fd", "#ffffff"];
  const bubbleThemes = [
    { tint: "rgba(249,168,212,0.34)", edge: "rgba(244,114,182,0.88)", glow: "rgba(244,114,182,0.5)" },
    { tint: "rgba(253,224,71,0.30)",  edge: "rgba(250,204,21,0.88)",  glow: "rgba(250,204,21,0.45)" },
    { tint: "rgba(110,231,183,0.32)", edge: "rgba(52,211,153,0.88)",  glow: "rgba(52,211,153,0.45)" },
    { tint: "rgba(125,211,252,0.34)", edge: "rgba(56,189,248,0.90)",  glow: "rgba(56,189,248,0.5)" },
    { tint: "rgba(196,181,253,0.34)", edge: "rgba(167,139,250,0.90)", glow: "rgba(167,139,250,0.5)" }
  ];
  const starSvg = (c, sz) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" style="filter:drop-shadow(0 0 5px ${c});"><path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="${c}"/></svg>`;
  const snowSvg = (sz) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" class="cw-snowsvg"><g stroke="#ffffff" stroke-width="2" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></g></svg>`;
  let back = "", front = "";
  // Scheme 2: Full-width 14 balanced lanes (left/center/right 100% covered) + deep background layer (78%)
  const lanes = wid === "sakura"
    ? [-4, 4, 12, 20, 28, 36, 44, 52, 60, 68, 76, 83, 89, 16]
    : [5, 12, 19, 26, 33, 40, 47, 54, 61, 68, 75, 82, 88, 93];
  const fireflyTops = [8, 42, 18, 56, 28, 70, 12, 48, 22, 62, 34, 74, 15, 52];
  const delays = [-0.4, -2.8, -1.3, -4.1, -0.9, -3.5, -2.1, -4.8, -1.7, -3.1, -0.2, -2.5, -4.4, -1.9];
  for (let i = 0; i < lanes.length; i++) {
    const isFront = i % 2 === 1;
    const isDeepBack = !isFront && (i % 4 === 0 || i === 10);
    const leftPct = lanes[i];
    const dur = (4.8 + (i % 4) * 1.15 + (isDeepBack ? 1.1 : 0)).toFixed(2);
    const delay = delays[i].toFixed(2);
    const op = isFront ? 0.9 : (isDeepBack ? 0.56 : 0.64);
    const fallEnd = isDeepBack ? "78%" : "64%";
    const riseStart = isDeepBack ? "80%" : "66%";
    let el = "";
    if (wid === "sakura") {
      const sz = isFront ? 13 : 9;
      el = `<span class="cw-p cw-sakura" style="left:${leftPct}%; width:${sz}px; height:${Math.round(sz*0.78)}px; background:${sakuraCols[i % sakuraCols.length]}; --p-op:${op}; --cw-end:${fallEnd}; animation:cwSakuraDrift ${dur}s linear ${delay}s infinite;"></span>`;
    } else if (wid === "firefly") {
      const topPct = isFront ? Math.min(58, fireflyTops[i]) : fireflyTops[i];
      const sz = isFront ? 14 : 9;
      const col = starCols[i % starCols.length];
      el = (i % 2 === 0)
        ? `<span class="cw-p" style="left:${leftPct}%; top:${topPct}%; --p-op:${op}; animation:cwStarFloat ${dur}s ease-in-out ${delay}s infinite;">${starSvg(col, sz)}</span>`
        : `<span class="cw-p cw-stardot" style="left:${leftPct}%; top:${topPct}%; width:${Math.max(6, sz - 4)}px; height:${Math.max(6, sz - 4)}px; background:${col}; box-shadow:0 0 9px ${col}, 0 0 3px #fff; --p-op:${op}; animation:cwStarFloat ${dur}s ease-in-out ${delay}s infinite;"></span>`;
    } else if (wid === "snow") {
      const sz = isFront ? 13 : 8;
      el = (i % 3 === 1)
        ? `<span class="cw-p" style="left:${leftPct}%; --p-op:${op}; --cw-end:${fallEnd}; animation:cwSnowFall ${dur}s linear ${delay}s infinite;">${snowSvg(sz)}</span>`
        : `<span class="cw-p cw-snoworb" style="left:${leftPct}%; width:${sz}px; height:${sz}px; --p-op:${op}; --cw-end:${fallEnd}; animation:cwSnowFall ${dur}s linear ${delay}s infinite;"></span>`;
    } else if (wid === "bubble") {
      const sz = isFront ? 18 : 12;
      const th = bubbleThemes[i % bubbleThemes.length];
      el = `<span class="cw-p cw-bubble" style="left:${leftPct}%; width:${sz}px; height:${sz}px; --b-tint:${th.tint}; --b-edge:${th.edge}; --b-glow:${th.glow}; --p-op:${op}; --cw-start:${riseStart}; animation:cwBubbleRise ${dur}s ease-in-out ${delay}s infinite;"></span>`;
    }
    if (isFront) front += el; else back += el;
  }
  return `<div class="cottage-weather-ambient cwa-${wid}"></div><div class="cottage-weather-back">${back}</div><div class="cottage-weather-front">${front}</div>`;
}

function buildCottageFurnWorkshopHtml() {
  if (state.furnitureLocked) return "";
  const hasFurnInRoom = (state.placedFurniture || []).length > 0;
  if (!hasFurnInRoom) return "";
  const selItem = selectedFurnId ? SHOP_ITEMS.find(x => x.id === selectedFurnId) : null;
  const isSelPlaced = !!(selItem && (state.placedFurniture || []).includes(selItem.id));
  if (!isSelPlaced) return "";
  if (!state.furnWorkshopOwned) {
    return `
      <div class="p-2 rounded-xl bg-[#F4FAFE] border-2 border-[#BBD9EC] flex items-center justify-between gap-2">
        <span class="text-[11px] font-black text-[#184E73] truncate">已選取「${selItem.name}」・點畫面可移位</span>
        <button id="btn-fw-stow" type="button" class="sanrio-btn px-2.5 py-1 rounded-lg bg-[#FCE8EE] border border-[#E5A7BE] text-[#8A2B4C] text-xs font-black inline-flex items-center gap-1 shrink-0"><img src="./assets/images/icons/icon_cot_bag.webp" alt="" class="w-3.5 h-3.5 object-contain" /><span>收起</span></button>
      </div>
    `;
  }
  const cPos = getFurnCoords(selItem);
  const pct = Math.round((cPos.scale || 1) * 100);
  return `
    <div class="p-2 rounded-xl bg-[#F4FAFE] border-2 border-[#BBD9EC] space-y-1.5">
      <div class="flex items-center justify-between text-[11px] font-black text-[#184E73]">
        <span class="truncate">🔧 調整「${selItem.name}」（${pct}%）</span>
        <button id="btn-fw-reset" type="button" class="text-[10.5px] underline text-stone-500 shrink-0 ml-2">↺ 重設大小</button>
      </div>
      <div class="grid grid-cols-4 gap-1.5">
        <button id="btn-fw-smaller" type="button" class="sanrio-btn py-1.5 rounded-lg bg-white border border-[#9ECAEB] text-[#184E73] text-xs font-black">－ 縮小</button>
        <button id="btn-fw-bigger" type="button" class="sanrio-btn py-1.5 rounded-lg bg-white border border-[#9ECAEB] text-[#184E73] text-xs font-black">＋ 放大</button>
        <button id="btn-fw-flip" type="button" class="sanrio-btn py-1.5 rounded-lg bg-[#E4F2FC] hover:bg-[#D5EAFA] border border-[#9ECAEB] text-[#184E73] text-xs font-black">⇄ 翻轉</button>
        <button id="btn-fw-stow" type="button" class="sanrio-btn py-1.5 rounded-lg bg-[#FCE8EE] hover:bg-[#F9D6E1] border border-[#E5A7BE] text-[#8A2B4C] text-xs font-black inline-flex items-center justify-center gap-0.5"><img src="./assets/images/icons/icon_cot_bag.webp" alt="" class="w-3.5 h-3.5 object-contain" /><span>收起</span></button>
      </div>
    </div>
  `;
}

function buildCottageRoomExtrasHtml() {
  const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  const wishedToday = state.lastWishDate === today;
  const unlockedRooms = Array.isArray(state.unlockedRooms) ? state.unlockedRooms : ["room1"];
  const hasRoom2 = unlockedRooms.includes("room2");
  const hasRoom3 = unlockedRooms.includes("room3");
  const cbRm = getCollectionBonuses();
  const teaCost = cbRm.teaPartyDiscount ? 150 : 200;
  const wishCost = cbRm.wishDiscount ? 200 : 300;
  const themeMeta = getThemeMetaForBg(state.activeBg || "bg_default");
  const teaRunsLeft = Number((state && state.teaPartyBuffRuns) || (state && state.teaPartyBuff ? 1 : 0));
  const teaDoneToday = state.lastTeaPartyDate === today;
  const teaLbl = teaRunsLeft > 0 ? `元氣加成中(剩${teaRunsLeft}場)` : (teaDoneToday ? "今日已辦派對" : `${themeMeta.teaName.replace(/^\S+\s*/, "")} (${teaCost}⭐)`);
  const wishLbl = wishedToday ? "今日已許願" : `${themeMeta.wishName.replace(/^\S+\s*/, "")} (${wishCost}⭐)`;
  const teaBtnHtml = `<button id="btn-room-teaparty" type="button" class="sanrio-btn w-full py-2 px-2 rounded-xl bg-gradient-to-r from-amber-100 to-pink-100 border-2 border-pink-300 text-pink-950 text-xs sm:text-[13px] font-black shadow-2xs whitespace-nowrap inline-flex items-center justify-center gap-1 min-w-0">${renderStickerIconHtml("🍰", "w-4 h-4 object-contain shrink-0")}<span class="truncate">${teaLbl}</span></button>`;
  const wishBtnHtml = `<button id="btn-room-wishstar" type="button" class="sanrio-btn w-full py-2 px-2 rounded-xl bg-gradient-to-r from-indigo-100 to-purple-100 border-2 border-indigo-300 text-indigo-950 text-xs sm:text-[13px] font-black shadow-2xs whitespace-nowrap inline-flex items-center justify-center gap-1 min-w-0">${renderStickerIconHtml("🌠", "w-4 h-4 object-contain shrink-0")}<span class="truncate">${wishLbl}</span></button>`;
  let roomActionBarHtml = "";
  if (hasRoom2 && hasRoom3) {
    roomActionBarHtml = `<div class="grid grid-cols-2 gap-1.5">${teaBtnHtml}${wishBtnHtml}</div>`;
  } else if (hasRoom2) {
    roomActionBarHtml = `<div class="flex">${teaBtnHtml}</div>`;
  } else if (hasRoom3) {
    roomActionBarHtml = `<div class="flex">${wishBtnHtml}</div>`;
  }
  let unlockWorkshopHtml = "";
  const hasFurnInRoom = (state.placedFurniture || []).length > 0;
  if (!state.furnitureLocked && hasFurnInRoom && !state.furnWorkshopOwned) {
    unlockWorkshopHtml = `
      <button id="btn-buy-furn-workshop" class="sanrio-btn w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-100 via-yellow-50 to-amber-100 hover:from-amber-200 border-2 border-amber-300 text-amber-950 text-xs font-black flex items-center justify-between gap-2">
        <span>🔧 解鎖家具「縮放＆左右翻轉」工坊</span>
        <span class="px-2 py-0.5 rounded-full bg-amber-300 text-amber-950 whitespace-nowrap shrink-0">⭐ 2,500</span>
      </button>
    `;
  }

  const showRoomSpecial = !!roomActionBarHtml;
  const showUnlock = !!unlockWorkshopHtml;
  if (!showRoomSpecial && !showUnlock) return "";
  return `
    <div class="space-y-1.5">
      ${showRoomSpecial ? roomActionBarHtml : ""}
      ${showUnlock ? unlockWorkshopHtml : ""}
    </div>
  `;
}

function openWeatherOrbModal() {
  ensureCottageRooms();
  const owned = new Set(state.ownedWeathers || ["none"]);
  const cur = state.activeWeather || "none";
  const cards = COTTAGE_WEATHERS.map(w => {
    const has = owned.has(w.id);
    const active = cur === w.id;
    return `
      <div class="p-3 rounded-2xl border-2 ${active ? "border-purple-500 bg-purple-50" : "border-pink-200 bg-white"} flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          ${w.img ? `<img src="${w.img}" alt="${w.name}" class="w-9 h-9 object-contain shrink-0" />` : `<span class="text-2xl">${w.icon}</span>`}
          <div>
            <div class="text-sm font-black text-stone-800">${w.name}</div>
            <div class="text-[11px] font-bold text-stone-500">${w.id === "none" ? "預設晴朗氣氛" : "套用後目前房間會飄落夢幻粒子特效"}</div>
          </div>
        </div>
        <button data-pick-weather="${w.id}" class="pick-weather-btn sanrio-btn px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap ${active ? "bg-purple-100 text-purple-900 border border-purple-300" : (has ? "bg-pink-100 text-pink-800 border border-pink-300" : "bg-amber-100 text-amber-950 border border-amber-300")}">${active ? "✓ 使用中" : (has ? "套用" : `⭐ ${w.price.toLocaleString()}`)}</button>
      </div>
    `;
  }).join("");
  showModal("🔮 天氣魔法球", `
    <div class="space-y-3">
      <div class="flex items-center justify-start text-xs font-black">
        <span class="bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full inline-flex items-center gap-1">${(typeof renderStickerIconHtml === "function") ? renderStickerIconHtml("⭐", "w-4 h-4 inline-block object-contain") : "⭐"}${(state.stars || 0).toLocaleString()}</span>
      </div>
      <div id="wb-msg" class="hidden text-center text-xs font-black text-rose-600"></div>
      <div class="space-y-2">${cards}</div>
    </div>
  `, false, { closeLabel: "🏠 回小屋", onClose: () => openShopAndCottageModal() });
  document.querySelectorAll(".pick-weather-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const wid = btn.getAttribute("data-pick-weather");
      const wObj = COTTAGE_WEATHERS.find(x => x.id === wid);
      if (!wObj) return;
      if (!owned.has(wid)) {
        if ((state.stars || 0) < wObj.price) {
          const m = document.getElementById("wb-msg");
          if (m) { m.classList.remove("hidden"); m.textContent = `⚠️ 星星還不夠喔！需要 ${wObj.price.toLocaleString()} ⭐。`; }
          SFX.hit();
          return;
        }
        state.stars -= wObj.price;
        state.ownedWeathers.push(wid);
        SFX.win();
      } else {
        SFX.click();
      }
      state.activeWeather = wid;
      saveLegacyStateIntoActiveRoom();
      saveState();
      renderHUD();
      openShopAndCottageModal();
    });
  });
}

function getChildFriendlyWeatherDesc(wObj, realWeather) {
  const magicMap = {
    none:    "太陽公公微笑中，像剛烤好的麵包暖暖的～",
    sakura:  "粉紅花瓣飄進基地，好像在下草莓糖粉雨！",
    firefly: "屋頂灑滿星星亮粉，今晚許願特別靈！",
    snow:    "軟綿綿的冰沙雪花飄呀飄，好適合窩基地～",
    bubble:  "天空冒出七彩泡泡！戳破會撿到好心情喔～"
  };
  const magicLine = magicMap[wObj.id] || magicMap.none;
  if (realWeather && realWeather.label) {
    return { realBadge: `${realWeather.icon} ${realWeather.label} ${realWeather.tempC}°C`, magicLine };
  }
  return { realBadge: `${wObj.icon} ${wObj.name}`, magicLine };
}

async function fetchDailyCottageAiBundle(forceReplyNote = "") {
  const today = getTodayStr();
  const city = getSelectedCityObj();
  const cache = state.dailyAiCache;
  if (!forceReplyNote && cache && cache.date === today && cache.cityId === city.id && Array.isArray(cache.notes) && cache.notes.length > 0) {
    return cache;
  }
  if (typeof cloudSession === "object" && cloudSession && cloudSession.aiAllowed === false) return null;
  const apiUrl = getActiveCloudUrl();
  if (!apiUrl || !apiUrl.startsWith("https://")) return null;

  const activePets = (state.activeMiniPets || []).slice(0, getMaxActiveMiniPets())
    .map(id => MINI_PETS.find(p => p.id === id))
    .filter(Boolean)
    .map(p => ({ id: p.id, name: getMiniPetDisplayName(p) }));
  const wObj = COTTAGE_WEATHERS.find(x => x.id === (state.activeWeather || "none")) || COTTAGE_WEATHERS[0];
  const fw = getTodayFoodWord();

  try {
    const res = await cloudRequest({
      action: "generateCottageTalk",
      date: today,
      cityId: city.id,
      cityName: city.name,
      lat: city.lat,
      lon: city.lon,
      magicWeather: wObj.name,
      cinnamonUnlocked: !!state.cinnamonUnlocked,
      level: state.level || 1,
      totalCorrect: state.totalCorrect || 0,
      winStreak: state.winStreak || 0,
      gradeLabel: getGradeMeta(CLOUD_GRADE).label,
      foodWord: fw,
      pets: activePets,
      ownerNote: forceReplyNote || ""
    });
    if (res && res.ok && Array.isArray(res.notes)) {
      const safeNotes = state.cinnamonUnlocked
        ? res.notes
        : res.notes.filter(n => !String(n.who || "").includes("大耳狗") && !String(n.text || "").includes("大耳狗") && !String(n.who || "").includes("肉桂") && !String(n.text || "").includes("肉桂"));
      const bundle = {
        date: today,
        cityId: city.id,
        realWeather: res.realWeather || null,
        notes: safeNotes.slice(0, 6),
        skits: Array.isArray(res.skits) ? res.skits.slice(0, 8) : [],
        ownerReply: res.ownerReply || ""
      };
      state.dailyAiCache = bundle;
      saveState();
      return bundle;
    }
  } catch (e) {}
  return null;
}

function openChalkboardModal(skipAiRefresh = false) {
  const today = getTodayStr();
  const dt = new Date();
  const wkDays = ["日", "一", "二", "三", "四", "五", "六"];
  const dateStr = `${dt.getMonth() + 1}月${dt.getDate()}日 星期${wkDays[dt.getDay()]}`;
  const city = getSelectedCityObj();
  const wObj = COTTAGE_WEATHERS.find(x => x.id === (state.activeWeather || "none")) || COTTAGE_WEATHERS[0];
  const fw = getTodayFoodWord();
  const aiC = (state.dailyAiCache && state.dailyAiCache.date === today) ? state.dailyAiCache : null;
  const wDesc = getChildFriendlyWeatherDesc(wObj, aiC && aiC.realWeather);

  if (!state.chalkLikes || state.chalkLikes.date !== today) {
    state.chalkLikes = { date: today, likedIds: [] };
  }
  const likedSet = new Set(state.chalkLikes.likedIds || []);
  const activePets = (state.activeMiniPets || []).slice(0, getMaxActiveMiniPets()).map(pid => MINI_PETS.find(p => p.id === pid)).filter(Boolean);
  const roomName = (typeof getActiveRoomName === "function") ? getActiveRoomName() : "溫馨小屋";
  const didAdventureToday = state.daily && ((state.daily.clearCnt || 0) > 0 || (state.daily.specialClearsToday || 0) > 0);

  const aiMap = new Map((aiC && Array.isArray(aiC.notes) ? aiC.notes : []).map(n => [n.id, n.text]));
  const bInfoCb = (typeof getBondInfo === "function") ? getBondInfo(state.bondExp || 0) : { lv: 1, title: "初見面小夥伴" };
  const rw = aiC && aiC.realWeather ? aiC.realWeather : null;
  const rwStr = rw ? `${city.name}今天 ${rw.tempC}°C（${rw.label}）` : `${city.name}今天天氣好舒服`;
  const todayClearsCb = (state.daily && (state.daily.clearCnt || 0)) || 0;
  const todayRightCb = (state.daily && (state.daily.correctCnt || 0)) || 0;
  const moodStickerTxt = (state.cottageMoodNote && state.cottageMoodNote.date === today && state.cottageMoodNote.text) ? String(state.cottageMoodNote.text) : "";
  const curHrCb = new Date().getHours();
  const timeGreetCb = (curHrCb >= 5 && curHrCb < 11) ? "早安" : ((curHrCb >= 11 && curHrCb < 18) ? "午安" : "晚安");
  const fixGreetStr = (s) => String(s || "").replace(/^早安([！!～~，,])/, `${timeGreetCb}$1`);
  const fixBondLvStr = (s) => String(s || "").replace(/星光友誼\s*\d+\s*級/g, `星光友誼 ${bInfoCb.lv} 級`);
  const rwPurin = rw
    ? (rw.label.includes("雨") ? `${timeGreetCb}！${rwStr}，外面滴答下雨，窩在「${roomName}」喝熱可可最棒了！`
      : (rw.tempC <= 21 ? `${timeGreetCb}！${rwStr}涼涼的！記得加件小外套，配焦糖布丁最暖心～` : `${timeGreetCb}！${rwStr}暖洋洋的！記得多喝水，今天「${bInfoCb.title}」也一起加油！`))
    : `${timeGreetCb}！今天在「${roomName}」心情超好～記得多喝水一起快樂冒險！`;
  const rwPochacco = (state.winStreak || 0) >= 2
    ? `「${getGradeMeta(CLOUD_GRADE).label}」冒險超猛的！已經連勝 ${state.winStreak} 場啦，我隨時準備好陪你繼續衝關！`
    : (todayClearsCb > 0
        ? `今天已經破關 ${todayClearsCb} 場、答對 ${todayRightCb} 題超帥的！等等要不要再跟我去跑一關？`
        : `「${getGradeMeta(CLOUD_GRADE).label}」元氣滿滿！我已經在門口熱身好了，隨時陪你跑步衝關！`);
  const rwCinn = moodStickerTxt
    ? `剛剛看到你的心情貼紙，我從軟綿綿的雲端飛來「${roomName}」靜靜陪你！星光友誼 ${bInfoCb.lv} 級 永遠罩你～`
    : `從軟綿綿的雲端飛來「${roomName}」陪你囉！星光友誼 ${bInfoCb.lv} 級 的閃亮祝福送給你～`;
  const hEmb = (id) => (typeof renderHeroEmblemHtml === "function") ? renderHeroEmblemHtml(id, "w-4 h-4 inline-block object-contain shrink-0") : "";
  const pEmb = (pet) => (typeof renderPetEmblemHtml === "function") ? renderPetEmblemHtml(pet, "w-4 h-4 inline-block object-contain shrink-0") : (pet && pet.icon ? pet.icon : "");
  const notes = [
    {
      id: "n_purin", who: `${hEmb("purin")}<span>布丁狗</span>`, av: getHeroSkinImg("purin", state.activeSkin || "default"),
      bg: "#FFFBEB", bd: "#E5C687", pin: "#E3B35C",
      text: fixGreetStr(fixBondLvStr(aiMap.get("purin") || rwPurin))
    },
    {
      id: "n_pochacco", who: `${hEmb("pochacco")}<span>帕恰狗</span>`, av: getHeroSkinImg("pochacco", state.activeSkin || "default"),
      bg: "#EEF8FD", bd: "#9CCBE6", pin: "#7BBCE0",
      text: fixGreetStr(fixBondLvStr(aiMap.get("pochacco") || rwPochacco))
    }
  ];
  if (state.cinnamonUnlocked) {
    notes.push({
      id: "n_cinnamon", who: `${hEmb("cinnamon")}<span>大耳狗</span>`, av: getHeroSkinImg("cinnamon", state.activeSkin || "default"),
      bg: "#F3FAFF", bd: "#A8D4EC", pin: "#89C4E6",
      text: fixGreetStr(fixBondLvStr(aiMap.get("cinnamon") || rwCinn))
    });
  }
  activePets.forEach(p => {
    const nm = getMiniPetDisplayName(p);
    let txt = aiMap.get(p.id);
    const hamEn = getTodayPetEnglish(HAMSTER_DAILY_ENGLISH);
    const chiEn = getTodayPetEnglish(CHINCHILLA_DAILY_ENGLISH);
    let speakPhrase = "";
    if (p.id === "pet_hood_dog") speakPhrase = fw.en;
    else if (p.id === "pet_mint_hamster") speakPhrase = hamEn.en;
    else if (p.id === "pet_chinchilla") speakPhrase = chiEn.en;
    if (!txt) {
      if (p.id === "pet_hood_dog") txt = `好想吃熱騰騰的 ${fw.en}（${fw.zh}）！答對英文題再一起去吃吧～`;
      else if (p.id === "pet_mint_hamster") txt = `${hamEn.en}（${hamEn.zh}）遇到比較難的題目也別急，${nm}一直都會在這裡陪著你喔！`;
      else if (p.id === "pet_chinchilla") txt = `咪嗚… ${chiEn.en}（${chiEn.zh}）${activePets.some(x => x.id === "pet_mint_hamster") ? "剛跟倉鼠聊完天，" : ""}大家最喜歡你了。`;
      else if (p.id === "pet_berry_cat") txt = `叮噹～草莓帽戴好了！今天去闖關一定會掉亮晶晶寶物！`;
      else if (p.id === "pet_cloud_duck") txt = `呱呱！${nm}今天也是你的頭號啦啦隊！`;
      else if (p.id === "pet_lucky_pony") txt = `噠噠噠～元寶馬鞍擦得亮晶晶！今天也要把滿滿的星星跟福氣搬回小屋喔！`;
      else txt = `✨ 星光占卜：今日幸運點心是「${fw.zh}」，下一關一定順利！`;
    }
    notes.push({
      id: `n_${p.id}`, who: `${pEmb(p)}<span>${escapeHtmlSafe(nm)}</span>`, av: p.img,
      bg: "#FFF5F9", bd: "#E8AFC6",
      text: txt, speakPhrase
    });
  });

  const ownerNoteObj = (state.chalkOwnerNote && state.chalkOwnerNote.date === today) ? state.chalkOwnerNote : null;
  const presetMoods = ["🍮 今天元氣滿滿！", "⚔️ 要去打敗大魔王！", "🍜 想跟小汪吃好料！", "💤 休息一下再出發", "🫂 今天有點累／想討抱抱"];
  const wrongCnt = (state.wrongBank || []).length;
  const dueWrongCnt = (typeof getDueWrongEntries === "function") ? getDueWrongEntries().length : wrongCnt;

  showModal("🪧 小夥伴塗鴉留言板", `
    <div class="space-y-2.5 pb-3">
      <div class="p-2.5 rounded-2xl bg-gradient-to-r from-[#FFF9EB] via-[#FFF6FA] to-[#F2F9FD] border-2 border-[#E8D0A5] space-y-1">
        <div class="flex items-center justify-between gap-1.5 flex-wrap text-xs font-black">
          <span class="text-amber-900">📅 ${dateStr}</span>
          <div class="flex items-center gap-1">
            <div class="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-full border border-[#B5D2E3] bg-white/95 shadow-2xs">
              ${typeof renderSoftLocationPinSvg === "function" ? renderSoftLocationPinSvg("w-3.5 h-3.5") : ""}
              <select id="sel-chalk-city" class="bg-transparent border-0 outline-none focus:outline-none focus:ring-0 text-[11px] font-black text-[#1E5673] pr-1 cursor-pointer">
                ${COTTAGE_CITIES.map(c => `<option value="${c.id}" ${c.id === city.id ? "selected" : ""}>${c.name}</option>`).join("")}
              </select>
            </div>
            <span class="px-2 py-0.5 rounded-full bg-white/95 border border-[#C4DCEB] text-[11px] text-[#1E5673]">${wDesc.realBadge}</span>
          </div>
        </div>
        <div class="pt-1 border-t border-amber-200/70 space-y-0.5 text-[11px] font-bold">
          <div class="text-stone-700">🏠 基地特效：${wObj.icon} ${wObj.name}</div>
          <div class="text-pink-700 leading-snug">${wDesc.magicLine}</div>
        </div>
      </div>

      <div class="p-2.5 rounded-2xl bg-white border-2 border-pink-200 space-y-1.5">
        <div class="flex items-center justify-between gap-2 text-xs font-black text-pink-800">
          <span>🌟 小主人的今日心情貼紙</span>
          ${ownerNoteObj ? `<span class="text-[10px] text-emerald-700">✓ 已貼上</span>` : ""}
        </div>
        ${ownerNoteObj ? `
          <div class="p-2 rounded-xl bg-pink-50 border border-pink-200 text-xs font-black text-pink-900 flex items-center justify-between gap-2">
            <span>「${escapeHtmlSafe(ownerNoteObj.text)}」</span>
            <button id="btn-chalk-clear-note" class="text-[10px] text-stone-400 hover:text-rose-600">重貼</button>
          </div>
          ${ownerNoteObj.reply ? `<div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900">💬 ${escapeHtmlSafe(ownerNoteObj.reply)}</div>` : ""}
        ` : `
          <div class="grid grid-cols-2 gap-1.5">
            ${presetMoods.map(m => `<button data-mood-txt="${escapeHtmlSafe(m)}" class="chalk-mood-pill px-2 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 border border-pink-200 text-[11px] font-black text-pink-800 text-center">${escapeHtmlSafe(m)}</button>`).join("")}
          </div>
          <div class="flex gap-1.5 pt-0.5">
            <input id="inp-chalk-owner" type="text" maxlength="28" placeholder="也可以自己寫一句給小夥伴..." class="flex-1 px-2.5 py-1 rounded-xl border border-pink-200 text-xs font-bold" />
            <button id="btn-chalk-post" class="sanrio-btn px-3 py-1 rounded-xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7D2B4C] text-xs font-black shrink-0">貼上</button>
          </div>
        `}
      </div>

      <div class="p-2 rounded-xl border-2 ${didAdventureToday ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-stone-50 border-dashed border-stone-300 text-stone-600"} text-xs font-black flex items-center justify-between gap-2">
        <span>${didAdventureToday ? `🌟 今日冒險戰報已解鎖！已破關 ${state.daily.clearCnt || 0} 場・答對 ${state.daily.correctCnt || 0} 題` : "🔒 先闖 1 關，解鎖今日小夥伴戰報！"}</span>
      </div>

      <div class="chalk-cork-board p-3 rounded-2xl space-y-3">
        ${notes.map((n, nIdx) => {
          const isLiked = likedSet.has(n.id);
          const tiltCls = `chalk-note-tilt-${nIdx % 3}`;
          const pinCol = n.pin || n.bd || "#f472b6";
          return `
            <div class="chalk-note-card chalk-note-pin ${tiltCls} ${isLiked ? "is-liked" : ""} p-3 pt-3.5 border-2 flex items-start gap-2.5 mx-0.5" style="background:${n.bg};border-color:${n.bd};--pin-color:${pinCol};">
              <img src="${n.av}" class="w-10 h-10 object-contain shrink-0 rounded-full bg-white/85 p-0.5 border" style="border-color:${n.bd};" alt="avatar" />
              <div class="min-w-0 flex-1 space-y-1.5">
                <div class="flex items-center justify-between gap-x-1.5 gap-y-1.5 flex-wrap">
                  <span class="text-xs font-black text-stone-800 inline-flex items-center gap-1">${n.who}</span>
                  <div class="flex items-center gap-1 flex-wrap">
                    ${n.speakPhrase ? `<button data-speak-food="${escapeHtmlSafe(n.speakPhrase)}" class="btn-chalk-food whitespace-nowrap px-2 py-0.5 rounded-full bg-white border border-amber-300 text-[10px] font-black text-amber-800">🔊 ${escapeHtmlSafe(n.speakPhrase)}</button>` : ""}
                    <button data-like-id="${n.id}" class="btn-chalk-like whitespace-nowrap px-2 py-0.5 rounded-full border text-[10px] font-black ${isLiked ? "bg-[#FCE1EC] border-[#E5A7BE] text-[#7D2B4C]" : "bg-white border-pink-300 text-pink-700"}">${isLiked ? "💖 已讚" : "🤍 按讚"}</button>
                  </div>
                </div>
                <div class="text-xs font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(n.text)}</div>
              </div>
            </div>`;
        }).join("")}
      </div>

      <div class="pt-1.5 pb-1 space-y-1.5">
        <div class="text-[11px] font-black text-stone-500 text-center">✨ 接下來想跟誰去冒險？（自己選一個吧！）</div>
        ${(() => {
          const dogObj = MINI_PETS.find(x => x.id === "pet_hood_dog");
          const hamObj = MINI_PETS.find(x => x.id === "pet_mint_hamster");
          const hasDog = !!(dogObj && state.ownedMiniPets && state.ownedMiniPets.pet_hood_dog > 0);
          const hasHam = !!(hamObj && state.ownedMiniPets && state.ownedMiniPets.pet_mint_hamster > 0);
          const dogLabel = hasDog ? getMiniPetDisplayName(dogObj) : "帕恰狗";
          const hamLabel = hasHam ? getMiniPetDisplayName(hamObj) : "布丁狗";
          const dogIconHtml = hasDog ? pEmb(dogObj) : hEmb("pochacco");
          const hamIconHtml = hasHam ? pEmb(hamObj) : hEmb("purin");
          return `<div class="grid grid-cols-2 gap-2">
            <button id="btn-chalk-go-en" class="sanrio-btn py-2 px-2 rounded-xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-300 text-sky-900 text-[11px] font-black inline-flex items-center justify-center gap-1">${dogIconHtml}<span>跟${escapeHtmlSafe(dogLabel)}：玩英文單字</span></button>
            <button id="btn-chalk-go-chal" class="sanrio-btn py-2 px-2 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-900 text-[11px] font-black inline-flex items-center justify-center gap-1">${hamIconHtml}<span>${wrongCnt > 0 ? `記憶小鬧鐘 (${dueWrongCnt > 0 ? `到期 ${dueWrongCnt}` : `共 ${wrongCnt}`})` : `跟${escapeHtmlSafe(hamLabel)}：打今日雙倍關`}</span></button>
          </div>`;
        })()}
      </div>
    </div>
  `, false, { closeLabel: "🏠 回小屋", onClose: () => openShopAndCottageModal() });

  const selCity = document.getElementById("sel-chalk-city");
  if (selCity) selCity.addEventListener("change", async () => {
    SFX.click();
    state.weatherCity = selCity.value;
    saveState();
    await fetchDailyCottageAiBundle();
    openChalkboardModal(true);
  });

  document.querySelectorAll(".btn-chalk-food").forEach(b => b.addEventListener("click", () => {
    const word = b.dataset.speakFood || "";
    const orig = b.textContent;
    b.textContent = "🔊 唸出中...";
    speakText(word);
    setTimeout(() => { if (b) b.textContent = orig; }, 1100);
  }));

  document.querySelectorAll(".btn-chalk-like").forEach(b => b.addEventListener("click", () => {
    const lid = b.dataset.likeId;
    if (!likedSet.has(lid)) {
      likedSet.add(lid);
      state.chalkLikes.likedIds = Array.from(likedSet);
      SFX.win();
      b.className = "btn-chalk-like whitespace-nowrap px-2 py-0.5 rounded-full border text-[10px] font-black bg-[#FCE1EC] border-[#E5A7BE] text-[#7D2B4C]";
      b.textContent = "💖 已讚";
      const cardEl = b.closest(".chalk-note-card");
      if (cardEl) cardEl.classList.add("is-liked");
      if (likedSet.size >= notes.length && state.chalkLikeRewardDate !== today) {
        state.chalkLikeRewardDate = today;
        state.stars = (state.stars || 0) + 3;
        renderHUD();
      }
      saveState();
    }
  }));

  const buildSmartInstantOwnerReply = (msg) => {
    const s = String(msg || "");
    const cinOk = !!state.cinnamonUnlocked;
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    if (/累|討抱|難過|哭|煩|生氣|壓力|討厭|考不好|低落/.test(s)) {
      return pick([
        "🍮 布丁狗：「抱緊緊！今天辛苦你了，不用勉強，靠在我軟軟的肚子上休息一下喔 💕」",
        "🐾 帕恰狗：「沒關係的！難過或累的時候躲進秘密基地，我們永遠站在你這邊！」",
        "💜 小龍貓：「咪嗚…（披上暖暖圍巾）我在這裡靜靜陪著你，想休息多久都可以喔。」"
      ]);
    }
    if (/魔王|打怪|闖關|挑戰|考|功課|作業|寫/.test(s)) {
      return pick([
        "🐾 帕恰狗：「喔喔！熱血沸騰起來了！我們現在就穿好球鞋陪你去挑戰！」",
        "🍮 布丁狗：「別擔心～如果卡住了就先去英文練功房暖身，我們一定能打贏！」",
        ...(cinOk ? ["☁️ 大耳狗：「我會在空中幫你看路、替你加滿星光祝福的喔！」"] : [])
      ]);
    }
    if (/吃|餓|好料|小汪|布丁|麵|蛋糕|點心|喝/.test(s)) {
      return pick([
        `🐾 大不點：「汪嗚！聽到要吃好料我耳朵都豎起來了！今天好想吃 ${fw.en}！」`,
        "🍮 布丁狗：「我也偷偷留了一塊焦糖布丁在冰箱裡，等一下一起吃吧～」"
      ]);
    }
    if (/元氣|開心|讚|棒|爽|哈哈|高興|贏|快樂/.test(s)) {
      return pick([
        "🐾 帕恰狗：「耶～跟你一起開開心心的，連我也充滿一百倍的活力啦！」",
        "🍮 布丁狗：「看到你笑瞇瞇的，小屋裡好像開出好多小花喔 🌸」"
      ]);
    }
    if (/睡|休息|懶|發呆|晚安|想睡/.test(s)) {
      return pick([
        "🍮 布丁狗：「呼啊～說到睡午覺我最在行了！我們一起蓋小毯子發呆吧 💤」",
        "🐾 帕恰狗：「適度休息才能走更遠！你先瞇一下，我在旁邊幫你站崗！」"
      ]);
    }
    if (/大耳狗|肉桂/.test(s) && cinOk) {
      return "☁️ 大耳狗：「哇，被你點名了好開心！我剛從雲端帶了一陣香香的微風給你喔～」";
    }
    if (/帕恰/.test(s)) {
      return "🐾 帕恰狗：「嘿嘿～叫我有什麼事嗎？隨時準備好陪你去散步或跑兩圈！」";
    }
    if (/布丁/.test(s)) {
      return "🍮 布丁狗：「叫我嗎？我的軟肚子和貝雷帽隨時歡迎你來摸摸喔～」";
    }
    if (/天氣|雨|晴|冷|熱|風/.test(s)) {
      return rw
        ? `🍮 布丁狗：「對呀！${city.name}今天 ${rw.tempC}°C（${rw.label}），有你來基地陪我們就最溫暖了～」`
        : "🐾 帕恰狗：「不管外面是什麼天氣，只要你在小屋裡就是大晴天！」";
    }
    return pick([
      `🍮 布丁狗：「把你寫的『${s}』小心夾進我們的秘密筆記本裡囉！今天也陪著你～」`,
      `🐾 帕恰狗：「收到『${s}』！小主人說的每句話我們都有認真聽進去喔！」`,
      `🍮 布丁狗：「謝謝你跟我們分享『${s}』，有你在的小屋最幸福了 ✨」`
    ]);
  };

  const postOwnerMood = async (txt) => {
    const clean = String(txt || "").trim().slice(0, 28);
    if (!clean) return;
    SFX.win();
    state.chalkOwnerNote = { date: today, text: clean, reply: buildSmartInstantOwnerReply(clean) };
    saveState();
    openChalkboardModal(true);
    const aiRes = await fetchDailyCottageAiBundle(clean);
    if (aiRes && aiRes.ownerReply) {
      state.chalkOwnerNote.reply = aiRes.ownerReply;
      saveState();
      openChalkboardModal(true);
    }
  };
  document.querySelectorAll(".chalk-mood-pill").forEach(b => b.addEventListener("click", () => postOwnerMood(b.dataset.moodTxt)));
  const pBtn = document.getElementById("btn-chalk-post");
  if (pBtn) pBtn.addEventListener("click", () => postOwnerMood(document.getElementById("inp-chalk-owner")?.value));
  const clrBtn = document.getElementById("btn-chalk-clear-note");
  if (clrBtn) clrBtn.addEventListener("click", () => { SFX.click(); state.chalkOwnerNote = null; saveState(); openChalkboardModal(true); });

  document.getElementById("btn-chalk-go-en").addEventListener("click", () => { SFX.click(); closeModal(); openSpellingLauncher(); });
  document.getElementById("btn-chalk-go-chal").addEventListener("click", () => {
    SFX.click(); closeModal();
    if (wrongCnt > 0) {
      if (typeof openMemoryAlarmModal === "function") openMemoryAlarmModal();
      else startPurifyMode();
    } else {
      const dd = (typeof ensureDailyDoubleState === "function") ? ensureDailyDoubleState() : null;
      const pickedSid = dd && Array.isArray(dd.stages) ? dd.stages.find(sid => !(dd.claimed || []).includes(sid)) || dd.stages[0] : null;
      const stObj = pickedSid && typeof STAGES !== "undefined" ? STAGES.find(s => s.id === pickedSid) : null;
      if (stObj && typeof startStage === "function") startStage(stObj);
      else if (typeof openDailyModal === "function") openDailyModal();
    }
  });

  if (!skipAiRefresh && (!aiC || aiC.cityId !== city.id)) {
    fetchDailyCottageAiBundle().then((res) => {
      if (res && document.getElementById("sel-chalk-city")) {
        openChalkboardModal(true);
      }
    });
  }
}
function openTitleAndFrameStudio(tab = "title") {
  if (!Array.isArray(state.ownedTitlePre)) state.ownedTitlePre = ["pre_1", "pre_2"];
  if (!Array.isArray(state.ownedTitleSuf)) state.ownedTitleSuf = ["suf_1", "suf_2"];
  if (!Array.isArray(state.ownedFrames)) state.ownedFrames = ["frame_default"];
  if (!Array.isArray(state.ownedDogAvatars)) state.ownedDogAvatars = [];
  if (!state.activeAvatarId) state.activeAvatarId = "emoji_paw";
  const curPre = state.activeTitlePre || "pre_1";
  const curSuf = state.activeTitleSuf || "suf_1";
  const curFr = AVATAR_FRAMES.find(f => f.id === (state.activeFrame || "frame_default")) || AVATAR_FRAMES[0];
  const titleOwnedCnt = state.ownedTitlePre.length + state.ownedTitleSuf.length;
  const totalTitles = TITLE_PREFIXES.length + TITLE_SUFFIXES.length;
  const nextMs = titleOwnedCnt < 8 ? "8款→經驗+2%" : (titleOwnedCnt < 12 ? "12款→星星+2%" : (titleOwnedCnt < 16 ? "16款→大絕招+5" : (titleOwnedCnt < 20 ? "20款→經驗+4%＆星+3%" : "👑 收藏加成全解鎖！")));
  const activeMsTags = [
    titleOwnedCnt >= 8 ? "經驗+2%" : "",
    titleOwnedCnt >= 12 ? "星+2%" : "",
    titleOwnedCnt >= 16 ? "大絕招+5" : "",
    titleOwnedCnt >= 20 ? "滿額+4%經驗/+3%星" : ""
  ].filter(Boolean).join("・") || "尚未達標";

  const preGrid = `
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
      ${TITLE_PREFIXES.map(p => {
        const owned = state.ownedTitlePre.includes(p.id);
        const active = !state.useCustomTitle && curPre === p.id;
        const lockSub = p.towerOnly
          ? renderWatercolorTextHtml(`🔒 突破${p.towerReq || 50}層`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")
          : `${renderStickerIconHtml("⭐", "w-3.5 h-3.5 inline-block object-contain")}<span>${p.price}</span>`;
        return `<button data-pick-pre="${p.id}" class="pick-pre-btn sanrio-btn p-2 rounded-xl border-2 text-xs font-black flex flex-col items-center justify-center gap-1 ${active ? "bg-pink-100 text-pink-900 border-pink-400 shadow-2xs" : (owned ? "bg-white text-stone-800 border-pink-200 hover:bg-pink-50" : (p.towerOnly ? "bg-stone-100 text-stone-500 border-stone-300" : "bg-amber-50 text-amber-900 border-amber-300"))}"><span class="inline-flex items-center justify-center gap-0.5 leading-snug">${renderWatercolorTextHtml(p.text, "w-4 h-4 inline-block object-contain shrink-0")}</span>${!owned ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-black inline-flex items-center justify-center gap-0.5 ${p.towerOnly ? "bg-indigo-50 text-indigo-700 border border-indigo-200" : "bg-white/90 text-amber-800 border border-amber-200"}">${lockSub}</span>` : ""}</button>`;
      }).join("")}
    </div>`;

  const sufGrid = `
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
      ${TITLE_SUFFIXES.map(s => {
        const owned = state.ownedTitleSuf.includes(s.id);
        const active = !state.useCustomTitle && curSuf === s.id;
        const lockSubS = s.towerOnly
          ? renderWatercolorTextHtml(`🔒 突破${s.towerReq || 90}層`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")
          : `${renderStickerIconHtml("⭐", "w-3.5 h-3.5 inline-block object-contain")}<span>${s.price}</span>`;
        return `<button data-pick-suf="${s.id}" class="pick-suf-btn sanrio-btn p-2 rounded-xl border-2 text-xs font-black flex flex-col items-center justify-center gap-1 ${active ? "bg-indigo-100 text-indigo-900 border-indigo-400 shadow-2xs" : (owned ? "bg-white text-stone-800 border-indigo-200 hover:bg-indigo-50" : (s.towerOnly ? "bg-stone-100 text-stone-500 border-stone-300" : "bg-amber-50 text-amber-900 border-amber-300"))}">
          <span class="inline-flex items-center justify-center gap-0.5 leading-snug">${renderWatercolorTextHtml(s.text, "w-4 h-4 inline-block object-contain shrink-0")}</span>
          ${!owned ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-black inline-flex items-center justify-center gap-0.5 ${s.towerOnly ? "bg-indigo-50 text-indigo-700 border border-indigo-200" : "bg-white/90 text-amber-800 border border-amber-200"}">${lockSubS}</span>` : ""}
        </button>`;
      }).join("")}
    </div>`;

  const curCustomIcon = state.customTitleIcon !== undefined ? state.customTitleIcon : "✨";
  const curCustomText = state.customTitleText || "";
  const isFirstNameFree = !!state.customTitleUnlocked && !curCustomText;
  const customPanel = !state.customTitleUnlocked ? `
    <div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50 via-pink-50 to-sky-50 border-2 border-pink-200 text-center space-y-2.5">
      <img src="${ASSETS.iconModalPencil}" alt="自訂稱號" loading="lazy" decoding="async" class="w-16 h-16 mx-auto object-contain drop-shadow-sm" />
      <div class="text-sm font-black text-pink-900">解鎖專屬自訂稱號</div>
      <p class="text-xs font-bold text-stone-600 leading-relaxed">輸入 1～12 字專屬詞句＋自由挑選 16 款三麗鷗可愛圖示！解鎖贈送首次免費命名，之後每次改字酌收 ⭐ 100（切換圖示或切回拼裝稱號完全免費）。</p>
      <button id="btn-unlock-custom-title" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-100 to-pink-100 border-2 border-pink-300 text-pink-900 text-xs sm:text-sm font-black shadow-2xs">✨ 立即解鎖（⭐ 1,000）</button>
    </div>
  ` : `
    <div class="p-3 rounded-2xl bg-pink-50/60 border-2 border-pink-200 space-y-2.5">
      <div class="flex items-center justify-between text-[11px] font-black text-pink-900">
        <span>選擇前置圖示（免費切換）</span>
        <button id="btn-custom-icon-none" class="px-2 py-0.5 rounded-full border text-[10px] ${curCustomIcon === "" ? "bg-[#FCE1EC] text-[#7D2B4C] border-[#E5A7BE]" : "bg-white text-stone-600 border-pink-200"}">無圖示</button>
      </div>
      <div class="grid grid-cols-6 sm:grid-cols-9 gap-1.5">
        ${CUSTOM_TITLE_ICONS.filter(ic => (ic !== "pet_dog" || (state.ownedMiniPets && state.ownedMiniPets.pet_hood_dog > 0)) && (ic !== "pet_mint" || (state.ownedMiniPets && state.ownedMiniPets.pet_mint_hamster > 0)) && (ic !== "pet_pink" || (state.ownedMiniPets && state.ownedMiniPets.pet_pink_hamster > 0))).map(ic => `
          <button data-c-icon="${ic}" class="pick-c-icon-btn h-9 rounded-xl border-2 flex items-center justify-center ${curCustomIcon === ic ? "bg-pink-100 border-pink-400 shadow-xs scale-105" : "bg-white border-pink-200 hover:bg-pink-50"}">${renderStickerIconHtml(ic, "w-6 h-6 object-contain")}</button>
        `).join("")}
      </div>
      <div class="space-y-1.5 pt-1">
        <input id="inp-custom-title" type="text" maxlength="12" value="${escapeHtmlSafe(curCustomText)}" placeholder="輸入 1～12 字專屬稱號（例：六年級布丁王）" class="w-full px-3 py-2 rounded-xl border-2 border-pink-300 bg-white text-xs sm:text-sm font-black text-stone-800" />
        <div class="grid grid-cols-2 gap-1.5">
          <button id="btn-save-custom-title" class="sanrio-btn py-2 rounded-xl bg-gradient-to-r from-pink-100 to-rose-100 border-2 border-pink-300 text-pink-900 text-xs font-black shadow-2xs">
            ${isFirstNameFree ? "✨ 免費命名套用" : "✏️ 改名套用 (⭐100)"}
          </button>
          <button id="btn-toggle-use-custom" class="sanrio-btn py-2 rounded-xl text-xs font-black border-2 ${state.useCustomTitle ? "bg-white border-pink-300 text-pink-700" : (curCustomText ? "bg-emerald-100 border-emerald-300 text-emerald-900" : "bg-stone-100 border-stone-200 text-stone-400")}" ${(!state.useCustomTitle && !curCustomText) ? "disabled" : ""}>
            ${state.useCustomTitle ? "↩️ 改用拼裝稱號" : "✓ 套用目前自訂"}
          </button>
        </div>
      </div>
    </div>`;

  const titleBody = `
    <div class="space-y-2.5">
      <div class="px-3 py-2 rounded-xl bg-amber-50/95 border border-amber-200 space-y-1 text-[12.5px] sm:text-[13px] font-black leading-snug">
        <div class="text-amber-900 flex items-center gap-1 flex-wrap">${renderStickerIconHtml("📚", "w-4 h-4 inline-block object-contain shrink-0")}<span>稱號字卡收藏 ${titleOwnedCnt}/${totalTitles}（${activeMsTags}）</span></div>
        <div class="text-pink-700">下階：${renderWatercolorTextHtml(nextMs, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5")}</div>
      </div>
      <div class="grid grid-cols-3 gap-1 p-1 rounded-xl bg-pink-100/80 border border-pink-200">
        <button data-tsub="pre" class="tfs-sub-btn py-1.5 rounded-lg text-xs font-black ${_titleSubTab === "pre" ? "bg-white text-pink-600 shadow-xs" : "text-pink-800/80"}">前綴 (${TITLE_PREFIXES.length})</button>
        <button data-tsub="suf" class="tfs-sub-btn py-1.5 rounded-lg text-xs font-black ${_titleSubTab === "suf" ? "bg-white text-indigo-600 shadow-xs" : "text-pink-800/80"}">後綴 (${TITLE_SUFFIXES.length})</button>
        <button data-tsub="custom" class="tfs-sub-btn py-1.5 rounded-lg text-xs font-black ${_titleSubTab === "custom" ? "bg-white text-rose-600 shadow-xs" : "text-pink-800/80"}">${renderWatercolorTextHtml("✏️ 自訂", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0")}</button>
      </div>
      ${_titleSubTab === "pre" ? preGrid : (_titleSubTab === "suf" ? sufGrid : customPanel)}
    </div>
  `;

  const frameBody = `
    <div class="space-y-2">
      ${AVATAR_FRAMES.map(f => {
        const owned = state.ownedFrames.includes(f.id);
        const active = curFr.id === f.id;
        return `
          <div class="p-3 rounded-2xl border-2 ${active ? "border-pink-500 bg-pink-50/70" : "border-pink-200 bg-white"} flex items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-11 h-11 rounded-2xl bg-white border-2 border-pink-300 flex items-center justify-center shrink-0 ${f.cls}">${renderStickerIconHtml(f.icon, "w-7 h-7 object-contain")}</div>
              <div class="min-w-0">
                <div class="text-sm font-black text-stone-800">${f.name}</div>
                <div class="text-[11px] font-bold text-stone-600 leading-snug">${f.desc}</div>
              </div>
            </div>
            <button data-pick-frame="${f.id}" class="pick-frame-btn sanrio-btn px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 ${active ? "bg-pink-100 border border-pink-300 text-pink-900" : (owned ? "bg-indigo-100 border border-indigo-300 text-indigo-900" : "bg-amber-100 border border-amber-300 text-amber-950")}">${active ? "✓ 配戴中" : (owned ? "配戴" : `⭐ ${f.price.toLocaleString()}`)}</button>
          </div>
        `;
      }).join("")}
    </div>
  `;

  const visibleDogs = AVATAR_DOG_ICONS.filter(d => !d.requireCinnamon || !!state.cinnamonUnlocked);
  const curAvId = state.activeAvatarId || "emoji_paw";
  const avatarBody = !state.avatarStudioUnlocked ? `
    <div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50 via-pink-50 to-sky-50 border-2 border-pink-200 text-center space-y-2.5">
      <div class="flex items-center justify-center gap-2">
        <div class="w-11 h-11 rounded-full bg-white border-2 border-amber-300 overflow-hidden shadow-xs"><img src="${ASSETS.avatarPurin}" alt="布丁狗" class="w-full h-full object-cover" /></div>
        <div class="w-11 h-11 rounded-full bg-white border-2 border-emerald-300 overflow-hidden shadow-xs"><img src="${ASSETS.avatarPochacco}" alt="帕恰狗" class="w-full h-full object-cover" /></div>
        <div class="w-11 h-11 rounded-full bg-white border-2 border-pink-300 flex items-center justify-center text-xl shadow-xs">🎀</div>
      </div>
      <div class="text-sm font-black text-pink-900">🎨 開啟「專屬頭像工坊」</div>
      <p class="text-xs font-bold text-stone-600 leading-relaxed">一次開通即可免費自由切換 <b>14 款可愛符號頭像</b>，還能收藏 <b>狗狗經典圓形頭像</b>（每款 ⭐ 200）！</p>
      <button id="btn-unlock-avatar-studio" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-100 to-pink-100 border-2 border-pink-300 text-pink-900 text-xs sm:text-sm font-black shadow-2xs">✨ 開啟頭像工坊（⭐ ${AVATAR_STUDIO_PRICE}）</button>
    </div>
  ` : `
    <div class="space-y-3">
      <div class="p-2.5 rounded-2xl bg-pink-50/70 border-2 border-pink-200 space-y-2">
        <div class="text-xs font-black text-pink-900">✨ 可愛符號（已全部解鎖・點選即換）</div>
        <div class="grid grid-cols-6 sm:grid-cols-7 gap-1.5">
          ${AVATAR_EMOJI_ICONS.filter(em => !em.requirePet || (state.ownedMiniPets && state.ownedMiniPets[em.requirePet] > 0)).map(em => {
            const active = curAvId === em.id;
            return `<button data-pick-avatar="${em.id}" title="${em.name}" class="pick-avatar-btn h-11 rounded-full border-2 flex items-center justify-center transition-transform ${active ? "bg-pink-100 border-pink-400 shadow-xs scale-105" : "bg-white border-pink-200 hover:bg-pink-50"}">${renderStickerIconHtml(em.icon, "w-7 h-7 object-contain")}</button>`;
          }).join("")}
        </div>
      </div>
      <div class="p-2.5 rounded-2xl bg-amber-50/80 border-2 border-amber-200 space-y-2">
        <div class="text-xs font-black text-amber-900">🐾 經典狗狗圓形頭像收藏</div>
        <div class="space-y-2">
          ${visibleDogs.map(d => {
            const owned = state.ownedDogAvatars.includes(d.id);
            const active = curAvId === d.id;
            return `
              <div class="p-2.5 rounded-2xl border-2 ${active ? "border-pink-500 bg-pink-50/70" : "border-amber-200 bg-white"} flex items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-12 h-12 rounded-full bg-white border-2 border-white ring-2 ring-amber-300 overflow-hidden shadow-sm shrink-0">
                    <img src="${ASSETS[d.imgKey]}" alt="${d.name}" class="w-full h-full object-cover" />
                  </div>
                  <div class="min-w-0">
                    <div class="text-xs sm:text-sm font-black text-stone-800">${d.name}</div>
                    <div class="text-[11px] font-bold text-stone-500 leading-snug">${d.desc}</div>
                  </div>
                </div>
                <button data-pick-dog-avatar="${d.id}" class="pick-dog-avatar-btn sanrio-btn px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 ${active ? "bg-pink-100 border border-pink-300 text-pink-900" : (owned ? "bg-sky-100 border border-sky-300 text-sky-900" : "bg-amber-100 border border-amber-300 text-amber-950")}">${active ? "✓ 使用中" : (owned ? "換上" : `⭐ ${d.price}`)}</button>
              </div>`;
          }).join("")}
        </div>
      </div>
    </div>`;

  const npPreviewMap = { frame_default: "nameplate-default", frame_sakura: "nameplate-sakura", frame_starlight: "nameplate-starlight", frame_royal: "nameplate-royal", frame_rainbow: "nameplate-rainbow" };
  const previewRingBase = curFr.id === "frame_default" ? "ring-2 ring-pink-300" : "";
  showModal("👑 稱號・頭像・發光框", `
    <div class="space-y-2.5">
      <div class="p-3 rounded-2xl bg-gradient-to-r from-amber-50 via-pink-50 to-sky-50 border-2 border-pink-200 space-y-1.5">
        <div class="text-[10px] font-bold text-stone-500">目前名牌實裝預覽${state.useCustomTitle ? "（✏️ 自訂中）" : ""}</div>
        <div class="relative overflow-visible flex items-center gap-2 rounded-full border-2 pl-0 pr-3 py-1 ml-1.5 shadow-sm ${npPreviewMap[curFr.id] || "nameplate-default"}">
          <div class="relative z-10 -ml-1.5 -my-2 w-12 h-12 rounded-full bg-white border-2 border-white overflow-hidden shadow-md flex items-center justify-center text-2xl shrink-0 ${previewRingBase} ${curFr.cls}">${getAvatarInnerHtml(curAvId)}</div>
          <div class="flex-1 min-w-0 text-center text-sm sm:text-base font-black text-pink-800 leading-snug truncate">${renderWatercolorTextHtml(getComposedTitleText(), "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</div>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-1">
        <button id="tfs-tab-title" class="py-2 px-1 rounded-xl text-[11px] sm:text-xs font-black border-2 whitespace-nowrap ${tab === "title" ? "bg-pink-100 text-pink-900 border-pink-300 shadow-2xs" : "bg-white text-stone-600 border-stone-200"}">${renderWatercolorTextHtml("🧩 稱號", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
        <button id="tfs-tab-avatar" class="py-2 px-1 rounded-xl text-[11px] sm:text-xs font-black border-2 whitespace-nowrap ${tab === "avatar" ? "bg-amber-100 text-amber-950 border-amber-300 shadow-2xs" : "bg-white text-stone-600 border-stone-200"}">${renderWatercolorTextHtml("🎨 頭像圖樣", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
        <button id="tfs-tab-frame" class="py-2 px-1 rounded-xl text-[11px] sm:text-xs font-black border-2 whitespace-nowrap ${tab === "frame" ? "bg-purple-100 text-purple-900 border-purple-300 shadow-2xs" : "bg-white text-stone-600 border-stone-200"}">${renderWatercolorTextHtml("✨ 發光框", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>
      </div>
      <div id="tfs-msg" class="hidden text-center text-xs font-black text-rose-600"></div>
      ${tab === "title" ? titleBody : (tab === "avatar" ? avatarBody : frameBody)}
      ${_cottageSubReturn ? "" : `<button id="tfs-back-cottage" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FFF4E6] to-[#FCEAF1] hover:from-[#FDE9D2] hover:to-[#F9DCE8] border-2 border-[#E6C5A0] text-[#6B4220] font-black text-[13px] inline-flex items-center justify-center gap-1.5 shadow-2xs">${renderStickerIconHtml("🏠", "w-4 h-4 object-contain")}<span>前往冒險小屋</span></button>`}
    </div>
  `, true, _cottageSubReturn ? { closeLabel: "🏠 回小屋", onClose: () => { _cottageSubReturn = false; openShopAndCottageModal(); } } : {});

  document.getElementById("tfs-tab-title").addEventListener("click", () => { SFX.click(); openTitleAndFrameStudio("title"); });
  document.getElementById("tfs-tab-avatar").addEventListener("click", () => { SFX.click(); openTitleAndFrameStudio("avatar"); });
  document.getElementById("tfs-tab-frame").addEventListener("click", () => { SFX.click(); openTitleAndFrameStudio("frame"); });
  const tfsBackEl = document.getElementById("tfs-back-cottage"); if (tfsBackEl) tfsBackEl.addEventListener("click", () => { SFX.click(); openShopAndCottageModal(); });
  document.querySelectorAll(".tfs-sub-btn").forEach(b => {
    b.addEventListener("click", () => {
      SFX.click();
      _titleSubTab = b.getAttribute("data-tsub") || "pre";
      openTitleAndFrameStudio("title");
    });
  });

  const showErr = (txt) => {
    const m = document.getElementById("tfs-msg");
    if (m) { m.classList.remove("hidden"); m.textContent = txt; }
    SFX.hit();
  };

  document.querySelectorAll(".pick-pre-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-pick-pre");
      const obj = TITLE_PREFIXES.find(x => x.id === id);
      if (!obj) return;
      if (!state.ownedTitlePre.includes(id)) {
        if (obj.towerOnly) return showErr(`🗼 此為限定榮譽稱號字卡，首次突破「星光無限塔第 ${obj.towerReq || 50} 層」即免費解鎖！`);
        if ((state.stars || 0) < obj.price) return showErr(`⚠️ 星星不夠喔！鑄造此稱號字卡需要 ${obj.price} ⭐。`);
        state.stars -= obj.price;
        state.ownedTitlePre.push(id);
        SFX.win();
      } else SFX.click();
      state.activeTitlePre = id;
      state.useCustomTitle = false;
      saveState(); renderHUD(); openTitleAndFrameStudio("title");
    });
  });

  document.querySelectorAll(".pick-suf-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-pick-suf");
      const obj = TITLE_SUFFIXES.find(x => x.id === id);
      if (!obj) return;
      if (!state.ownedTitleSuf.includes(id)) {
        if (obj.towerOnly) return showErr(`🗼 此為限定榮譽稱號字卡，首次突破「星光無限塔第 ${obj.towerReq || 90} 層」即免費解鎖！`);
        if ((state.stars || 0) < obj.price) return showErr(`⚠️ 星星不夠喔！鑄造此稱號字卡需要 ${obj.price} ⭐。`);
        state.stars -= obj.price;
        state.ownedTitleSuf.push(id);
        SFX.win();
      } else SFX.click();
      state.activeTitleSuf = id;
      state.useCustomTitle = false;
      saveState(); renderHUD(); openTitleAndFrameStudio("title");
    });
  });

  const unlockCustomBtn = document.getElementById("btn-unlock-custom-title");
  if (unlockCustomBtn) {
    unlockCustomBtn.addEventListener("click", () => {
      if ((state.stars || 0) < 1000) return showErr("⚠️ 解鎖專屬自訂稱號需要 1,000 ⭐ 喔！");
      state.stars -= 1000;
      state.customTitleUnlocked = true;
      if (state.customTitleIcon === undefined) state.customTitleIcon = "✨";
      SFX.win();
      saveState(); renderHUD(); openTitleAndFrameStudio("title");
    });
  }
  document.querySelectorAll(".pick-c-icon-btn").forEach(b => {
    b.addEventListener("click", () => {
      SFX.click();
      state.customTitleIcon = b.getAttribute("data-c-icon") || "";
      saveState(); renderHUD(); openTitleAndFrameStudio("title");
    });
  });
  const noIconBtn = document.getElementById("btn-custom-icon-none");
  if (noIconBtn) {
    noIconBtn.addEventListener("click", () => {
      SFX.click();
      state.customTitleIcon = "";
      saveState(); renderHUD(); openTitleAndFrameStudio("title");
    });
  }
  const saveCustomBtn = document.getElementById("btn-save-custom-title");
  if (saveCustomBtn) {
    saveCustomBtn.addEventListener("click", () => {
      const inp = document.getElementById("inp-custom-title");
      const raw = inp ? String(inp.value || "").replace(/[<>]/g, "").trim().slice(0, 12) : "";
      if (!raw) return showErr("⚠️ 請先輸入 1～12 字的專屬稱號喔！");
      const unchanged = raw === (state.customTitleText || "");
      const fee = (unchanged || !state.customTitleText) ? 0 : 100;
      if (fee > 0 && (state.stars || 0) < fee) return showErr("⚠️ 改名需要 100 ⭐，多闖幾關再來換吧！");
      if (fee > 0) state.stars -= fee;
      state.customTitleText = raw;
      state.useCustomTitle = true;
      SFX.win();
      saveState(); renderHUD(); openTitleAndFrameStudio("title");
    });
  }
  const toggleCustomBtn = document.getElementById("btn-toggle-use-custom");
  if (toggleCustomBtn) {
    toggleCustomBtn.addEventListener("click", () => {
      if (!state.useCustomTitle && !state.customTitleText) return;
      SFX.click();
      state.useCustomTitle = !state.useCustomTitle;
      saveState(); renderHUD(); openTitleAndFrameStudio("title");
    });
  }

  const unlockAvBtn = document.getElementById("btn-unlock-avatar-studio");
  if (unlockAvBtn) {
    unlockAvBtn.addEventListener("click", () => {
      if ((state.stars || 0) < AVATAR_STUDIO_PRICE) return showErr(`⚠️ 星星不夠喔！開啟頭像工坊需要 ${AVATAR_STUDIO_PRICE} ⭐。`);
      state.stars -= AVATAR_STUDIO_PRICE;
      state.avatarStudioUnlocked = true;
      SFX.win();
      if (typeof confetti === "function") confetti({ particleCount: 55, spread: 70, origin: { y: 0.55 } });
      saveState(); renderHUD(); openTitleAndFrameStudio("avatar");
    });
  }
  document.querySelectorAll(".pick-avatar-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-pick-avatar");
      if (!id) return;
      SFX.click();
      state.activeAvatarId = id;
      saveState(); renderHUD(); openTitleAndFrameStudio("avatar");
    });
  });
  document.querySelectorAll(".pick-dog-avatar-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-pick-dog-avatar");
      const dog = AVATAR_DOG_ICONS.find(x => x.id === id);
      if (!dog) return;
      if (!state.ownedDogAvatars.includes(id)) {
        if ((state.stars || 0) < dog.price) return showErr(`⚠️ 星星不夠喔！收藏「${dog.name}」需要 ${dog.price} ⭐。`);
        state.stars -= dog.price;
        state.ownedDogAvatars.push(id);
        SFX.win();
        if (typeof confetti === "function") confetti({ particleCount: 55, spread: 70, origin: { y: 0.55 } });
      } else {
        SFX.click();
      }
      state.activeAvatarId = id;
      saveState(); renderHUD(); openTitleAndFrameStudio("avatar");
    });
  });
  document.querySelectorAll(".pick-frame-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-pick-frame");
      const obj = AVATAR_FRAMES.find(x => x.id === id);
      if (!obj) return;
      if (!state.ownedFrames.includes(id)) {
        if ((state.stars || 0) < obj.price) return showErr(`⚠️ 星星不夠喔！解鎖此頭像框需要 ${obj.price.toLocaleString()} ⭐。`);
        state.stars -= obj.price;
        state.ownedFrames.push(id);
        SFX.win();
      } else SFX.click();
      state.activeFrame = id;
      saveState(); renderHUD(); openTitleAndFrameStudio("frame");
    });
  });
}

function bindCottageRoomAndExtrasEvents() {
  const vipTabBtn = document.getElementById("btn-open-vip-gallery");
  if (vipTabBtn) {
    vipTabBtn.addEventListener("click", () => {
      SFX.click();
      if (typeof openVipGalleryModal === "function") openVipGalleryModal();
    });
  }
  document.querySelectorAll(".pick-room-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      window._draftRoomSignIcon = "";
      const rid = btn.getAttribute("data-pick-room");
      const def = COTTAGE_ROOM_DEFS.find(r => r.id === rid);
      if (!def) return;
      if (state.unlockedRooms.includes(rid)) {
        SFX.click();
        saveLegacyStateIntoActiveRoom();
        state.activeRoomId = rid;
        loadActiveRoomIntoLegacyState();
        previewBgId = null; previewItemId = null;
        saveState();
        openShopAndCottageModal();
      } else {
        showModal(`🏡 擴建「${def.icon} ${def.name}」`, `
          <div class="text-center space-y-3 py-2">
            ${def.img ? `<img src="${def.img}" alt="${def.name}" class="w-24 h-24 mx-auto object-contain drop-shadow-xs" />` : `<div class="text-5xl">${def.icon}</div>`}
            <div class="text-base font-black text-pink-800">${def.name}</div>
            <p class="text-xs sm:text-sm font-bold text-stone-600 leading-relaxed">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(def.desc) : def.desc}</p>
            <div class="text-xs font-black text-amber-800 bg-amber-50 border border-amber-200 rounded-xl py-2">擴建費用：⭐ ${def.price.toLocaleString()}（目前擁有 ⭐ ${(state.stars || 0).toLocaleString()}）</div>
            <div id="rm-buy-err" class="hidden text-xs font-black text-rose-600"></div>
            <div class="grid grid-cols-2 gap-2">
              <button id="rm-cancel" class="sanrio-btn py-2.5 rounded-xl bg-stone-200 text-stone-700 font-black text-xs">先等等</button>
              <button id="rm-confirm" class="sanrio-btn py-2.5 rounded-xl bg-gradient-to-r from-amber-100 to-pink-100 hover:from-amber-200 hover:to-pink-200 border-2 border-pink-300 text-pink-900 font-black text-xs shadow-2xs">✨ 立刻擴建！</button>
            </div>
          </div>
        `, false, { hideFontBtn: true,  closeLabel: "🏠 回小屋", onClose: () => openShopAndCottageModal() });
        document.getElementById("rm-cancel").addEventListener("click", () => { SFX.click(); openShopAndCottageModal(); });
        const rmConfirmBtn = document.getElementById("rm-confirm");
        if (rmConfirmBtn) rmConfirmBtn.addEventListener("click", () => {
          if (rmConfirmBtn.disabled) return;
          if (!Array.isArray(state.unlockedRooms)) state.unlockedRooms = ["room_main"];
          if (state.unlockedRooms.includes(rid)) return;
          const curStars = Number(state.stars) || 0;
          if (curStars < def.price) {
            const e = document.getElementById("rm-buy-err");
            if (e) { e.classList.remove("hidden"); e.textContent = "⚠️ 星星還不夠喔，多闖幾關再來擴建吧！"; }
            SFX.hit(); return;
          }
          rmConfirmBtn.disabled = true;
          saveLegacyStateIntoActiveRoom();
          state.stars = curStars - def.price;
          state.unlockedRooms.push(rid);
          if (!Array.isArray(state.ownedBgs)) state.ownedBgs = ["bg_default"];
          if (!state.ownedBgs.includes(def.defaultBg)) state.ownedBgs.push(def.defaultBg);
          state.activeRoomId = rid;
          loadActiveRoomIntoLegacyState();
          saveState(); renderHUD(); SFX.win();
          if (typeof confetti === "function") confetti({ particleCount: 70, spread: 75, origin: { y: 0.55 } });
          openShopAndCottageModal();
        });
      }
    });
  });

  const accWishBtn = document.getElementById("btn-accept-souvenir");
  if (accWishBtn) accWishBtn.addEventListener("click", () => {
    SFX.click();
    const w = ensurePetWishState(); w.accepted = true; saveState();
    openShopAndCottageModal();
    setTimeout(() => showCottageBubble(`🐾 耶！出發過 1 關就能帶回 ${w.itemEn} 囉！`), 60);
  });
  const goWishBtn = document.getElementById("btn-wish-go-map");
  if (goWishBtn) goWishBtn.addEventListener("click", () => { SFX.click(); closeModal(); });
  const clmWishBtn = document.getElementById("btn-claim-souvenir");
  if (clmWishBtn) clmWishBtn.addEventListener("click", () => {
    SFX.win();
    const w = ensurePetWishState(); w.claimed = true;
    const wNm = getSouvenirWishPetName(w.petId);
    state.stars = (state.stars || 0) + 3;
    saveState(); renderHUD();
    openShopAndCottageModal();
    setTimeout(() => {
      ["cottage-pet-lead", "cottage-pet-partner", "cottage-pet-third"].forEach((pid, idx) => {
        const pEl = document.getElementById(pid);
        if (pEl) spawnFloatingCottageFx(pEl, idx % 2 === 0 ? "heartPink" : "noteSky");
      });
      if (typeof runCottageBubbleRelay === "function") {
        runCottageBubbleRelay(
          `🎉 ${wNm}：謝謝小主人帶回 ${w.itemIcon} ${w.itemEn}（+3⭐）！太棒了～`,
          `🍮 布丁狗：大家都分到一口，感覺好 sweet（甜甜的）好幸福呀！`
        );
      } else {
        showCottageBubble(`🎉 謝謝小主人帶回 ${w.itemIcon} ${w.itemEn}！+3⭐！`);
      }
    }, 80);
  });
  const cbBtn = document.getElementById("btn-cottage-chalkboard");
  if (cbBtn) cbBtn.addEventListener("click", (e) => { e.stopPropagation(); SFX.click(); openChalkboardModal(); });
  const wBtn1 = document.getElementById("btn-cottage-weather");
  if (wBtn1) wBtn1.addEventListener("click", (e) => { e.stopPropagation(); SFX.click(); openWeatherOrbModal(); });
  const wBtn2 = document.getElementById("btn-cottage-weather-bar");
  if (wBtn2) wBtn2.addEventListener("click", () => { SFX.click(); openWeatherOrbModal(); });
  const buyFwBtn = document.getElementById("btn-buy-furn-workshop");
  if (buyFwBtn) {
    buyFwBtn.addEventListener("click", () => {
      if (buyFwBtn.disabled || state.furnWorkshopOwned) return;
      const curStars = Number(state.stars) || 0;
      if (curStars < 2500) {
        SFX.hit();
        showCottageBubble("⚠️ 解鎖家具縮放＆翻轉工坊需要 2,500 ⭐ 喔！");
        return;
      }
      buyFwBtn.disabled = true;
      state.stars = curStars - 2500;
      state.furnWorkshopOwned = true;
      saveState(); renderHUD(); SFX.win();
      if (typeof confetti === "function") confetti({ particleCount: 50, spread: 65, origin: { y: 0.5 } });
      openShopAndCottageModal();
      setTimeout(() => showCottageBubble("🔧 家具工坊解鎖成功！點小屋裡的家具就能自由縮放與翻轉囉！"), 80);
    });
  }
  const adjustSelFurn = (mutator) => {
    if (!selectedFurnId) return;
    const item = SHOP_ITEMS.find(x => x.id === selectedFurnId);
    if (!item) return;
    if (typeof pushCottageLayoutUndo === "function") pushCottageLayoutUndo();
    if (!state.furniturePos) state.furniturePos = {};
    const cur = getFurnCoords(item);
    const next = { left: cur.left, bottom: cur.bottom, scale: cur.scale, flipX: cur.flipX };
    mutator(next);
    state.furniturePos[selectedFurnId] = next;
    window._cottageLayoutDirty = true;
    saveLegacyStateIntoActiveRoom();
    saveState();
    SFX.click();
    openShopAndCottageModal();
  };
  const fwSmall = document.getElementById("btn-fw-smaller");
  if (fwSmall) fwSmall.addEventListener("click", () => adjustSelFurn(n => { n.scale = Math.max(0.65, Math.round((n.scale - 0.15) * 100) / 100); }));
  const fwBig = document.getElementById("btn-fw-bigger");
  if (fwBig) fwBig.addEventListener("click", () => adjustSelFurn(n => { n.scale = Math.min(1.5, Math.round((n.scale + 0.15) * 100) / 100); }));
  const fwFlip = document.getElementById("btn-fw-flip");
  if (fwFlip) fwFlip.addEventListener("click", () => adjustSelFurn(n => { n.flipX = !n.flipX; }));
  const fwReset = document.getElementById("btn-fw-reset");
  if (fwReset) fwReset.addEventListener("click", () => adjustSelFurn(n => { n.scale = 1.0; n.flipX = false; }));
  const fwStow = document.getElementById("btn-fw-stow");
  if (fwStow) fwStow.addEventListener("click", () => {
    if (!selectedFurnId) return;
    if (typeof pushCottageLayoutUndo === "function") pushCottageLayoutUndo();
    state.placedFurniture = (state.placedFurniture || []).filter(x => x !== selectedFurnId);
    selectedFurnId = null;
    window._cottageLayoutDirty = true;
    saveLegacyStateIntoActiveRoom();
    saveState();
    SFX.click();
    openShopAndCottageModal();
  });

  const tBtn = document.getElementById("btn-open-title-studio");
  if (tBtn) tBtn.addEventListener("click", () => { SFX.click(); _cottageSubReturn = true; openTitleAndFrameStudio("title"); });

  const teaBtn = document.getElementById("btn-room-teaparty");
  if (teaBtn) {
    teaBtn.addEventListener("click", () => {
      if (teaBtn.disabled) return;
      const todayTea = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
      const curTeaRuns = Number(state.teaPartyBuffRuns || (state.teaPartyBuff ? 1 : 0));
      if (curTeaRuns > 0) { showCottageBubble(`下午茶元氣加成生效中（還剩 ${curTeaRuns} 場），快去闖關拿星星 +10%、經驗 +20% 吧！`); return; }
      if (state.lastTeaPartyDate === todayTea) { showCottageBubble("今天已經辦過下午茶派對囉，明天再一起開茶會吧！"); return; }
      const cbTea = getCollectionBonuses();
      const teaCostNow = cbTea.teaPartyDiscount ? 150 : 200;
      const curStars = Number(state.stars) || 0;
      if (curStars < teaCostNow) { showCottageBubble(`辦下午茶派對需要 ${teaCostNow} ⭐ 喔！`); SFX.hit(); return; }
      teaBtn.disabled = true;
      state.stars = curStars - teaCostNow;
      state.lastTeaPartyDate = todayTea;
      state.teaPartyBuff = true;
      state.teaPartyBuffRuns = 3;
      state.teaPartyCount = (state.teaPartyCount || 0) + 1;
      const teaBondAdd = (cbTea.teaPartyDiscount ? 12 : 10) + (cbTea.dessertCartTeaBond || 0);
      state.bondExp = (state.bondExp || 0) + teaBondAdd;
      if (typeof addPetEggProgress === "function") addPetEggProgress(1);
      saveState(); renderHUD(); SFX.win();
      if (typeof confetti === "function") confetti({ particleCount: 50, spread: 65, origin: { y: 0.5 } });
      const hasCinTea = !!(state && state.cinnamonUnlocked);
      const teaArt = hasCinTea ? ASSETS.artTeaPartyBannerCin : ASSETS.artTeaPartyBanner;
      const teaStories = hasCinTea ? [
        { story: "暖暖的陽光灑進甜點吧，布丁狗、帕恰狗與大耳狗舉起花朵茶杯一起乾杯！桌上的焦糖布丁、草莓蛋糕與剛出爐的肉桂捲香氣四溢，連小汪和迷你夥伴們都開心到搖尾巴。", note: "大耳狗的小紙條：大家圍在同一張圓桌喝下午茶，是小屋裡最幸福的時刻呢！" },
        { story: "三層點心架剛端上桌，薄荷小倉鼠和小龍貓就迫不及待捧起馬卡龍。布丁狗幫大家倒好溫熱的花果茶，滿滿的元氣在笑聲中悄悄充飽電了。", note: "布丁狗的小紙條：吃飽喝足再去冒險，待會答題一定會超級順手喔！" },
        { story: "窗外微風吹動粉彩三角旗，帕恰狗分給小汪一塊香酥小餅乾，大耳狗輕輕飄在桌邊替大家添茶，整個甜點吧充滿了溫暖又熱鬧的笑聲。", note: "帕恰狗的小紙條：乾杯！下一場冒險我們也一起全力以赴吧！" }
      ] : [
        { story: "暖暖的陽光灑進甜點吧，布丁狗與帕恰狗舉起花朵茶杯開心乾杯！桌上的焦糖布丁、草莓蛋糕與馬卡龍閃閃發亮，小汪和迷你寵物夥伴們也圍在桌邊一起享受點心時光。", note: "布丁狗的小紙條：有大家一起分享的下午茶，每一口點心都變得特別香甜！" },
        { story: "三層點心架剛端上桌，薄荷小倉鼠和小龍貓就迫不及待捧起馬卡龍。帕恰狗幫大家倒好溫熱的花果茶，滿滿的元氣在笑聲中悄悄充飽電了。", note: "帕恰狗的小紙條：吃飽喝足再去冒險，待會答題一定會超級順手喔！" },
        { story: "窗外微風吹動粉彩三角旗，小汪乖乖坐在軟墊椅上露出大大的微笑，草莓小貓咪與小鴨鴨也舉起迷你茶杯一起慶祝今天的努力！", note: "小汪的小紙條：汪！今天的點心派對一百分，期待下次再一起開茶會！" }
      ];
      const tPick = teaStories[Math.floor(Math.random() * teaStories.length)];
      const _teaModalTitle = (typeof getThemeMetaForBg === "function") ? getThemeMetaForBg(state.activeBg || "bg_default").teaName.replace(/^\S+\s*/, "") : "甜點吧下午茶派對";
      showModal(_teaModalTitle, `
        <div class="space-y-3 py-1">
          <div class="rounded-2xl overflow-hidden border-2 border-[#EED3B1] bg-[#FFFDF7] shadow-xs">
            <img src="${teaArt}" alt="下午茶派對" class="w-full h-auto object-cover block" />
          </div>
          <div class="p-3.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#F2D5B3] space-y-2.5 text-left">
            <p class="text-[13.5px] sm:text-sm font-bold text-[#5C3A1E] leading-relaxed">${tPick.story}</p>
            <div class="p-2.5 rounded-xl bg-[#FFF6F9] border border-dashed border-[#EAB5C9] text-xs font-black text-[#8E2A4A] leading-relaxed">
              ${tPick.note}
            </div>
          </div>
          <div class="text-center">
            <span class="inline-block px-4 py-1.5 rounded-full bg-[#FFF5D9] border-2 border-[#E6C584] text-[#6E450A] text-xs sm:text-sm font-black">
              派對元氣（連 3 場）：冒險經驗 +20%、星星 +10%・友誼 +${teaBondAdd}・孵蛋 +1
            </span>
          </div>
          <button id="tea-ok" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] font-black text-sm">
            開心乾杯回小屋
          </button>
        </div>
      `, false, { closeLabel: "回小屋", hideFontBtn: true, onClose: () => openShopAndCottageModal() });
      const teaOk = document.getElementById("tea-ok");
      if (teaOk) teaOk.addEventListener("click", () => { SFX.click(); openShopAndCottageModal(); });
    });
  }

  const wishBtn = document.getElementById("btn-room-wishstar");
  if (wishBtn) {
    wishBtn.addEventListener("click", () => {
      if (wishBtn.disabled) return;
      const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
      if (state.lastWishDate === today) { showCottageBubble("今天已經向流星許過願囉，明天晚上再來吧！"); return; }
      const wishCostNow = getCollectionBonuses().wishDiscount ? 200 : 300;
      const curStars = Number(state.stars) || 0;
      if (curStars < wishCostNow) { showCottageBubble(`向流星許願需要 ${wishCostNow} ⭐ 喔！`); SFX.hit(); return; }
      wishBtn.disabled = true;
      state.stars = curStars - wishCostNow;
      state.lastWishDate = today;
      state.wishStarCount = (state.wishStarCount || 0) + 1;
      const hasCinWish = !!(state && state.cinnamonUnlocked);
      const wishArt = hasCinWish ? ASSETS.artStarWishBannerCin : ASSETS.artStarWishBanner;
      // v6.50.25: 向星星許願保底回禮（隨機 100~200⭐ ＋ 孵蛋 +1 ＋ 友誼 +10）＋ 幸運籤加碼大獎
      const rebateStars = 100 + Math.floor(Math.random() * 11) * 10;
      state.stars = (Number(state.stars) || 0) + rebateStars;
      state.bondExp = (state.bondExp || 0) + 10;
      if (typeof addPetEggProgress === "function") addPetEggProgress(1);
      const fortunes = [
        {
          title: "大吉｜今日靈感大爆發，難題都能迎刃而解！",
          story: hasCinWish
            ? "一道帶著彩虹星塵的金色流星劃過陽台夜空，大耳狗在星光下輕輕揮手，布丁狗、帕恰狗與小汪一起合十許下心願，柔和的星光落在每個人身上。"
            : "一道帶著彩虹星塵的金色流星劃過陽台夜空，布丁狗與帕恰狗靠在暖燈木欄杆旁仰望星空，小汪與小寵物們也窩在野餐墊上虔誠許願。",
          note: "布丁狗的小紙條：流星聽見你的心願囉！今天不管遇到什麼題目都會閃閃發亮！",
          gift: "雙倍幸運糖 ×1 ＋ 黃金備用盾 ×1",
          fn: () => {
            addBagItemWithCap("item_candy", "雙倍幸運糖");
            addBagItemWithCap("item_shield", "黃金備用盾");
          }
        },
        {
          title: "上吉｜星光守護著你，連對手感超級順！",
          story: hasCinWish
            ? "夜風輕輕吹動陽台上的星光燈串，大耳狗帶著流星的祝福飛過夜空，桌上的小星燈跟著亮起溫暖的光暈，把滿滿的好運送到你手裡。"
            : "夜風輕輕吹動陽台上的星光燈串，小汪和小獨角獸盯著劃過雲層的金色流星，桌上的小星燈跟著亮起溫暖的光暈，把滿滿的好運送到你手裡。",
          note: "帕恰狗的小紙條：有星光和小夥伴當你的後盾，放心往前衝就對了！",
          gift: "雙倍幸運糖 ×1 ＋ 孵蛋再 +1",
          fn: () => {
            addBagItemWithCap("item_candy", "雙倍幸運糖");
            if (typeof addPetEggProgress === "function") addPetEggProgress(1);
          }
        },
        {
          title: "幸運｜小夥伴與迷你跟班今天特別黏你喔！",
          story: hasCinWish
            ? "璀璨的彩虹流星點亮整片紫藍星空，布丁狗、帕恰狗、大耳狗和 7 隻迷你寵物擠在陽台毯子上互相靠在一起，分享著今天的快樂與默契。"
            : "璀璨的彩虹流星點亮整片紫藍星空，布丁狗、帕恰狗和 7 隻迷你寵物擠在陽台毯子上互相靠在一起，分享著今天的快樂與默契。",
          note: "小汪的小紙條：汪！我們許的願望是每天都能陪你一起開心學習、一起長大！",
          gift: "星光友誼再 +15 ＋ 孵蛋再 +1",
          fn: () => {
            state.bondExp = (state.bondExp || 0) + 15;
            if (typeof addPetEggProgress === "function") addPetEggProgress(1);
          }
        }
      ];
      const pick = fortunes[Math.floor(Math.random() * fortunes.length)];
      pick.fn();
      saveState(); renderHUD(); SFX.win();
      if (typeof confetti === "function") confetti({ particleCount: 55, spread: 70, origin: { y: 0.5 } });
      showModal("流星許願幸運籤", `
        <div class="space-y-3 py-1">
          <div class="rounded-2xl overflow-hidden border-2 border-[#C8CBEF] bg-[#FFFDF7] shadow-xs">
            <img src="${wishArt}" alt="星空陽台許願" class="w-full h-auto object-cover block" />
          </div>
          <div class="p-3.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#D9DCF5] space-y-2 text-left">
            <div class="text-sm sm:text-[15px] font-black text-[#38367A] text-center">${pick.title}</div>
            <p class="text-[13px] sm:text-sm font-bold text-stone-700 leading-relaxed">${pick.story}</p>
            <div class="p-2.5 rounded-xl bg-[#F5F4FE] border border-dashed border-[#B8BCEB] text-xs font-black text-[#433E8C] leading-relaxed">
              ${pick.note}
            </div>
          </div>
          <div class="text-center space-y-1.5">
            <div>
              <span class="inline-block px-4 py-1 rounded-full bg-[#FFF8E4] border-2 border-[#E6C584] text-[#6E450A] text-xs sm:text-sm font-black">
                流星回禮：+${rebateStars} 星星・星光友誼 +10・孵蛋 +1
              </span>
            </div>
            <div>
              <span class="inline-block px-4 py-1 rounded-full bg-[#F3EFFF] border-2 border-[#C7B8EE] text-[#43327A] text-xs sm:text-sm font-black">
                幸運籤加碼：${pick.gift}
              </span>
            </div>
          </div>
          <button id="wish-ok" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#E6E5FA] to-[#FCE4EC] hover:from-[#D8D6F7] hover:to-[#F9D2DF] border-2 border-[#B8B5E8] text-[#3B377A] font-black text-sm">
            開心收下回陽台
          </button>
        </div>
      `, false, { closeLabel: "回小屋", onClose: () => openShopAndCottageModal() });
      const wishOk = document.getElementById("wish-ok");
      if (wishOk) wishOk.addEventListener("click", () => { SFX.click(); openShopAndCottageModal(); });
    });
  }
}

// Bind main header avatar frame & custom title pill clicks
const hudAvBtn = document.getElementById("hud-avatar-frame");
if (hudAvBtn) hudAvBtn.addEventListener("click", () => { SFX.click(); openTitleAndFrameStudio("frame"); });
const hudTiBtn = document.getElementById("hud-custom-title");
if (hudTiBtn) hudTiBtn.addEventListener("click", () => { SFX.click(); openTitleAndFrameStudio("title"); });
renderTitleAndFrameHUD();


// ====== Scheme C Eye-Care Font Scale & Mobile Drawer Controls ======

function applyFontScale(scale) {
  const s = FONT_SCALE_META[scale] ? scale : "md";
  document.body.setAttribute("data-font-scale", s);
  const lbl = FONT_SCALE_META[s].label;
  const btnBattle = document.getElementById("btn-font-scale");
  const btnHome = document.getElementById("btn-home-font");
  const btnCoop = document.getElementById("btn-coop-font");
  const lblHtml = (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(lbl, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5") : lbl;
  if (btnBattle) btnBattle.innerHTML = lblHtml;
  if (btnHome) btnHome.innerHTML = lblHtml;
  if (btnCoop) btnCoop.innerHTML = lblHtml;
  if (state) {
    state.fontScale = s;
    state.coopFontScale = s === "xl" ? 2 : (s === "lg" ? 1 : 0);
  }
}
applyFontScale((state && state.fontScale) || "md");

function toggleGlobalFontScale() {
  SFX.click();
  const cur = (state && state.fontScale) || "md";
  const nxt = (FONT_SCALE_META[cur] || FONT_SCALE_META.md).next;
  applyFontScale(nxt);
  saveState();
  if (coop) {
    const isSplit = (coop.subMode === "tug" || coop.subMode === "vs") && coop.faceToFace;
    if (isSplit) renderFaceToFaceSplit();
    else if (coop.subMode === "territory") renderTerritoryLocal();
    else if (coop.subMode === "bomb") renderBombLocal();
    else renderCoopState();
  } else if (onlineRoom && !onlineRoom.finished && onlineRoom.data && onlineRoom.data.status === "playing") {
    renderOnlineArena();
  }
}


// ====== 🔍 v6.18.2 讀題區臨時局部放大 A+（不影響全站預設，離開關卡自動歸零） ======
let _battleLocalFontStep = 0; // 0: 預設, 1: lg, 2: xl
function applyBattleLocalFont(step) {
  _battleLocalFontStep = Number(step) || 0;
  const qCard = document.getElementById("battle-question-card");
  const btn = document.getElementById("btn-battle-local-font");
  const mapVal = _battleLocalFontStep === 2 ? "xl" : (_battleLocalFontStep === 1 ? "lg" : "");
  if (qCard) {
    if (mapVal) qCard.setAttribute("data-local-font", mapVal);
    else qCard.removeAttribute("data-local-font");
  }
  if (btn) {
    btn.textContent = _battleLocalFontStep === 2 ? "A++" : (_battleLocalFontStep === 1 ? "A+ 大" : "A+");
    btn.classList.toggle("bg-amber-400", _battleLocalFontStep > 0);
    btn.classList.toggle("text-amber-950", _battleLocalFontStep > 0);
    btn.classList.toggle("bg-amber-50", _battleLocalFontStep === 0);
    btn.classList.toggle("text-amber-900", _battleLocalFontStep === 0);
  }
}
const _battleLocalFontBtn = document.getElementById("btn-battle-local-font");
if (_battleLocalFontBtn) {
  _battleLocalFontBtn.addEventListener("click", () => {
    SFX.click();
    applyBattleLocalFont((_battleLocalFontStep + 1) % 3);
  });
}

const fontBtnEl = document.getElementById("btn-font-scale");
if (fontBtnEl) fontBtnEl.addEventListener("click", toggleGlobalFontScale);
const homeParentBtnEl = document.getElementById("btn-home-parent");
if (homeParentBtnEl) {
  homeParentBtnEl.addEventListener("click", () => {
    if (typeof SFX !== "undefined" && SFX.click) SFX.click();
    if (typeof openParentCenterEntry === "function") openParentCenterEntry("weekly", { fromHome: true });
  });
}
const homeFontBtnEl = document.getElementById("btn-home-font");
if (homeFontBtnEl) homeFontBtnEl.addEventListener("click", toggleGlobalFontScale);
const mapViewMapBtn = document.getElementById("btn-mapview-map");
const mapViewListBtn = document.getElementById("btn-mapview-list");
if (mapViewMapBtn) mapViewMapBtn.addEventListener("click", () => { SFX.click(); state.mapViewMode = "map"; saveState(); renderMap(); });
if (mapViewListBtn) mapViewListBtn.addEventListener("click", () => { SFX.click(); state.mapViewMode = "list"; saveState(); renderMap(); });
const toggleBagEl = document.getElementById("btn-toggle-bag");
if (toggleBagEl) {
  toggleBagEl.addEventListener("click", () => {
    SFX.click();
    const dr = document.getElementById("battle-bag-drawer");
    if (dr) dr.classList.toggle("hidden");
  });
}
const bossDlgEl = document.getElementById("boss-dialogue-box");
if (bossDlgEl) {
  bossDlgEl.addEventListener("click", () => {
    bossDlgEl.classList.add("hidden");
  });
}

// PWA Service Worker & iOS Auto-Update Engine (免重裝自動偵測更新)
const APP_VERSION = "v6.50.61";
// v6.3.5: 由永久同網域圖庫快取按需快取，開機不搶頻寬預載 19 張圖
let _pwaReg = null;
let _lastUpdateCheckTs = 0;

// 清除強制更新後留下的 ?v=... 參數，維持網址整潔
try {
  if (location.search && (location.search.includes("v=") || location.search.includes("t="))) {
    history.replaceState(null, "", location.pathname + location.hash);
  }
} catch (e) {}

function showPwaUpdateBanner(remoteVer) {
  if (document.getElementById("pwa-update-banner")) return;
  const bar = document.createElement("div");
  bar.id = "pwa-update-banner";
  bar.className = "fixed top-2 left-1/2 -translate-x-1/2 z-[999] w-[92%] max-w-md px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#FCE0A8] text-[#7A1F42] shadow-xl border-2 border-white flex items-center justify-between gap-2";
  bar.innerHTML = `
    <div class="text-xs sm:text-sm font-black leading-tight">🎉 發現新版本 ${remoteVer}！<br/><span class="text-[10px] font-bold opacity-95">點右方立即更新（免重裝、存檔完全保留）</span></div>
    <button id="btn-pwa-apply-now" class="sanrio-btn shrink-0 px-3 py-1.5 rounded-xl bg-white text-pink-600 text-xs font-black shadow">立即更新</button>
  `;
  document.body.appendChild(bar);
  const applyBtn = document.getElementById("btn-pwa-apply-now");
  if (applyBtn) {
    applyBtn.addEventListener("click", () => {
      applyBtn.disabled = true;
      applyBtn.textContent = "更新中...";
      forceReloadLatestApp(remoteVer);
    });
  }
}

async function forceReloadLatestApp(targetVer) {
  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== "sanrio-rpg-assets-v1" && k !== "sanrio-rpg-banks-v6").map((k) => caches.delete(k)));
    }
  } catch (e) {}
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      await new Promise((resolve) => {
        const mc = new MessageChannel();
        mc.port1.onmessage = () => resolve();
        setTimeout(resolve, 600);
        navigator.serviceWorker.controller.postMessage({ type: "CLEAR_ALL_CACHES" }, [mc.port2]);
      });
    }
    if (_pwaReg) await _pwaReg.update().catch(() => {});
  } catch (e) {}
  const cleanPath = location.origin + location.pathname;
  location.replace(`${cleanPath}?v=${encodeURIComponent(targetVer || APP_VERSION)}&t=${Date.now()}`);
}

async function checkForAppUpdate(manual = false) {
  const now = Date.now();
  const lastStored = Number(localStorage.getItem("sanrio_last_upd_chk") || 0);
  if (!manual && (now - _lastUpdateCheckTs < 1800000 || now - lastStored < 1800000)) {
    return { hasUpdate: false, remoteVer: APP_VERSION };
  }
  _lastUpdateCheckTs = now;
  try { localStorage.setItem("sanrio_last_upd_chk", String(now)); } catch (_) {}
  if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
    return { hasUpdate: false, remoteVer: APP_VERSION };
  }
  try {
    let remoteVer = "";
    try {
      const swRes = await fetch(`./sw.js?_chk=${now}`, { cache: "no-store" });
      if (swRes && swRes.ok) {
        const swTxt = await swRes.text();
        const mSw = swTxt.match(/APP_CACHE\s*=\s*["']sanrio-rpg-app-v(\d+)-(\d+)-(\d+)["']/);
        if (mSw) remoteVer = `v${mSw[1]}.${mSw[2]}.${mSw[3]}`;
      }
    } catch (_) {}
    if (!remoteVer) {
      const res = await fetch(`./index.html?_chk=${now}`, { cache: "no-store" });
      if (!res || !res.ok) return { hasUpdate: false, remoteVer: APP_VERSION };
      const txt = await res.text();
      const mLegacy = txt.match(/const\s+APP_VERSION\s*=\s*"(v[^"]+)"/);
      const mMod = txt.match(/game_systems\.js\?v=([0-9.]+)/);
      remoteVer = mLegacy ? mLegacy[1] : (mMod ? ("v" + mMod[1]) : "");
    }
    if (remoteVer && remoteVer !== APP_VERSION) {
      showPwaUpdateBanner(remoteVer);
      return { hasUpdate: true, remoteVer };
    }
    return { hasUpdate: false, remoteVer: remoteVer || APP_VERSION };
  } catch (e) {
    return { hasUpdate: false, remoteVer: APP_VERSION };
  }
}

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
      .then((reg) => {
        _pwaReg = reg;
        reg.update().catch(() => {});
      })
      .catch(() => {});
    setTimeout(() => checkForAppUpdate(false), 12000);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      if (_pwaReg) _pwaReg.update().catch(() => {});
      checkForAppUpdate(false);
      if (cloudSession.loggedIn && !cloudWriteLockedUntilResolved && cloudMeta.pendingSync) pushToCloud(true);
    } else if (document.visibilityState === "hidden") {
      if (cloudSession.loggedIn && !cloudWriteLockedUntilResolved && cloudMeta.pendingSync) pushToCloud(true);
    }
  });
  window.addEventListener("pagehide", () => {
    if (cloudSession.loggedIn && !cloudWriteLockedUntilResolved && cloudMeta.pendingSync) pushToCloud(true);
  });
  window.addEventListener("online", () => {
    if (cloudSession.loggedIn && !cloudWriteLockedUntilResolved && cloudMeta.pendingSync) pushToCloud(true);
  });
}
window.addEventListener("load", () => {
  setTimeout(() => { if (typeof checkCloudNewerOnStartup === "function") checkCloudNewerOnStartup(); }, 1500);
});

// ====== v6.8.2 Stage R2: Desktop Battle Keyboard Shortcuts (1-4 / A-D, Enter/Space, R, H) ======
window.addEventListener("keydown", (ev) => {
  if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const tag = (ev.target && ev.target.tagName) ? ev.target.tagName.toUpperCase() : "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (ev.target && ev.target.isContentEditable)) return;
  const modalOv = document.getElementById("modal-overlay");
  if (modalOv && !modalOv.classList.contains("hidden")) return;
  const viewBattle = document.getElementById("view-battle");
  if (!viewBattle || viewBattle.classList.contains("hidden")) return;
  if (typeof battle === "undefined" || !battle) return;

  const k = String(ev.key || "").toLowerCase();
  if (!battle.answered) {
    const idxMap = { "1": 0, "2": 1, "3": 2, "4": 3, "a": 0, "b": 1, "c": 2, "d": 3 };
    if (k in idxMap) {
      const btns = document.querySelectorAll("#q-options button");
      const targetBtn = btns[idxMap[k]];
      if (targetBtn && !targetBtn.disabled && !targetBtn.classList.contains("hidden")) {
        ev.preventDefault();
        targetBtn.click();
      }
    } else if (k === "r") {
      const spk = document.getElementById("btn-speak");
      if (spk) { ev.preventDefault(); spk.click(); }
    } else if (k === "h") {
      const hBtn = document.getElementById("btn-hint");
      if (hBtn && !hBtn.disabled) { ev.preventDefault(); hBtn.click(); }
    }
  } else {
    if (k === "enter" || k === " ") {
      if (k === " ") ev.preventDefault();
      const nxt = document.getElementById("btn-next-q");
      if (nxt && !nxt.disabled) { ev.preventDefault(); nxt.click(); }
    } else if (k === "r") {
      const spkEx = document.getElementById("btn-speak-explain");
      if (spkEx) { ev.preventDefault(); spkEx.click(); }
    }
  }
});
