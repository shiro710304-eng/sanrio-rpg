// ===== v5.6.0 English Interactive Arcade Module (5 Non-MCQ Learning Modes) =====
// Modes:
//   #1 🧱 句型火車重組 (startSentenceTrain)
//   #2 🔍 文法小偵探   (startGrammarDetective)
//   #3 🎧 3階鷹架聽寫  (startPhonicsDictation)
//   #4 🧺 單字分類輸送帶 (startWordConveyor)
//   #6 🎙️ 開口音波挑戰 (startVoiceWaveChallenge)

(function () {
  "use strict";

  let _eaConveyorRaf = null;
  let _eaConveyorTimer = null;
  let _eaRecog = null;

  function stopEnglishArcadeTimers() {
    if (_eaConveyorRaf) { cancelAnimationFrame(_eaConveyorRaf); _eaConveyorRaf = null; }
    if (_eaConveyorTimer) { clearTimeout(_eaConveyorTimer); _eaConveyorTimer = null; }
    if (_eaRecog) {
      try { _eaRecog.abort(); } catch (e) {}
      _eaRecog = null;
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  }
  window.stopEnglishArcadeTimers = stopEnglishArcadeTimers;

  function getCurGradeNum() {
    const g = (typeof CLOUD_GRADE !== "undefined" && CLOUD_GRADE) ? CLOUD_GRADE : "G4";
    const n = parseInt(String(g).replace(/\D/g, ""), 10);
    return isNaN(n) ? 4 : Math.max(1, Math.min(6, n));
  }

  function eaSpeak(text, rate) {
    const r = (rate && rate <= 0.76) ? ((typeof getEnSlowRate === "function") ? getEnSlowRate() : 0.52) : ((typeof getEnNormRate === "function") ? getEnNormRate() : 0.85);
    if (typeof speakVocabEn === "function") {
      speakVocabEn(text, r);
    } else if (typeof speakText === "function") {
      speakText(text);
    }
  }

  function eaAwardAndFinish(title, icon, correctCnt, totalCnt, baseStars, baseExp, modeCode, replayFn, backTab, deckMeta) {
    stopEnglishArcadeTimers();
    const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
    const acc = totalCnt > 0 ? Math.round((correctCnt / totalCnt) * 100) : 100;
    let starsWon = Math.max(5, Math.round(baseStars * (0.4 + 0.6 * (correctCnt / Math.max(1, totalCnt)))));
    let expWon = Math.max(8, Math.round(baseExp * (0.4 + 0.6 * (correctCnt / Math.max(1, totalCnt)))));
    let firstClearBonus = 0;
    if (!state.arcadeDaily || state.arcadeDaily.date !== today) {
      state.arcadeDaily = { date: today, claimed: false, plays: 0 };
    }
    state.arcadeDaily.plays = (state.arcadeDaily.plays || 0) + 1;
    if (!state.arcadeDaily.claimed && correctCnt >= Math.max(1, Math.ceil(totalCnt * 0.5))) {
      state.arcadeDaily.claimed = true;
      firstClearBonus = 15;
      starsWon += firstClearBonus;
    }
    let deckBadgeMsg = "";
    if (deckMeta && deckMeta.deckId && typeof ensureVocabDecks === "function") {
      const dk = ensureVocabDecks().find(d => d.id === deckMeta.deckId);
      if (dk) {
        if (Array.isArray(deckMeta.masteredWords) && deckMeta.masteredWords.length) {
          const mSet = new Set(deckMeta.masteredWords.map(x => String(x).toLowerCase()));
          (dk.words || []).forEach(w => {
            if (mSet.has(String(w.word || "").toLowerCase())) {
              w.mastery = Math.min(3, (w.mastery || 0) + 1);
            }
          });
        }
        if (deckMeta.badgeKey && acc >= 60) {
          if (!dk.clearedModes) dk.clearedModes = {};
          dk.clearedModes[deckMeta.badgeKey] = true;
          const cm = dk.clearedModes;
          if (!dk.masterClaimed && cm.flash && cm.listen && cm.spell && cm.sentence) {
            dk.masterClaimed = true;
            starsWon += 60;
            expWon += 80;
            deckBadgeMsg = "🏆 點亮全部 4 顆徽章！領取單字大師大獎 +60 ⭐、+80 經驗！";
          } else {
            deckBadgeMsg = "✨ 已同步累積本單字本熟練度與通關徽章！";
          }
        } else if (deckMeta.masteredWords && deckMeta.masteredWords.length) {
          deckBadgeMsg = "✨ 已同步為答對的單字累積 +1★ 熟練度！";
        }
      }
    }
    const _eaGentleRes = (typeof claimGentleSubjectInviteBonus === "function") ? claimGentleSubjectInviteBonus("英文") : null;
    state.stars = (state.stars || 0) + starsWon;
    if (typeof grantExp === "function") grantExp(expWon);
    if (typeof syncDailyProgress === "function") {
      syncDailyProgress(false, false, true, { subject: "英文", isPerfect: correctCnt === totalCnt });
    }
    if (typeof saveState === "function") saveState();
    if (typeof renderHUD === "function") renderHUD();
    if (typeof SFX !== "undefined" && SFX.win) SFX.win();
    if (typeof confetti === "function") confetti({ particleCount: 55, spread: 70, origin: { y: 0.55 } });

    const _eaBadge = acc >= 80 ? ASSETS.badgePerfect : ASSETS.badgePass;
    showModal(`${icon} ${title} 完成！`, (typeof renderWatercolorHtmlSafe === "function" ? renderWatercolorHtmlSafe : (x => x))(`
      <div class="text-center space-y-3 py-1">
        ${typeof renderVictoryStageBannerHtml === "function" ? renderVictoryStageBannerHtml({ badgeImg: _eaBadge }) : `<img src="${_eaBadge}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />`}
        <div class="text-lg font-black text-indigo-900">${acc === 100 ? "太厲害了！全對零失誤通關！" : (acc >= 70 ? "表現超棒，英文實力又升級啦！" : "練習得很好，再玩一次會更順手！")}</div>
        <div class="grid grid-cols-3 gap-2 text-xs font-black">
          <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-stone-500">正確率</div><div class="text-lg text-emerald-700">${acc}%</div></div>
          <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-stone-500">星星</div><div class="text-lg text-amber-700">+${starsWon} ⭐</div></div>
          <div class="p-2.5 rounded-2xl bg-sky-50 border border-sky-200"><div class="text-stone-500">經驗值</div><div class="text-lg text-sky-700">+${expWon}</div></div>
        </div>
        ${firstClearBonus > 0 ? `<div class="p-2 rounded-xl bg-gradient-to-r from-amber-100 to-pink-100 border border-amber-300 text-xs font-black text-amber-900">🎁 已領取「🎪 英文遊樂場今日首勝獎 +15 ⭐」！</div>` : ""}
        ${_eaGentleRes ? `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-black text-emerald-800">${_eaGentleRes.text}</div>` : ""}
        ${deckBadgeMsg ? `<div class="p-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-black text-indigo-900">${deckBadgeMsg}</div>` : ""}
        <div class="grid grid-cols-2 gap-2 pt-1">
          <button id="ea-fin-replay" class="sanrio-btn py-2.5 rounded-2xl bg-[#E6E3FA] hover:bg-[#D8D3F7] border-2 border-[#ABA3DF] text-[#3B3078] font-black text-sm">🔄 再玩一局</button>
          <button id="ea-fin-back" class="sanrio-btn py-2.5 rounded-2xl bg-[#F5F2EE] hover:bg-[#EAE5DF] border-2 border-[#DCD5CC] text-stone-700 font-black text-sm">${backTab === "active" ? "📘 返回單字本" : "🏕️ 返回特訓營"}</button>
        </div>
      </div>
    `), false, { lockClose: true, hideFontBtn: true });
    document.getElementById("ea-fin-replay").addEventListener("click", () => { SFX.click(); replayFn(); });
    document.getElementById("ea-fin-back").addEventListener("click", () => {
      SFX.click();
      if (typeof maybeTriggerPendingEyeRest === "function" && maybeTriggerPendingEyeRest()) return;
      if (backTab === "active") openVocabDojoHub("active");
      else if (typeof openEnglishTrainingCampHub === "function") openEnglishTrainingCampHub();
      else openVocabDojoHub("arcade");
    });
  }

  // ===== 1. 🧱 句型火車重組（Sentence Train）資料池（G1-G6 108課綱核心句型） =====
  const EA_TRAIN_SENTENCES = [
    // G1-G2
    { g: 1, en: "I like red apples.", zh: "我喜歡紅蘋果。", roles: ["S", "V", "O", "O"] },
    { g: 1, en: "This is my dog.", zh: "這是我的狗狗。", roles: ["S", "V", "O", "O"] },
    { g: 1, en: "The cat is cute.", zh: "這隻貓很可愛。", roles: ["S", "S", "V", "O"] },
    { g: 1, en: "It is a blue pen.", zh: "這是一枝藍筆。", roles: ["S", "V", "O", "O", "O"] },
    { g: 2, en: "She can swim fast.", zh: "她很會游泳。", roles: ["S", "V", "V", "O"] },
    { g: 2, en: "I have two books.", zh: "我有兩本書。", roles: ["S", "V", "O", "O"] },
    { g: 2, en: "The sun is hot.", zh: "太陽很熱。", roles: ["S", "S", "V", "O"] },
    { g: 2, en: "We are good friends.", zh: "我們是好朋友。", roles: ["S", "V", "O", "O"] },
    // G3-G4
    { g: 3, en: "The cat is in the box.", zh: "貓咪在盒子裡面。", roles: ["S", "S", "V", "O", "O", "O"] },
    { g: 3, en: "She likes to eat pudding.", zh: "她喜歡吃布丁。", roles: ["S", "V", "V", "V", "O"] },
    { g: 3, en: "Are you a happy student?", zh: "你是快樂的學生嗎？", roles: ["V", "S", "O", "O", "O"] },
    { g: 3, en: "My mom is in the kitchen.", zh: "媽媽在廚房裡。", roles: ["S", "S", "V", "O", "O", "O"] },
    { g: 4, en: "I go to school by bus.", zh: "我搭公車去上學。", roles: ["S", "V", "O", "O", "O", "O"] },
    { g: 4, en: "He is reading a comic book.", zh: "他正在看一本漫畫書。", roles: ["S", "V", "V", "O", "O", "O"] },
    { g: 4, en: "Do you like sunny days?", zh: "你喜歡晴天嗎？", roles: ["V", "S", "V", "O", "O"] },
    { g: 4, en: "There are five birds in the tree.", zh: "樹上有五隻小鳥。", roles: ["S", "V", "O", "O", "O", "O", "O"] },
    { g: 4, en: "We play basketball after school.", zh: "我們放學後打籃球。", roles: ["S", "V", "O", "O", "O"] },
    // G5-G6
    { g: 5, en: "She usually walks to the library.", zh: "她通常走路去圖書館。", roles: ["S", "O", "V", "O", "O", "O"] },
    { g: 5, en: "How much is the strawberry cake?", zh: "這個草莓蛋糕多少錢？", roles: ["O", "O", "V", "S", "S", "S"] },
    { g: 5, en: "They visited the museum last Sunday.", zh: "他們上週日參觀了博物館。", roles: ["S", "V", "O", "O", "O", "O"] },
    { g: 5, en: "Does he have a headache today?", zh: "他今天頭痛嗎？", roles: ["V", "S", "V", "O", "O", "O"] },
    { g: 6, en: "We will go camping next weekend.", zh: "我們下週末要去露營。", roles: ["S", "V", "V", "V", "O", "O"] },
    { g: 6, en: "My sister is taller than me.", zh: "我姊姊比我高。", roles: ["S", "S", "V", "O", "O", "O"] },
    { g: 6, en: "I was watching TV at eight.", zh: "我八點時正在看電視。", roles: ["S", "V", "V", "O", "O", "O"] }
  ];

  // ===== 2. 🔍 文法小偵探（Grammar Detective）精選診斷句庫（0 歧義） =====
  const EA_GRAMMAR_BUGS = [
    // G1-G3 基礎 be 動詞 / a-an / 複數 / have-has
    { g: 1, tokens: ["I", "is", "happy."], wrongIdx: 1, fix: "am", decoy: "are", zh: "我很開心。", rule: "I 的好朋友一定是 am（I am）！" },
    { g: 1, tokens: ["It", "is", "a", "apple."], wrongIdx: 2, fix: "an", decoy: "am", zh: "這是一顆蘋果。", rule: "apple 母音開頭，前面要用 an 喔！" },
    { g: 2, tokens: ["You", "is", "my", "friend."], wrongIdx: 1, fix: "are", decoy: "am", zh: "你是我的朋友。", rule: "You 要配 are（You are）！" },
    { g: 2, tokens: ["I", "have", "two", "dog."], wrongIdx: 3, fix: "dogs.", decoy: "doges.", zh: "我有兩隻狗。", rule: "數量超過 1（two），名詞尾巴要加 s！" },
    { g: 2, tokens: ["She", "are", "a", "teacher."], wrongIdx: 1, fix: "is", decoy: "am", zh: "她是一位老師。", rule: "He / She / It 單數都要配 is！" },
    { g: 2, tokens: ["He", "have", "a", "red", "ball."], wrongIdx: 1, fix: "has", decoy: "haves", zh: "他有一顆紅球。", rule: "He / She / It 後面的「有」要變成 has！" },
    { g: 3, tokens: ["She", "like", "sweet", "pudding."], wrongIdx: 1, fix: "likes", decoy: "liking", zh: "她喜歡甜布丁。", rule: "第三人稱單數（She），現在式動詞要加 s！" },
    { g: 3, tokens: ["They", "is", "playing", "outside."], wrongIdx: 1, fix: "are", decoy: "am", zh: "他們正在外面玩。", rule: "They 是複數「他們」，be 動詞要用 are！" },
    { g: 3, tokens: ["This", "is", "a", "orange."], wrongIdx: 2, fix: "an", decoy: "two", zh: "這是一顆柳丁。", rule: "orange 母音 o 開頭，要用 an orange！" },
    { g: 3, tokens: ["He", "can", "swims", "well."], wrongIdx: 2, fix: "swim", decoy: "swimming", zh: "他很會游泳。", rule: "助動詞 can 後面一定要接「原形動詞」！" },
    // G4 介系詞 / Do-Does / 進行式
    { g: 4, tokens: ["I", "go", "to", "school", "in", "bus."], wrongIdx: 4, fix: "by", decoy: "at", zh: "我搭公車去上學。", rule: "搭乘交通工具要用 by（by bus / by bike）！" },
    { g: 4, tokens: ["Does", "she", "likes", "music?"], wrongIdx: 2, fix: "like", decoy: "liking", zh: "她喜歡音樂嗎？", rule: "前面已經有 Does 幫忙，後面動詞要恢復原形 like！" },
    { g: 4, tokens: ["There", "is", "three", "cats", "here."], wrongIdx: 1, fix: "are", decoy: "am", zh: "這裡有三隻貓。", rule: "後面是複數 three cats，所以要用 There are！" },
    { g: 4, tokens: ["Do", "he", "play", "baseball?"], wrongIdx: 0, fix: "Does", decoy: "Is", zh: "他打棒球嗎？", rule: "主詞是單數 he，問句助動詞要用 Does！" },
    { g: 4, tokens: ["We", "get", "up", "in", "seven."], wrongIdx: 3, fix: "at", decoy: "on", zh: "我們七點起床。", rule: "精確的幾點鐘前面要用介系詞 at（at seven）！" },
    { g: 4, tokens: ["My", "dog", "is", "run", "now."], wrongIdx: 3, fix: "running", decoy: "runs", zh: "我的狗現在正在跑。", rule: "看到 now（正在），be 動詞後面要接 V-ing！" },
    // G5-G6 過去式 / 比較級 / 未來式 / 時間介系詞
    { g: 5, tokens: ["I", "go", "to", "the", "zoo", "yesterday."], wrongIdx: 1, fix: "went", decoy: "goes", zh: "我昨天去了動物園。", rule: "看到 yesterday（昨天），go 要變過去式 went！" },
    { g: 5, tokens: ["My", "birthday", "is", "in", "Sunday."], wrongIdx: 3, fix: "on", decoy: "at", zh: "我的生日在星期天。", rule: "星期幾前面一定要用介系詞 on（on Sunday）！" },
    { g: 5, tokens: ["Did", "you", "ate", "breakfast?"], wrongIdx: 2, fix: "eat", decoy: "eating", zh: "你吃早餐了嗎？", rule: "過去式助動詞 Did 後面，動詞要變回原形 eat！" },
    { g: 5, tokens: ["How", "many", "water", "do", "you", "want?"], wrongIdx: 1, fix: "much", decoy: "old", zh: "你想要多少水？", rule: "water 是不可數名詞，問「多少」要用 How much！" },
    { g: 6, tokens: ["Tom", "is", "tall", "than", "me."], wrongIdx: 2, fix: "taller", decoy: "tallest", zh: "湯姆比我高。", rule: "看到 than（比…），形容詞要加 er 變比較級 taller！" },
    { g: 6, tokens: ["She", "will", "visits", "Japan", "soon."], wrongIdx: 2, fix: "visit", decoy: "visited", zh: "她很快就要去日本玩。", rule: "未來式助動詞 will 後面要接原形動詞 visit！" },
    { g: 6, tokens: ["They", "was", "happy", "last", "night."], wrongIdx: 1, fix: "were", decoy: "is", zh: "他們昨晚很開心。", rule: "They 複數的過去式 be 動詞要用 were！" },
    { g: 6, tokens: ["He", "enjoy", "reading", "English", "books."], wrongIdx: 1, fix: "enjoys", decoy: "enjoying", zh: "他喜歡讀英文書。", rule: "He 是第三人稱單數，動詞 enjoy 尾巴要加 s！" }
  ];

  // ===== 4. 🧺 單字分類輸送帶（Word Conveyor）3 套主題庫 =====
  const EA_SORT_SETS = {
    theme: {
      title: "🍎 生活主題分類",
      subtitle: "把掉下來的英文單字接進「動物／食物／地點」籃子！",
      bins: [
        { k: "animal", icon: "🐾", label: "動物", petKey: "pet_hood_dog", color: "bg-amber-50 border-amber-300 text-amber-900" },
        { k: "food",   icon: "🍰", label: "食物", petKey: "pet_mint_hamster", color: "bg-pink-50 border-pink-300 text-pink-900" },
        { k: "place",  icon: "🏫", label: "地點", petKey: "pet_cloud_duck", color: "bg-sky-50 border-sky-300 text-sky-900" }
      ],
      items: [
        { w: "tiger", zh: "老虎", cat: "animal" }, { w: "rabbit", zh: "兔子", cat: "animal" }, { w: "dolphin", zh: "海豚", cat: "animal" },
        { w: "monkey", zh: "猴子", cat: "animal" }, { w: "panda", zh: "熊貓", cat: "animal" }, { w: "elephant", zh: "大象", cat: "animal" },
        { w: "pudding", zh: "布丁", cat: "food" }, { w: "banana", zh: "香蕉", cat: "food" }, { w: "noodles", zh: "麵條", cat: "food" },
        { w: "sandwich", zh: "三明治", cat: "food" }, { w: "cookie", zh: "餅乾", cat: "food" }, { w: "pizza", zh: "披薩", cat: "food" },
        { w: "library", zh: "圖書館", cat: "place" }, { w: "hospital", zh: "醫院", cat: "place" }, { w: "school", zh: "學校", cat: "place" },
        { w: "park", zh: "公園", cat: "place" }, { w: "museum", zh: "博物館", cat: "place" }, { w: "bakery", zh: "麵包店", cat: "place" }
      ]
    },
    pos: {
      title: "⚡ 詞性大分類",
      subtitle: "分辨「名詞（東西）／動詞（動作）／形容詞（感覺樣子）」！",
      bins: [
        { k: "n",   icon: "📦", label: "名詞", petKey: "pet_chinchilla", color: "bg-indigo-50 border-indigo-300 text-indigo-900" },
        { k: "v",   icon: "⚡", label: "動詞", petKey: "pet_star_unicorn", color: "bg-rose-50 border-rose-300 text-rose-900" },
        { k: "adj", icon: "🎨", label: "形容詞", petKey: "pet_berry_cat", color: "bg-emerald-50 border-emerald-300 text-emerald-900" }
      ],
      items: [
        { w: "pencil", zh: "鉛筆", cat: "n" }, { w: "window", zh: "窗戶", cat: "n" }, { w: "rainbow", zh: "彩虹", cat: "n" },
        { w: "teacher", zh: "老師", cat: "n" }, { w: "camera", zh: "相機", cat: "n" }, { w: "flower", zh: "花朵", cat: "n" },
        { w: "jump", zh: "跳躍", cat: "v" }, { w: "swim", zh: "游泳", cat: "v" }, { w: "sing", zh: "唱歌", cat: "v" },
        { w: "write", zh: "書寫", cat: "v" }, { w: "dance", zh: "跳舞", cat: "v" }, { w: "cook", zh: "煮飯", cat: "v" },
        { w: "happy", zh: "開心的", cat: "adj" }, { w: "sunny", zh: "晴朗的", cat: "adj" }, { w: "tall", zh: "高的", cat: "adj" },
        { w: "sweet", zh: "甜的", cat: "adj" }, { w: "cold", zh: "冷的", cat: "adj" }, { w: "brave", zh: "勇敢的", cat: "adj" }
      ]
    },
    phonics: {
      title: "🔤 長短母音辨識",
      subtitle: "聽發音＋看結尾 e，分辨短母音 vs 長母音！",
      bins: [
        { k: "short", icon: "🎵", label: "短母音 (cat/pig)", petKey: "pet_mint_hamster", color: "bg-amber-50 border-amber-300 text-amber-900" },
        { k: "long",  icon: "🎶", label: "長母音 (cake/kite)", petKey: "pet_star_unicorn", color: "bg-purple-50 border-purple-300 text-purple-900" }
      ],
      items: [
        { w: "cat", zh: "貓（短 a）", cat: "short" }, { w: "hat", zh: "帽子（短 a）", cat: "short" }, { w: "pig", zh: "豬（短 i）", cat: "short" },
        { w: "box", zh: "盒子（短 o）", cat: "short" }, { w: "cup", zh: "杯子（短 u）", cat: "short" }, { w: "bed", zh: "床（短 e）", cat: "short" },
        { w: "dog", zh: "狗（短 o）", cat: "short" }, { w: "bus", zh: "公車（短 u）", cat: "short" },
        { w: "cake", zh: "蛋糕（長 a）", cat: "long" }, { w: "lake", zh: "湖泊（長 a）", cat: "long" }, { w: "kite", zh: "風箏（長 i）", cat: "long" },
        { w: "bike", zh: "腳踏車（長 i）", cat: "long" }, { w: "nose", zh: "鼻子（長 o）", cat: "long" }, { w: "home", zh: "家（長 o）", cat: "long" },
        { w: "cute", zh: "可愛（長 u）", cat: "long" }, { w: "tree", zh: "大樹（長 e）", cat: "long" }
      ]
    }
  };

  // ===== 6. 🎙️ 開口音波挑戰（Voice Wave）預設句庫 =====
  const EA_VOICE_ITEMS = [
    { g: 1, text: "apple", zh: "蘋果", emoji: "🍎" },
    { g: 1, text: "happy", zh: "開心", emoji: "😊" },
    { g: 1, text: "good morning", zh: "早安", emoji: "☀️" },
    { g: 2, text: "thank you", zh: "謝謝你", emoji: "🙏" },
    { g: 2, text: "I like pudding", zh: "我喜歡布丁", emoji: "🍮" },
    { g: 3, text: "sunny day", zh: "大晴天", emoji: "🌤️" },
    { g: 3, text: "See you tomorrow", zh: "明天見", emoji: "👋" },
    { g: 4, text: "library", zh: "圖書館", emoji: "📚" },
    { g: 4, text: "How are you today", zh: "你今天好嗎", emoji: "💬" },
    { g: 5, text: "supermarket", zh: "超級市場", emoji: "🛒" },
    { g: 5, text: "What time is it", zh: "現在幾點了", emoji: "⏰" },
    { g: 6, text: "Have a wonderful day", zh: "祝你有美好的一天", emoji: "🌈" }
  ];

  // ===== Helper: 取得目前年級單字清單（當沒有指定單字本時） =====
  function getGradeFallbackWords(limit) {
    const g = (typeof CLOUD_GRADE !== "undefined" && CLOUD_GRADE) ? CLOUD_GRADE : "G4";
    const map = {
      G1: typeof SPELL_BANK_G1 !== "undefined" ? SPELL_BANK_G1 : [],
      G2: typeof SPELL_BANK_G2 !== "undefined" ? SPELL_BANK_G2 : [],
      G3: typeof SPELL_BANK_G3 !== "undefined" ? SPELL_BANK_G3 : [],
      G4: typeof SPELL_BANK_G4 !== "undefined" ? SPELL_BANK_G4 : [],
      G5: typeof SPELL_BANK_G5 !== "undefined" ? SPELL_BANK_G5 : [],
      G6: typeof SPELL_BANK_G6 !== "undefined" ? SPELL_BANK_G6 : []
    };
    const src = (map[g] && map[g].length) ? map[g] : (map.G4 || []);
    return shuffle([...src]).slice(0, limit || 8).map(it => {
      const ph = (typeof getPhonicsInfo === "function") ? getPhonicsInfo(it.w) : { syl: it.w };
      return {
        word: String(it.w || "").toLowerCase(),
        zh: it.zh || it.w,
        emoji: it.icon || "📘",
        syllables: String(ph.syl || it.w).split(/[-·\s]+/).filter(Boolean)
      };
    });
  }

  // ===== 🎪 英文互動遊樂場分頁 HTML 生成器（嵌入單字道場） =====
  window.buildEnglishArcadeTabHtml = function () {
    const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
    const firstDone = !!(state.arcadeDaily && state.arcadeDaily.date === today && state.arcadeDaily.claimed);
    const gShort = (typeof getGradeMeta === "function") ? getGradeMeta(CLOUD_GRADE).short : "本年級";
    return `
      <div class="space-y-3">
        <div class="rounded-2xl overflow-hidden border-2 border-pink-200 shadow-sm bg-white">
          <img src="assets/arcade_banner.webp" alt="英文互動遊樂場" class="w-full h-36 sm:h-44 object-cover block" />
          <div class="flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-2 bg-gradient-to-r from-amber-50 via-white to-pink-50 border-t border-pink-100">
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-900 text-[11px] font-black whitespace-nowrap">${renderWatercolorTextHtml(`🏕️ ${gShort} 英文互動特訓營（6 款基本功）`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0")}</span>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black whitespace-nowrap border ${firstDone ? "bg-[#D9F3E6] text-[#1A593F] border-[#96D4B7]" : "bg-[#FFF0C8] text-[#7A4A0A] border-[#E8BE6E]"}">${renderWatercolorTextHtml(firstDone ? "✅ 今日首勝已領" : "🎁 今日首勝 +15⭐", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0")}</span>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button id="ea-go-train" class="sanrio-btn text-left p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 hover:from-emerald-100 border-2 border-emerald-200 space-y-1 shadow-2xs">
            <div class="flex items-center justify-between">
              <span class="text-sm font-black text-emerald-900">${renderWatercolorTextHtml("🧱 句型火車重組", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</span>
              <span class="px-2 py-0.5 rounded-full bg-[#D9F3E6] text-[#1A593F] border border-[#96D4B7] text-[10px] font-black">文法語序</span>
            </div>
            <p class="text-[11px] font-bold text-stone-600 leading-snug">點擊詞彙接上火車車廂，附「語法色塊小幫手」，接對鳴笛出發！</p>
          </button>

          <button id="ea-go-detective" class="sanrio-btn text-left p-3.5 rounded-2xl bg-gradient-to-br from-purple-50 to-fuchsia-50 hover:from-purple-100 border-2 border-purple-200 space-y-1 shadow-2xs">
            <div class="flex items-center justify-between">
              <span class="text-sm font-black text-purple-900">${renderWatercolorTextHtml("🔍 文法小偵探", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</span>
              <span class="px-2 py-0.5 rounded-full bg-[#EFE3FF] text-[#4D2482] border border-[#C6B0EE] text-[10px] font-black">抓錯診斷</span>
            </div>
            <p class="text-[11px] font-bold text-stone-600 leading-snug">抓出偷改英文句子的搗蛋小怪，貼上正確貼紙並學白話口訣！</p>
          </button>

          <button id="ea-go-dictation" class="sanrio-btn text-left p-3.5 rounded-2xl bg-gradient-to-br from-indigo-50 to-sky-50 hover:from-indigo-100 border-2 border-indigo-200 space-y-1 shadow-2xs">
            <div class="flex items-center justify-between">
              <span class="text-sm font-black text-indigo-900">${renderWatercolorTextHtml("🎧 3 階鷹架聽寫", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</span>
              <span class="px-2 py-0.5 rounded-full bg-[#E2E7FF] text-[#28357A] border border-[#A2AFF0] text-[10px] font-black">聽音盲拼</span>
            </div>
            <p class="text-[11px] font-bold text-stone-600 leading-snug">補母音 → 首尾提示 → 全空聽寫，內建大鍵盤好按不跳出！</p>
          </button>

          <button id="ea-go-conveyor" class="sanrio-btn text-left p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 hover:from-amber-100 border-2 border-amber-200 space-y-1 shadow-2xs">
            <div class="flex items-center justify-between">
              <span class="text-sm font-black text-amber-900">${renderWatercolorTextHtml("🧺 單字分類輸送帶", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</span>
              <span class="px-2 py-0.5 rounded-full bg-[#FEF0D0] text-[#7A4A0A] border border-[#EBC67A] text-[10px] font-black">主題/詞性/發音</span>
            </div>
            <p class="text-[11px] font-bold text-stone-600 leading-snug">小跟班陪你接住飄落泡泡！可選慢速模式，單手大拇指超好按。</p>
          </button>

          <button id="ea-go-spell" class="sanrio-btn text-left p-3.5 rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 hover:from-violet-100 border-2 border-violet-200 space-y-1 shadow-2xs">
            <div class="flex items-center justify-between">
              <span class="text-sm font-black text-violet-900 inline-flex items-center gap-1"><img src="./assets/images/icons/icon_mode_listening.webp" alt="" class="w-4 h-4 object-contain shrink-0" /><span>英文聽力＆拼字</span></span>
              <span class="px-2 py-0.5 rounded-full bg-[#EDE3FA] text-[#553185] border border-[#CBB6EC] text-[10px] font-black">通關 ${state.spellClears || 0} 次</span>
            </div>
            <p class="text-[11px] font-bold text-stone-600 leading-snug">自然發音閃卡暖身＋聽力選答＋聽音拼字積木，錯字自動收進特訓！</p>
          </button>

          <button id="ea-go-voice" class="sanrio-btn text-left p-3.5 rounded-2xl bg-gradient-to-r from-sky-50 via-pink-50 to-amber-50 hover:from-sky-100 border-2 border-pink-200 flex items-center gap-2.5 shadow-2xs">
            <img src="assets/arcade_sleepy_cloud.webp" alt="瞌睡小雲怪" class="w-11 h-11 object-contain shrink-0" />
            <div class="min-w-0 flex-1 space-y-0.5">
              <div class="flex items-center justify-between gap-1.5">
                <span class="text-sm font-black text-pink-900">${renderWatercolorTextHtml("🎙️ 開口音波挑戰", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</span>
                <span class="px-2 py-0.5 rounded-full bg-[#FCE2EC] text-[#7A1F42] border border-[#ECA5C0] text-[10px] font-black shrink-0">口說充能</span>
              </div>
              <p class="text-[11px] font-bold text-stone-600 leading-snug">大聲唸出英文把瞌睡小雲怪吹跑！（支援免麥克風跟讀）</p>
            </div>
          </button>
        </div>
      </div>
    `;
  };

  window.bindEnglishArcadeTabEvents = function () {
    const b1 = document.getElementById("ea-go-train");
    const b2 = document.getElementById("ea-go-detective");
    const b3 = document.getElementById("ea-go-dictation");
    const b4 = document.getElementById("ea-go-conveyor");
    const b5 = document.getElementById("ea-go-spell");
    const b6 = document.getElementById("ea-go-voice");
    if (b1) b1.addEventListener("click", () => { SFX.click(); startSentenceTrain(null); });
    if (b2) b2.addEventListener("click", () => { SFX.click(); startGrammarDetective(); });
    if (b3) b3.addEventListener("click", () => { SFX.click(); startPhonicsDictation(null, 1); });
    if (b4) b4.addEventListener("click", () => { SFX.click(); startWordConveyor("theme", "slow"); });
    if (b5) b5.addEventListener("click", () => { SFX.click(); if (typeof openSpellingLauncher === "function") openSpellingLauncher(); });
    if (b6) b6.addEventListener("click", () => { SFX.click(); startVoiceWaveChallenge(null); });
  };

  window.openEnglishTrainingCampHub = function () {
    if (typeof stopEnglishArcadeTimers === "function") stopEnglishArcadeTimers();
    showModal("🏕️ 英文互動特訓營", buildEnglishArcadeTabHtml(), false, {
      closeLabel: "← 挑戰",
      focusBackdrop: true,
      hideFontBtn: true,
      onClose: () => { if (typeof openSpecialHubModal === "function") openSpecialHubModal("party"); }
    });
    bindEnglishArcadeTabEvents();
  };

  // ===== MODE #1: 🧱 句型火車重組 =====
  window.startSentenceTrain = function (deckId) {
    stopEnglishArcadeTimers();
    let items = [];
    if (deckId) {
      const dk = (ensureVocabDecks() || []).find(d => d.id === deckId);
      if (dk && dk.words) {
        items = dk.words
          .filter(w => w.exampleEn && w.exampleEn.trim().split(/\s+/).length >= 3)
          .map(w => ({ en: w.exampleEn.trim(), zh: w.exampleZh || w.zh, word: w.word, roles: [] }));
      }
    }
    if (items.length < 3) {
      const gn = getCurGradeNum();
      const near = EA_TRAIN_SENTENCES.filter(s => Math.abs(s.g - gn) <= 1);
      const pool = near.length >= 5 ? near : EA_TRAIN_SENTENCES;
      items = shuffle([...pool]).slice(0, 6);
    } else {
      items = shuffle(items).slice(0, 6);
    }

    let idx = 0, correctCnt = 0, combo = 0, showRoles = true;
    const masteredWords = [];

    const renderQ = () => {
      if (idx >= items.length) {
        eaAwardAndFinish("句型火車重組", "🧱🚂", correctCnt, items.length, 24, 32, "train", () => startSentenceTrain(deckId), deckId ? "active" : "arcade", deckId ? { deckId, badgeKey: "sentence", masteredWords } : null);
        return;
      }
      const cur = items[idx];
      const tokens = cur.en.split(/\s+/).filter(Boolean);
      const pool = shuffle(tokens.map((t, i) => ({ id: i, text: t, role: (cur.roles && cur.roles[i]) || "", used: false })));
      let placed = [];
      let hadWrong = false;
      let solved = false;
      const gNum = getCurGradeNum();
      if (gNum <= 2) eaSpeak(cur.en, 0.85);

      const roleStyle = (r) => {
        if (!showRoles || !r) return "bg-amber-50 border-amber-300 text-amber-950";
        if (r === "S") return "bg-sky-50 border-sky-300 text-sky-900";
        if (r === "V") return "bg-rose-50 border-rose-300 text-rose-900";
        return "bg-emerald-50 border-emerald-300 text-emerald-900";
      };

      const draw = (msgHtml) => {
        const heroDriver = (typeof renderHeroLayersHtml === "function") ? renderHeroLayersHtml(state.hero || "purin") : "🐶";
        const carsHtml = tokens.map((_, ci) => {
          const p = placed[ci];
          if (p) {
            return `<button data-tr-rm="${ci}" ${solved ? "disabled" : ""} class="tr-rm px-3 py-2 min-h-[44px] rounded-xl border-2 font-black text-sm sm:text-base shadow-xs ${roleStyle(p.role)}">${escapeHtmlSafe(p.text)}</button>`;
          }
          return `<span class="inline-flex items-center justify-center min-w-[48px] min-h-[44px] px-2.5 rounded-xl border-2 border-dashed border-emerald-300 bg-white/70 text-emerald-300 text-xs font-black">${ci + 1}</span>`;
        }).join(`<span class="text-emerald-400 font-black">─</span>`);

        const tilesHtml = pool.map((t, ti) => `
          <button data-tr-pick="${ti}" ${t.used || solved ? "disabled" : ""} class="tr-pick sanrio-btn min-h-[44px] px-3.5 py-2 rounded-xl border-2 font-black text-sm sm:text-base shadow-xs ${t.used ? "bg-stone-100 border-stone-200 text-stone-300 opacity-35" : roleStyle(t.role)}">${escapeHtmlSafe(t.text)}</button>
        `).join("");

        showModal(`🧱 句型火車重組（${idx + 1}/${items.length}）`, `
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2 text-xs font-black">
              <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">🚂 連對：${combo}</span>
              <div class="flex items-center gap-1.5">
                <button id="tr-role-tog" type="button" class="px-2.5 py-1 rounded-full border ${showRoles ? "bg-indigo-100 border-indigo-300 text-indigo-800" : "bg-stone-100 border-stone-200 text-stone-500"}">🎨 語法色塊${showRoles ? "開" : "關"}</button>
                <button id="tr-say" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-sky-100 text-sky-800">🔊 聽句子</button>
                <button id="tr-slow" type="button" class="sanrio-btn px-2 py-1 rounded-full bg-amber-100 text-amber-800">🐢</button>
              </div>
            </div>

            <div class="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-sky-50 border-2 border-emerald-200 space-y-2.5">
              <div class="text-sm sm:text-base font-black text-stone-800 text-center">中文意思：${escapeHtmlSafe(cur.zh)}</div>
              ${showRoles && cur.roles && cur.roles.length ? `<div class="flex justify-center gap-2 text-[10px] font-black"><span class="text-sky-700">● 藍=誰(主詞)</span><span class="text-rose-700">● 紅=動作(動詞)</span><span class="text-emerald-700">● 綠=補充/地點</span></div>` : ""}
              <div id="tr-track" class="p-2.5 rounded-2xl bg-emerald-100/60 border border-emerald-200 flex flex-wrap items-center gap-1.5 transition-transform duration-500 ${solved ? "translate-x-4" : ""}">
                <div class="w-11 h-11 rounded-xl bg-amber-200 border-2 border-amber-400 p-1 relative shrink-0 flex items-center justify-center shadow-xs">${heroDriver}</div>
                ${carsHtml}
              </div>
            </div>

            ${msgHtml ? `<div class="p-2.5 rounded-xl text-xs sm:text-sm font-black text-center ${solved ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-rose-50 text-rose-700 border border-rose-200"}">${msgHtml}</div>` : ""}

            <div class="flex flex-wrap justify-center gap-2 py-1">${tilesHtml}</div>

            <div class="grid grid-cols-3 gap-2">
              <button id="tr-reset" ${solved ? "disabled" : ""} class="sanrio-btn py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-black">↩️ 重排</button>
              <button id="tr-hint" ${solved ? "disabled" : ""} class="sanrio-btn py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black">💡 提示下1節</button>
              <button id="tr-check" ${solved ? "disabled" : ""} class="sanrio-btn py-2.5 rounded-xl bg-[#DCF2E5] hover:bg-[#C9EAD7] border-2 border-[#8CC7A7] text-[#1E563B] text-xs font-black">🚂 發車檢查</button>
            </div>
          </div>
        `, false, { backTo: deckId ? "vocab" : "arcade", gameMode: true });

        document.getElementById("tr-role-tog").addEventListener("click", () => { SFX.click(); showRoles = !showRoles; draw(""); });
        document.getElementById("tr-say").addEventListener("click", () => eaSpeak(cur.en, 0.92));
        document.getElementById("tr-slow").addEventListener("click", () => eaSpeak(cur.en, typeof getEnSlowRate === "function" ? getEnSlowRate() : 0.52));
        document.getElementById("tr-reset").addEventListener("click", () => {
          SFX.click();
          placed.forEach(p => { p.used = false; });
          placed = [];
          draw("");
        });
        document.getElementById("tr-hint").addEventListener("click", () => {
          SFX.click();
          const badIdx = placed.findIndex((p, i) => p.text.toLowerCase() !== tokens[i].toLowerCase());
          if (badIdx !== -1) {
            const removedList = placed.splice(badIdx);
            removedList.forEach(p => { p.used = false; });
          }
          const nextPos = placed.length;
          if (nextPos >= tokens.length) return;
          const targetWord = tokens[nextPos];
          const cand = pool.find(t => !t.used && t.text.toLowerCase() === targetWord.toLowerCase());
          if (cand) {
            cand.used = true;
            placed.push(cand);
            draw(`💡 已幫你把第 ${nextPos + 1} 節車廂接上「${cand.text}」！`);
          }
        });
        document.querySelectorAll(".tr-pick").forEach(btn => {
          btn.addEventListener("click", () => {
            if (solved) return;
            SFX.click();
            const t = pool[Number(btn.dataset.trPick)];
            if (t && !t.used) { t.used = true; placed.push(t); draw(""); }
          });
        });
        document.querySelectorAll(".tr-rm").forEach(btn => {
          btn.addEventListener("click", () => {
            if (solved) return;
            SFX.click();
            const ci = Number(btn.dataset.trRm);
            const removed = placed.splice(ci, 1)[0];
            if (removed) removed.used = false;
            draw("");
          });
        });
        document.getElementById("tr-check").addEventListener("click", () => {
          if (solved) return;
          if (placed.length < tokens.length) {
            SFX.hit();
            draw("🚧 還有車廂沒接完喔！把剩下的詞塊都點上去吧。");
            return;
          }
          const ansStr = placed.map(p => p.text).join(" ");
          if (ansStr.toLowerCase() === cur.en.toLowerCase()) {
            solved = true;
            if (!hadWrong) { correctCnt++; if (cur.word) masteredWords.push(cur.word); }
            combo++;
            SFX.win();
            eaSpeak(cur.en, 0.92);
            draw(`🎉 嘟嘟～火車出發！「${escapeHtmlSafe(cur.en)}」完全正確！`);
            _eaConveyorTimer = setTimeout(() => { idx++; renderQ(); }, 1500);
          } else {
            hadWrong = true;
            combo = 0;
            SFX.hit();
            // Highlight first mismatched car
            const badIdx = placed.findIndex((p, i) => p.text.toLowerCase() !== tokens[i].toLowerCase());
            draw(`🤔 第 ${badIdx + 1} 節車廂順序怪怪的喔！點那節車廂可以退回重排，或點「💡 提示下1節」。`);
          }
        });
      };
      draw("");
    };
    renderQ();
  };

  // ===== MODE #2: 🔍 文法小偵探 =====
  window.startGrammarDetective = function () {
    stopEnglishArcadeTimers();
    const gn = getCurGradeNum();
    const near = EA_GRAMMAR_BUGS.filter(q => Math.abs(q.g - gn) <= 1);
    const list = shuffle([...(near.length >= 6 ? near : EA_GRAMMAR_BUGS)]).slice(0, 6);
    let idx = 0, correctCnt = 0;

    const renderQ = () => {
      if (idx >= list.length) {
        eaAwardAndFinish("文法小偵探", "🔍", correctCnt, list.length, 26, 35, "detective", () => startGrammarDetective(), "arcade");
        return;
      }
      const q = list[idx];
      let phase = 1; // 1: find bug, 2: patch bug, 3: done
      let dimmed = new Set();
      let hadWrong = false;
      const fixOpts = shuffle([{ txt: q.fix, ok: true }, { txt: q.decoy, ok: false }]);

      const draw = (fbMsg, fbOk) => {
        const wordsHtml = q.tokens.map((tok, ti) => {
          const isBug = ti === q.wrongIdx;
          const isDim = dimmed.has(ti);
          if (phase === 3 && isBug) {
            return `<span class="inline-block px-3 py-2 rounded-xl bg-[#D8F3E5] border-2 border-[#7CC7A2] text-[#17543A] font-black text-base sm:text-lg shadow-2xs">${escapeHtmlSafe(q.fix)}</span>`;
          }
          if (phase === 2 && isBug) {
            return `<span class="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FDE2E7] border-2 border-[#E88CA0] text-[#8E1D38] font-black text-base sm:text-lg animate-bounce shadow-2xs"><img src="assets/arcade_grammar_bug.webp" alt="" class="w-5 h-5 object-contain shrink-0" /><span>${escapeHtmlSafe(tok)}</span></span>`;
          }
          return `<button data-gd-i="${ti}" ${phase !== 1 ? "disabled" : ""} class="gd-tok sanrio-btn px-3 py-2 min-h-[44px] rounded-xl border-2 font-black text-base sm:text-lg ${isDim ? "bg-stone-100 border-stone-200 text-stone-400 opacity-50" : "bg-white hover:bg-purple-50 border-purple-200 text-stone-800 shadow-xs"}">${escapeHtmlSafe(tok)}</button>`;
        }).join("");

        showModal(`🔍 文法小偵探（${idx + 1}/${list.length}）`, `
          <div class="space-y-3">
            <div class="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-purple-50 to-fuchsia-50 border-2 border-purple-200">
              <img src="assets/arcade_grammar_bug.webp" alt="文法搗蛋小怪" class="w-14 h-14 object-contain shrink-0 ${phase === 2 ? "animate-bounce" : ""}" />
              <div class="min-w-0 flex-1 space-y-0.5">
                <div class="text-xs font-black text-purple-800">${renderWatercolorTextHtml(phase === 1 ? "🔍 第 1 步：點出句子裡「生病的字」！" : (phase === 2 ? "🩹 第 2 步：抓到小怪了！選正確貼紙修好它：" : "🎉 抓捕成功！句子的文法恢復健康了！"), "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</div>
                <div class="text-xs font-bold text-stone-600">中文原意：${escapeHtmlSafe(q.zh)}</div>
              </div>
            </div>

            <div class="p-4 rounded-2xl bg-amber-50/70 border-2 border-amber-200 flex flex-wrap justify-center gap-2 leading-relaxed">
              ${wordsHtml}
            </div>

            ${phase === 2 ? `
              <div class="grid grid-cols-2 gap-2.5">
                ${fixOpts.map((o, oi) => `<button data-gd-fix="${o.ok ? 1 : 0}" class="gd-fix sanrio-btn py-3.5 rounded-2xl bg-gradient-to-r from-[#EFE3FF] to-[#E2E8FF] hover:from-[#E4D2FF] hover:to-[#D4DCFF] border-2 border-[#B9A4EE] text-[#42247A] font-black text-base shadow-2xs">${renderWatercolorTextHtml(`🩹 改成「${escapeHtmlSafe(o.txt)}」`, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</button>`).join("")}
              </div>
            ` : ""}

            ${fbMsg ? `<div class="p-3 rounded-xl text-xs sm:text-sm font-black border-2 ${fbOk ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-rose-50 border-rose-200 text-rose-700"}">${fbMsg}</div>` : ""}

            ${phase === 1 ? `
              <div class="flex justify-center gap-2">
                <button id="gd-hint" class="sanrio-btn px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-black">🔦 偵探手電筒（縮小範圍）</button>
              </div>
            ` : ""}
            ${phase === 3 ? `
              <div class="grid grid-cols-2 gap-2">
                <button id="gd-say-norm" class="sanrio-btn py-2 rounded-xl bg-sky-100 border border-sky-300 text-sky-900 font-black text-xs">🔊 常速重聽正確句</button>
                <button id="gd-say-slow" class="sanrio-btn py-2 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 font-black text-xs">🐢 慢速重聽正確句</button>
              </div>
              <button id="gd-next" class="sanrio-btn w-full py-3 rounded-2xl bg-[#DCF2E5] hover:bg-[#C9EAD7] border-2 border-[#8CC7A7] text-[#1E563B] font-black text-sm">下一案件 ➜</button>
            ` : ""}
          </div>
        `, false, { backTo: "arcade", gameMode: true });

        const hBtn = document.getElementById("gd-hint");
        if (hBtn) hBtn.addEventListener("click", () => {
          SFX.click();
          const innocent = q.tokens.map((_, i) => i).filter(i => i !== q.wrongIdx && !dimmed.has(i));
          shuffle(innocent).slice(0, Math.max(1, Math.ceil(innocent.length / 2))).forEach(i => dimmed.add(i));
          draw("🔦 偵探手電筒已把沒問題的字變暗了，從亮著的字裡找找看！", false);
        });
        document.querySelectorAll(".gd-tok").forEach(btn => {
          btn.addEventListener("click", () => {
            const ti = Number(btn.dataset.gdI);
            if (ti === q.wrongIdx) {
              SFX.attack();
              phase = 2;
              draw(`<span class="inline-flex items-center gap-1 flex-wrap"><img src="assets/arcade_grammar_bug.webp" alt="" class="w-4 h-4 inline-block object-contain shrink-0" /><span>抓到了！「${escapeHtmlSafe(q.tokens[ti])}」就是搗蛋鬼偷改的字，快貼上正確貼紙！</span></span>`, true);
            } else {
              SFX.hit();
              hadWrong = true;
              dimmed.add(ti);
              draw(`🧐 「${q.tokens[ti]}」沒生病喔！再仔細看看其他字。`, false);
            }
          });
        });
        document.querySelectorAll(".gd-fix").forEach(btn => {
          btn.addEventListener("click", () => {
            if (btn.dataset.gdFix === "1") {
              phase = 3;
              if (!hadWrong) correctCnt++;
              SFX.win();
              const fixedSent = q.tokens.map((t, i) => i === q.wrongIdx ? q.fix : t).join(" ");
              eaSpeak(fixedSent, 0.9);
              draw(`✅ 正確句子：<b>${escapeHtmlSafe(fixedSent)}</b><br/>💡 偵探口訣：${escapeHtmlSafe(q.rule)}`, true);
            } else {
              SFX.hit();
              hadWrong = true;
              draw("🤔 這張貼紙不太對喔，想想看另一個貼紙！", false);
            }
          });
        });
        const gdNorm = document.getElementById("gd-say-norm");
        const gdSlow = document.getElementById("gd-say-slow");
        const fixedSentForReplay = q.tokens.map((t, i) => i === q.wrongIdx ? q.fix : t).join(" ");
        if (gdNorm) gdNorm.addEventListener("click", () => eaSpeak(fixedSentForReplay, 0.85));
        if (gdSlow) gdSlow.addEventListener("click", () => eaSpeak(fixedSentForReplay, 0.52));
        const nxt = document.getElementById("gd-next");
        if (nxt) nxt.addEventListener("click", () => { SFX.click(); idx++; renderQ(); });
      };
      draw("", true);
    };
    renderQ();
  };

  // ===== MODE #3: 🎧 3 階鷹架聽寫（Phonics Dictation — v6.2.2 支援片語分群＋原地取代） =====
  window.startPhonicsDictation = function (deckId, initialTier) {
    stopEnglishArcadeTimers();
    let tier = initialTier || 1; // 1=補母音, 2=首尾提示, 3=全空盲拼
    let words = [];
    if (deckId) {
      const dk = (ensureVocabDecks() || []).find(d => d.id === deckId);
      if (dk && dk.words && dk.words.length) words = shuffle([...dk.words]).slice(0, 8);
    }
    if (!words.length) words = getGradeFallbackWords(8);
    words = words.filter(w => /^[a-z]+$/i.test((w.word || "").replace(/\s+/g, "")));
    if (!words.length) words = getGradeFallbackWords(6);

    let idx = 0, correctCnt = 0;
    const masteredWords = [];

    const renderWord = () => {
      if (idx >= words.length) {
        const mult = tier === 3 ? 1.6 : (tier === 2 ? 1.3 : 1.0);
        eaAwardAndFinish(`3階聽寫・${tier} 級`, "🎧⌨️", correctCnt, words.length, Math.round(24 * mult), Math.round(30 * mult), "dictation", () => startPhonicsDictation(deckId, tier), deckId ? "active" : "arcade", deckId ? { deckId, badgeKey: "spell", masteredWords } : null);
        return;
      }
      const w = words[idx];
      const phraseWords = String(w.word || "").trim().split(/\s+/).filter(Boolean);
      const isPhrase = phraseWords.length >= 2;
      const chars = [];
      const wordGroups = [];
      let cPos = 0;
      phraseWords.forEach((pw, wi) => {
        const letters = pw.replace(/[^a-zA-Z]/g, "").toLowerCase().split("");
        const idxs = [];
        letters.forEach((ch, li) => {
          chars.push({ ch, wi, li, wLen: letters.length });
          idxs.push(cPos++);
        });
        if (idxs.length > 0) wordGroups.push({ wi, indices: idxs });
      });
      const clean = chars.map(x => x.ch).join("");
      const vowels = new Set(["a", "e", "i", "o", "u"]);

      // Determine blanks per word (Lv.2 gives first & last letter of EACH word in a phrase!)
      const blankMask = chars.map((meta) => {
        if (tier === 1) return vowels.has(meta.ch);
        if (tier === 2) {
          if (meta.wLen <= 1) return false;
          if (meta.wLen === 2) return meta.li === 1;
          return meta.li > 0 && meta.li < meta.wLen - 1;
        }
        return true;
      });
      if (!blankMask.some(Boolean)) blankMask[Math.min(1, chars.length - 1)] = true;

      let inputs = chars.map((meta, i) => blankMask[i] ? "" : meta.ch);
      let lockedGood = chars.map((_, i) => !blankMask[i]);
      let wrongSlots = new Set();
      let cursorIdx = inputs.findIndex((v, i) => blankMask[i] && !v);
      let hadWrong = false;
      let solved = false;
      let showSyl = false;

      const findNextEditable = (fromIdx = 0) => {
        for (let i = fromIdx; i < inputs.length; i++) if (blankMask[i] && !lockedGood[i] && !inputs[i]) return i;
        for (let i = 0; i < fromIdx; i++) if (blankMask[i] && !lockedGood[i] && !inputs[i]) return i;
        return -1;
      };

      // Curated keyboard for Lv.1-2, compact QWERTY for Lv.3
      const needed = [...new Set(chars.filter((_, i) => blankMask[i]).map(x => x.ch))];
      const decoys = shuffle(["a","e","i","o","u","r","s","t","n","l","c","p","m","d","b"].filter(c => !needed.includes(c)));
      const miniKeys = shuffle([...needed, ...decoys.slice(0, Math.max(4, 10 - needed.length))]);
      const qwertyRows = [
        ["q","w","e","r","t","y","u","i","o","p"],
        ["a","s","d","f","g","h","j","k","l"],
        ["z","x","c","v","b","n","m"]
      ];

      eaSpeak(w.word, 0.88);

      const draw = (msg) => {
        if (cursorIdx < 0 || cursorIdx >= inputs.length || !blankMask[cursorIdx] || lockedGood[cursorIdx] || inputs[cursorIdx]) {
          const nxt = findNextEditable(Math.max(0, cursorIdx));
          if (nxt !== -1) cursorIdx = nxt;
        }
        const activeGroupIdx = wordGroups.findIndex(g => g.indices.includes(cursorIdx));

        const renderSlotBtn = (i) => {
          const isBlank = blankMask[i];
          const isLocked = lockedGood[i];
          const val = inputs[i];
          const isCur = i === cursorIdx && !solved && isBlank && !isLocked;
          const isErr = wrongSlots.has(i);
          const slotW = isPhrase ? "min-w-[30px] px-1" : "min-w-[34px] px-1.5";
          const cls = !isBlank
            ? "bg-indigo-100 border-indigo-200 text-indigo-800"
            : (isLocked
              ? "bg-[#D6F3E6] border-[#79C7A6] text-[#16543E]"
              : (isErr ? "bg-rose-100 border-rose-400 text-rose-700 ring-2 ring-rose-300 animate-pulse"
                : (val ? "bg-[#E2E7FF] border-[#96A2EA] text-[#28357A] relative"
                  : (isCur ? "bg-amber-50 border-amber-500 text-amber-500 ring-2 ring-amber-300" : "bg-white border-dashed border-indigo-300 text-stone-300"))));
          return `<button type="button" data-dc-slot="${i}" ${!isBlank || isLocked || solved ? "disabled" : ""} class="dc-slot ${slotW} h-10 rounded-xl border-2 font-black text-base uppercase transition-all ${cls}">${val ? `${escapeHtmlSafe(val)}${isBlank && !isLocked && !solved ? '<span class="absolute -top-1.5 -right-1 w-3.5 h-3.5 rounded-full bg-rose-100 border border-rose-300 text-rose-700 text-[9px] leading-[12px] font-black">×</span>' : ''}` : "_"}</button>`;
        };

        const slotsAreaHtml = (isPhrase && wordGroups.length >= 2)
          ? `<div class="space-y-1.5 pt-1">
              <div class="text-[11px] font-black text-purple-700">
                ✨ 片語共 ${wordGroups.length} 個單字${activeGroupIdx >= 0 ? `｜目前填第 ${activeGroupIdx + 1} 字（${wordGroups[activeGroupIdx].indices.length} 字母）` : ""}
              </div>
              <div class="flex flex-wrap justify-center gap-1.5">
                ${wordGroups.map((g, gi) => {
                  const isActG = !solved && gi === activeGroupIdx;
                  const gDone = g.indices.every(si => !blankMask[si] || lockedGood[si]);
                  return `<div class="p-1.5 rounded-2xl border-2 flex flex-wrap items-center justify-center gap-1 ${gDone ? "bg-emerald-50/80 border-emerald-300" : (isActG ? "bg-white border-purple-400 shadow-xs" : "bg-white/75 border-indigo-100")}">
                    <span class="text-[10px] font-black px-1.5 py-0.5 rounded-full ${isActG ? "bg-[#EAE0FA] text-[#4C2A78]" : "bg-indigo-100 text-indigo-700"}">${gi + 1}</span>
                    ${g.indices.map(renderSlotBtn).join("")}
                  </div>`;
                }).join("")}
              </div>
            </div>`
          : `<div class="flex flex-wrap justify-center gap-1.5 pt-1">${chars.map((_, i) => renderSlotBtn(i)).join("")}</div>`;

        const keysHtml = tier <= 2
          ? `<div class="flex flex-wrap justify-center gap-1.5">
               ${miniKeys.map(k => `<button type="button" data-dc-key="${k}" ${solved ? "disabled" : ""} class="dc-key sanrio-btn min-w-[44px] h-11 rounded-xl bg-white hover:bg-indigo-50 border-2 border-indigo-200 text-indigo-900 font-black text-base uppercase shadow-xs">${k}</button>`).join("")}
               <button type="button" id="dc-bs" ${solved ? "disabled" : ""} class="sanrio-btn min-w-[52px] h-11 px-2.5 rounded-xl bg-rose-100 hover:bg-rose-200 border-2 border-rose-300 text-rose-800 font-black text-xs">⌫ 退格</button>
               <button type="button" id="dc-clr" ${solved ? "disabled" : ""} class="sanrio-btn min-w-[52px] h-11 px-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 border-2 border-stone-300 text-stone-700 font-black text-xs">🔄 重填</button>
             </div>`
          : `<div class="space-y-1.5">
               ${qwertyRows.map((row, ri) => `
                 <div class="flex justify-center gap-1">
                   ${row.map(k => `<button type="button" data-dc-key="${k}" ${solved ? "disabled" : ""} class="dc-key sanrio-btn flex-1 max-w-[34px] h-11 rounded-lg bg-white hover:bg-indigo-50 border border-indigo-200 text-indigo-900 font-black text-sm uppercase shadow-xs">${k}</button>`).join("")}
                   ${ri === 2 ? `<button type="button" id="dc-bs" ${solved ? "disabled" : ""} class="sanrio-btn px-2.5 h-11 rounded-lg bg-rose-100 border border-rose-300 text-rose-800 font-black text-xs">⌫</button>` : ""}
                 </div>
               `).join("")}
               <div class="flex justify-center"><button type="button" id="dc-clr" ${solved ? "disabled" : ""} class="sanrio-btn px-3 py-1 rounded-lg bg-stone-100 border border-stone-300 text-stone-700 font-black text-[11px]">🔄 清空重填</button></div>
             </div>`;

        showModal(`🎧 3 階鷹架聽寫（${idx + 1}/${words.length}）`, `
          <div class="space-y-2.5">
            <div class="grid grid-cols-3 gap-1.5">
              <button data-dc-t="1" class="dc-tier py-1.5 rounded-xl text-[11px] font-black border-2 ${tier === 1 ? "bg-[#D6F3E6] text-[#16543E] border-[#79C7A6]" : "bg-white text-stone-600 border-stone-200"}">1 級 補母音</button>
              <button data-dc-t="2" class="dc-tier py-1.5 rounded-xl text-[11px] font-black border-2 ${tier === 2 ? "bg-[#E2E7FF] text-[#28357A] border-[#96A2EA]" : "bg-white text-stone-600 border-stone-200"}">2 級 首尾提示</button>
              <button data-dc-t="3" class="dc-tier py-1.5 rounded-xl text-[11px] font-black border-2 ${tier === 3 ? "bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2]" : "bg-white text-stone-600 border-stone-200"}">3 級 全空盲拼</button>
            </div>

            <div class="p-3 rounded-2xl bg-gradient-to-br from-indigo-50 to-sky-50 border-2 border-indigo-200 text-center space-y-2">
              <div class="flex items-center justify-center gap-2">
                <span class="text-2xl">${escapeHtmlSafe(w.emoji || "📘")}</span>
                <span class="text-base font-black text-stone-800">${escapeHtmlSafe(w.zh)}</span>
              </div>
              <div class="flex justify-center gap-2">
                <button id="dc-say" class="sanrio-btn px-3.5 py-1.5 rounded-full bg-[#E2E7FF] text-[#28357A] text-xs font-black border border-[#96A2EA]">🔊 聽發音</button>
                <button id="dc-slow" class="sanrio-btn px-3.5 py-1.5 rounded-full bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black">🐢 慢速音節</button>
              </div>
              ${showSyl ? `<div class="text-xs font-black text-purple-700 bg-purple-100 inline-block px-3 py-0.5 rounded-full">🔤 音節提示：${escapeHtmlSafe((w.syllables || [clean]).join(" · "))}</div>` : ""}
              ${slotsAreaHtml}
            </div>

            ${msg ? `<div class="p-2 rounded-xl text-xs font-black text-center ${solved ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-rose-50 text-rose-700 border border-rose-200"}">${msg}</div>` : ""}

            ${keysHtml}

            <button id="dc-check" ${solved ? "disabled" : ""} class="sanrio-btn w-full py-2.5 rounded-xl bg-[#DCF2E5] hover:bg-[#C9EAD7] border-2 border-[#8CC7A7] text-[#1E563B] font-black text-sm">✅ 送出檢查</button>
          </div>
        `, false, { backTo: deckId ? "vocab" : "arcade", gameMode: true });

        document.querySelectorAll(".dc-tier").forEach(b => {
          b.addEventListener("click", () => { SFX.click(); startPhonicsDictation(deckId, Number(b.dataset.dcT)); });
        });
        document.getElementById("dc-say").addEventListener("click", () => eaSpeak(w.word, 0.9));
        document.getElementById("dc-slow").addEventListener("click", () => { showSyl = true; eaSpeak(w.word, typeof getEnSlowRate === "function" ? getEnSlowRate() : 0.52); draw(""); });
        document.querySelectorAll(".dc-slot").forEach(b => {
          b.addEventListener("click", () => {
            const si = Number(b.dataset.dcSlot);
            if (!blankMask[si] || lockedGood[si] || solved) return;
            SFX.click();
            if (inputs[si]) inputs[si] = "";
            cursorIdx = si;
            wrongSlots.delete(si);
            draw("");
          });
        });
        document.querySelectorAll(".dc-key").forEach(b => {
          b.addEventListener("click", () => {
            if (solved) return;
            const pos = (cursorIdx >= 0 && cursorIdx < inputs.length && blankMask[cursorIdx] && !lockedGood[cursorIdx] && !inputs[cursorIdx])
              ? cursorIdx : findNextEditable(0);
            if (pos === -1) return;
            SFX.click();
            inputs[pos] = b.dataset.dcKey;
            wrongSlots.delete(pos);
            const nxt = findNextEditable(pos + 1);
            if (nxt !== -1) cursorIdx = nxt;
            draw("");
          });
        });
        const bs = document.getElementById("dc-bs");
        if (bs) bs.addEventListener("click", () => {
          for (let i = inputs.length - 1; i >= 0; i--) {
            if (blankMask[i] && !lockedGood[i] && inputs[i]) {
              SFX.click();
              inputs[i] = "";
              cursorIdx = i;
              wrongSlots.delete(i);
              draw("");
              return;
            }
          }
        });
        const clr = document.getElementById("dc-clr");
        if (clr) clr.addEventListener("click", () => {
          SFX.click();
          for (let i = 0; i < inputs.length; i++) {
            if (blankMask[i] && !lockedGood[i]) { inputs[i] = ""; wrongSlots.delete(i); }
          }
          cursorIdx = findNextEditable(0);
          draw("");
        });
        document.getElementById("dc-check").addEventListener("click", () => {
          if (solved) return;
          if (inputs.some((v, i) => blankMask[i] && !v)) {
            SFX.hit();
            draw("✏️ 還有空格還沒填完喔！");
            return;
          }
          wrongSlots.clear();
          let firstWrong = -1;
          chars.forEach((meta, i) => {
            if (inputs[i] === meta.ch) {
              lockedGood[i] = true;
            } else {
              wrongSlots.add(i);
              inputs[i] = "";
              if (firstWrong === -1) firstWrong = i;
            }
          });
          if (wrongSlots.size === 0) {
            solved = true;
            if (!hadWrong) { correctCnt++; masteredWords.push(w.word); }
            SFX.win();
            eaSpeak(w.word, 0.92);
            draw(`🎉 太棒了！<b>${escapeHtmlSafe(w.word)}</b>（${escapeHtmlSafe(w.zh)}）完全正確！`);
            _eaConveyorTimer = setTimeout(() => { idx++; renderWord(); }, 1100);
          } else {
            hadWrong = true;
            showSyl = true;
            if (firstWrong !== -1) cursorIdx = firstWrong;
            SFX.hit();
            eaSpeak(w.word, typeof getEnSlowRate === "function" ? getEnSlowRate() : 0.52);
            draw(`💡 綠色已拼對鎖定！只要把紅框 ${wrongSlots.size} 格換成正確字母喔！`);
          }
        });
      };
      draw("");
    };
    renderWord();
  };
  // ===== MODE #4: 🧺 單字分類輸送帶（Word Conveyor） =====
  window.startWordConveyor = function (modeKey, speedKey) {
    stopEnglishArcadeTimers();
    const cfg = EA_SORT_SETS[modeKey] || EA_SORT_SETS.theme;
    const isSlow = speedKey !== "normal";
    const queue = shuffle([...cfg.items]).slice(0, 10);
    let idx = 0, hearts = 3, correctCnt = 0, combo = 0, paused = false;
    let yPct = 0;
    const stepPerSec = isSlow ? 10.5 : 16.5; // gentle pace (~9.5s slow, ~6s normal)
    let lastTs = 0;

    const renderFrame = () => {
      const binsHtml = cfg.bins.map(b => {
        const petSrc = (typeof ASSETS !== "undefined" && ASSETS[b.petKey]) ? ASSETS[b.petKey] : "";
        return `
          <button data-cv-bin="${b.k}" class="cv-bin sanrio-btn min-h-[66px] p-2 rounded-2xl border-2 ${b.color} flex flex-col items-center justify-center gap-0.5 shadow-sm">
            <div class="flex items-center gap-1">
              ${petSrc ? `<img src="${petSrc}" class="w-6 h-6 object-contain" alt="" />` : `<span>${b.icon}</span>`}
              <span class="text-xs sm:text-sm font-black">${escapeHtmlSafe(b.label)}</span>
            </div>
          </button>
        `;
      }).join("");

      showModal(`🧺 ${cfg.title}`, `
        <div class="space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-black">
            <div class="flex gap-1">
              <button data-cv-m="theme" class="cv-mode px-2 py-1 rounded-lg border ${modeKey === "theme" ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-white text-stone-600 border-stone-200"}">🍎主題</button>
              <button data-cv-m="pos" class="cv-mode px-2 py-1 rounded-lg border ${modeKey === "pos" ? "bg-[#E2E7FF] text-[#28357A] border-[#96A2EA]" : "bg-white text-stone-600 border-stone-200"}">⚡詞性</button>
              <button data-cv-m="phonics" class="cv-mode px-2 py-1 rounded-lg border ${modeKey === "phonics" ? "bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2]" : "bg-white text-stone-600 border-stone-200"}">🔤發音</button>
            </div>
            <div class="flex items-center gap-1.5">
              <button id="cv-spd" class="px-2 py-1 rounded-lg bg-sky-100 text-sky-800 border border-sky-200">${isSlow ? "🐢 慢速" : "🐇 標準"}</button>
              <span id="cv-hearts" class="text-rose-600">${"❤️".repeat(hearts)}</span>
              <span id="cv-prog" class="text-indigo-700">1/${queue.length}</span>
            </div>
          </div>

          <div id="cv-stage" class="relative h-56 sm:h-64 rounded-2xl bg-gradient-to-b from-sky-100 via-white to-amber-50 border-2 border-sky-200 overflow-hidden">
            <div id="cv-bubble" class="absolute left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-full bg-white border-2 border-pink-300 shadow-md text-center transition-none" style="top:4%;">
              <div id="cv-word" class="text-xl font-black text-indigo-900">...</div>
              <div id="cv-zh" class="text-[11px] font-bold text-stone-500"></div>
            </div>
            <div id="cv-fb" class="hidden absolute inset-x-3 bottom-2 p-2 rounded-xl text-xs font-black text-center shadow-sm"></div>
          </div>

          <div class="grid ${cfg.bins.length === 2 ? "grid-cols-2" : "grid-cols-3"} gap-2">${binsHtml}</div>
        </div>
      `, false, { backTo: "arcade", gameMode: true });

      document.querySelectorAll(".cv-mode").forEach(b => b.addEventListener("click", () => { SFX.click(); startWordConveyor(b.dataset.cvM, speedKey); }));
      document.getElementById("cv-spd").addEventListener("click", () => { SFX.click(); startWordConveyor(modeKey, isSlow ? "normal" : "slow"); });
      document.querySelectorAll(".cv-bin").forEach(b => {
        b.addEventListener("click", () => handlePick(b.dataset.cvBin));
      });
    };

    const loadCurrent = () => {
      if (idx >= queue.length || hearts <= 0) {
        eaAwardAndFinish(cfg.title, "🧺🎈", correctCnt, queue.length, 24, 30, "conveyor", () => startWordConveyor(modeKey, speedKey), "arcade");
        return;
      }
      const it = queue[idx];
      yPct = 4;
      paused = false;
      const wEl = document.getElementById("cv-word");
      const zEl = document.getElementById("cv-zh");
      const pEl = document.getElementById("cv-prog");
      const hEl = document.getElementById("cv-hearts");
      const bEl = document.getElementById("cv-bubble");
      const fbEl = document.getElementById("cv-fb");
      if (!wEl) { stopEnglishArcadeTimers(); return; }
      wEl.textContent = it.w;
      zEl.textContent = modeKey === "phonics" ? "聽發音分類" : it.zh;
      if (pEl) pEl.textContent = `${idx + 1}/${queue.length}`;
      if (hEl) hEl.textContent = "❤️".repeat(Math.max(0, hearts)) + "🤍".repeat(Math.max(0, 3 - hearts));
      if (bEl) bEl.style.top = "4%";
      if (fbEl) fbEl.classList.add("hidden");
      eaSpeak(it.w, isSlow ? 0.52 : 0.85);
      lastTs = performance.now();
      const tick = (now) => {
        if (paused || !document.getElementById("cv-stage")) return;
        const dt = Math.min(0.1, (now - lastTs) / 1000);
        lastTs = now;
        yPct += stepPerSec * dt;
        const bub = document.getElementById("cv-bubble");
        if (bub) bub.style.top = Math.min(76, yPct) + "%";
        if (yPct >= 75) {
          handlePick("__timeout__");
          return;
        }
        _eaConveyorRaf = requestAnimationFrame(tick);
      };
      _eaConveyorRaf = requestAnimationFrame(tick);
    };

    const handlePick = (binKey) => {
      if (paused) return;
      paused = true;
      if (_eaConveyorRaf) { cancelAnimationFrame(_eaConveyorRaf); _eaConveyorRaf = null; }
      const it = queue[idx];
      const fbEl = document.getElementById("cv-fb");
      const rightBin = cfg.bins.find(b => b.k === it.cat);
      if (binKey === it.cat) {
        correctCnt++;
        combo++;
        SFX.attack();
        if (fbEl) {
          fbEl.className = "absolute inset-x-3 bottom-2 p-2 rounded-xl text-xs font-black text-center bg-emerald-100 text-emerald-800 border border-emerald-300";
          fbEl.textContent = `✨ 接住了！「${it.w}」屬於 ${rightBin.label}${combo >= 3 ? `（🔥 ${combo} 連擊！）` : ""}`;
        }
        _eaConveyorTimer = setTimeout(() => { idx++; loadCurrent(); }, 650);
      } else {
        hearts = Math.max(0, hearts - 1);
        combo = 0;
        SFX.hit();
        if (fbEl) {
          fbEl.className = "absolute inset-x-3 bottom-2 p-2 rounded-xl text-xs font-black text-center bg-rose-100 text-rose-800 border border-rose-300";
          fbEl.textContent = `💡 「${it.w}（${it.zh}）」應該放進【${rightBin.label}】籃子喔！`;
        }
        _eaConveyorTimer = setTimeout(() => { idx++; loadCurrent(); }, 1300);
      }
    };

    renderFrame();
    loadCurrent();
  };

  // ===== MODE #6: 🎙️ 開口音波挑戰（Voice Wave） =====
  window.startVoiceWaveChallenge = function (deckId) {
    stopEnglishArcadeTimers();
    let list = [];
    if (deckId) {
      const dk = (ensureVocabDecks() || []).find(d => d.id === deckId);
      if (dk && dk.words && dk.words.length) {
        list = shuffle([...dk.words]).slice(0, 6).map(w => ({ text: w.word, zh: w.zh, emoji: w.emoji || "📘" }));
      }
    }
    if (!list.length) {
      const gn = getCurGradeNum();
      const near = EA_VOICE_ITEMS.filter(x => Math.abs(x.g - gn) <= 2);
      list = shuffle([...(near.length >= 5 ? near : EA_VOICE_ITEMS)]).slice(0, 5);
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    let useSelfMode = !SpeechRec;
    let idx = 0, correctCnt = 0;
    const masteredWords = [];

    const fuzzyMatch = (heard, target) => {
      const a = String(heard || "").toLowerCase().replace(/[^a-z\s]/g, "").trim();
      const b = String(target || "").toLowerCase().replace(/[^a-z\s]/g, "").trim();
      if (!a || !b) return false;
      if (a.includes(b) || b.includes(a)) return true;
      const aWords = a.split(/\s+/), bWords = b.split(/\s+/);
      const hitW = bWords.filter(bw => aWords.some(aw => aw === bw || (bw.length >= 3 && aw.startsWith(bw.slice(0, 3))))).length;
      if (hitW / bWords.length >= 0.65) return true;
      // Character overlap fallback for short single words
      let shared = 0;
      for (const ch of new Set(b.replace(/\s+/g, ""))) { if (a.includes(ch)) shared++; }
      return shared / Math.max(1, new Set(b.replace(/\s+/g, "")).size) >= 0.7;
    };

    const renderQ = () => {
      if (idx >= list.length) {
        eaAwardAndFinish("開口音波挑戰", "🎙️☁️", correctCnt, list.length, 22, 28, "voice", () => startVoiceWaveChallenge(deckId), deckId ? "active" : "arcade", deckId ? { deckId, badgeKey: "", masteredWords } : null);
        return;
      }
      const cur = list[idx];
      let listening = false;
      let cleared = false;

      const draw = (statusMsg, statusKind) => {
        showModal(`🎙️ 開口音波挑戰（${idx + 1}/${list.length}）`, `
          <div class="space-y-3 text-center">
            <div class="p-4 rounded-3xl bg-gradient-to-br from-sky-50 via-white to-pink-50 border-2 border-sky-200 space-y-2.5">
              <div class="flex justify-center">
                <img src="assets/arcade_sleepy_cloud.webp" alt="瞌睡小雲怪" class="w-24 h-24 object-contain transition-all duration-500 ${cleared ? "-translate-y-4 opacity-40 scale-110" : (listening ? "animate-bounce" : "")}" />
              </div>
              <div class="text-xs font-black text-sky-700">${cleared ? "💨 耶！瞌睡小雲怪被你的音波吹飛了！" : "☁️ 大聲唸出下面的英文，把瞌睡小雲怪叫醒吧！"}</div>
              <div class="text-2xl sm:text-3xl font-black text-indigo-900 tracking-wide">${escapeHtmlSafe(cur.emoji)} ${escapeHtmlSafe(cur.text)}</div>
              <div class="text-sm font-bold text-pink-700">${escapeHtmlSafe(cur.zh)}</div>
              <div class="flex justify-center gap-2 pt-1">
                <button id="vw-say" ${listening ? "disabled" : ""} class="sanrio-btn px-3.5 py-1.5 rounded-full ${listening ? "bg-stone-200 text-stone-400 cursor-not-allowed" : "bg-[#E2E7FF] text-[#28357A]"} text-xs font-black">🔊 聽示範</button>
                <button id="vw-slow" class="sanrio-btn px-3 py-1.5 rounded-full bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black">🐢 慢速唸</button>
              </div>
            </div>

            ${statusMsg ? `<div class="p-2.5 rounded-xl text-xs font-black border ${statusKind === "ok" ? "bg-emerald-100 border-emerald-300 text-emerald-800" : (statusKind === "warn" ? "bg-amber-50 border-amber-300 text-amber-900" : "bg-sky-50 border-sky-200 text-sky-800")}">${statusMsg}</div>` : ""}

            ${!cleared ? (useSelfMode ? `
              <button id="vw-self-btn" class="sanrio-btn w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#FAD4DC] hover:from-[#FAD9E6] text-[#7A1F42] font-black text-base shadow-sm border border-[#E49BB2]">🗣️ 我大聲唸完了！發射音波 ✨</button>
              <div class="text-[11px] font-bold text-stone-500">（目前為免麥克風跟讀模式，請跟著示範大聲唸出來再按按鈕喔！）</div>
            ` : `
              <button id="vw-mic-btn" ${listening ? "disabled" : ""} class="sanrio-btn w-full py-3.5 rounded-2xl ${listening ? "bg-[#FDE2E6] border border-[#EA9AA8] animate-pulse" : "bg-gradient-to-r from-[#FAD9E6] to-[#EAE0FA] hover:from-[#F8CEE0] hover:to-[#DDD0F7] border border-[#C9AEEB]"} text-[#4C2A78] font-black text-base shadow-sm">
                ${listening ? "🎙️ 正在聽你唸（約 3.5 秒）..." : "🎙️ 點一下開始唸英文！"}
              </button>
              <button id="vw-switch-self" class="text-[11px] font-bold text-stone-500 underline">收不到聲音？改用跟讀練習模式</button>
            `) : `
              <button id="vw-next" class="sanrio-btn w-full py-3 rounded-2xl bg-[#D6F3E6] text-[#16543E] font-black text-sm border border-[#79C7A6]">下一朵雲 ➜</button>
            `}

          </div>
        `, false, { backTo: deckId ? "vocab" : "arcade", gameMode: true });

        document.getElementById("vw-say").addEventListener("click", () => eaSpeak(cur.text, 0.9));
        document.getElementById("vw-slow").addEventListener("click", () => eaSpeak(cur.text, 0.65));

        const swSelf = document.getElementById("vw-switch-self");
        if (swSelf) swSelf.addEventListener("click", () => { stopEnglishArcadeTimers(); useSelfMode = true; draw("已切換為免麥克風跟讀模式，大聲唸出來就過關！", "info"); });

        const selfBtn = document.getElementById("vw-self-btn");
        if (selfBtn) selfBtn.addEventListener("click", () => {
          cleared = true;
          correctCnt++;
          masteredWords.push(cur.text);
          SFX.win();
          draw("🌟 太棒了！大聲唸出來記得最牢！", "ok");
        });

        const micBtn = document.getElementById("vw-mic-btn");
        if (micBtn) micBtn.addEventListener("click", () => {
          if (listening || !SpeechRec) return;
          SFX.click();
          try {
            const rec = new SpeechRec();
            _eaRecog = rec;
            rec.lang = "en-US";
            rec.interimResults = false;
            rec.maxAlternatives = 3;
            listening = true;
            draw("🎙️ 請對著手機大聲唸出「" + cur.text + "」...", "info");
            const guardTimer = setTimeout(() => { try { rec.stop(); } catch (e) {} }, 3800);
            rec.onresult = (ev) => {
              clearTimeout(guardTimer);
              listening = false;
              const alts = Array.from(ev.results[0] || []).map(r => r.transcript);
              const matched = alts.some(t => fuzzyMatch(t, cur.text));
              if (matched) {
                cleared = true;
                correctCnt++;
                masteredWords.push(cur.text);
                SFX.win();
                draw(`🎉 音波命中！系統聽到：「${escapeHtmlSafe(alts[0] || cur.text)}」`, "ok");
              } else {
                SFX.hit();
                draw(`🤔 系統聽到：「${escapeHtmlSafe(alts[0] || "（聲音太小）")}」，再大聲唸一次看看！`, "warn");
              }
            };
            rec.onerror = () => {
              clearTimeout(guardTimer);
              listening = false;
              useSelfMode = true;
              draw("📱 此瀏覽器目前無法使用麥克風，已自動切換為免麥克風跟讀模式！", "warn");
            };
            rec.onend = () => {
              clearTimeout(guardTimer);
              if (listening) {
                listening = false;
                draw("🎤 沒聽到聲音喔，可以點按鈕再唸一次！", "warn");
              }
            };
            rec.start();
          } catch (err) {
            listening = false;
            useSelfMode = true;
            draw("📱 已自動切換為免麥克風跟讀模式！", "warn");
          }
        });

        const nxt = document.getElementById("vw-next");
        if (nxt) nxt.addEventListener("click", () => { SFX.click(); idx++; renderQ(); });
      };

      eaSpeak(cur.text, 0.9);
      draw("", "info");
    };
    renderQ();
  };
})();
