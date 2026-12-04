/**
 * 小字典 TTS 語音發音同音替換表（低維護外掛層）
 * 適用對象：《布丁狗＆帕恰狗的知識大冒險》生字／多音字查詢功能（Web Speech API）
 * 原則：不改動 zh_helper.js 的顯示用漢字，僅於呼叫 speechSynthesis.speak() 前轉換為同音詞。
 */
(function (global) {
  "use strict";

  const SANRIO_TTS_FIX = {
    /**
     * 1. 讀音情境精準替換表（格式："<注音>|<詞語>": "<TTS替代詞>"）
     * 用於同一個詞語在不同讀音下有不同唸法（例如「那裡」在 ㄋㄚˋ 與 ㄋㄚˇ 皆出現）。
     */
    contextualWordMap: {
      "ㄋㄚˇ|那裡": "哪裡"
    },

    /**
     * 2. 通用詞語同音替換表（長詞優先比對，避免誤傷常見詞）
     */
    wordMap: {
      "眾矢之的": "眾矢之第",
      "朋比為奸": "朋必為奸",
      "雨我公田": "玉我公田",
      "茶壺把": "茶壺爸",
      "肩比肩": "肩必肩",
      "叫化子": "叫花子",
      "碑拓": "碑踏",
      "拓本": "踏本",
      "唱和": "唱賀",
      "胡同": "胡痛",
      "遊說": "遊睡",
      "說客": "睡客",
      "隨從": "隨縱",
      "僕從": "僕縱",
      "口吃": "口吉",
      "刀把": "刀爸",
      "雨雪": "玉雪",
      "姓洗": "姓顯",
      "般若": "波惹"
    },

    /**
     * 3. 語音引擎固有腔調／無完美同音字之例外清單（供 UI 顯示小字提醒，不強行代換）
     * key 格式："<字>|<注音>"
     */
    engineLimitNotes: {
      "子|ㄗˇ": "部分語音包會將「兒子」的「子」讀為輕聲，標準國語為 ㄗˇ",
      "頭|˙ㄊㄡ": "部分語音包會將輕聲「石頭、木頭」讀為二聲 ㄊㄡˊ",
      "過|˙ㄍㄨㄛ": "部分語音包會將輕聲「看過、吃過」讀為四聲 ㄍㄨㄛˋ",
      "聽|ㄊㄧㄥˋ": "四聲 ㄊㄧㄥˋ 無常用完全同音字，受限於系統語音包發音",
      "卡|ㄑㄧㄚˇ": "三聲 ㄑㄧㄚˇ 無常用完全同音字，部分語音包會讀為 ㄎㄚˇ",
      "得|ㄉㄟˇ": "「得要」無常用完全同音字，建議優先聽取同組例詞「非得」"
    },

    /**
     * 將顯示文字轉為適合 TTS 唸讀的純淨字串：
     * (1) 去除括號補充說明，如「（佛教用語）」、「（同哪，古白話）」
     * (2) 優先套用 contextualWordMap，再依詞長由長到短套用 wordMap
     * (3) 將頓號換為短停頓逗號，讓語音節奏更自然
     * @param {string} rawText 原始例詞文字
     * @param {string} [zhuyin=""] 該讀音的注音字串（例如 "ㄋㄚˇ"）
     * @returns {string} 轉換後送交 SpeechSynthesisUtterance 的文字
     */
    sanitizeForTTS: function (rawText, zhuyin) {
      if (!rawText) return "";
      let text = String(rawText)
        // 移除全形與半形括號內的補充說明（避免語音唸出「佛教用語」等註解）
        .replace(/（[^）]*）|\([^)]*\)/g, "")
        .trim();

      const z = (zhuyin || "").trim();

      // 將頓號、斜線拆開逐詞比對後再以逗號連接
      const parts = text.split(/[、,，/]+/).map((p) => p.trim()).filter(Boolean);
      const sortedWords = Object.keys(this.wordMap).sort((a, b) => b.length - a.length);

      const converted = parts.map((part) => {
        const ctxKey = z ? `${z}|${part}` : "";
        if (ctxKey && this.contextualWordMap[ctxKey]) {
          return this.contextualWordMap[ctxKey];
        }
        let out = part;
        for (const w of sortedWords) {
          if (out.includes(w)) {
            out = out.split(w).join(this.wordMap[w]);
          }
        }
        return out;
      });

      return converted.join("，");
    },

    /**
     * 取得語音引擎限制提示（若無則回傳 null）
     * @param {string} char 漢字
     * @param {string} zhuyin 注音
     * @returns {string|null}
     */
    getEngineLimitNote: function (char, zhuyin) {
      const key = `${char}|${(zhuyin || "").trim()}`;
      return this.engineLimitNotes[key] || null;
    }
  };

  global.SANRIO_TTS_FIX = SANRIO_TTS_FIX;
})(typeof window !== "undefined" ? window : globalThis);