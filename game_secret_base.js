// ============================================================
// game_secret_base.js — v6.50.44 (AI Sticker-Menu Secret Base Theatre + Word Train Scheme-A)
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

// Native sprite facing direction: -1 = faces left by default (heroes & most pets), 1 = faces right by default
const SB_NATIVE_FACE = {
  pet_lucky_pony: 1
};

const SECRET_BASE_DEFS = [
  {
    id: "base_treehouse",
    defaultIcon: "🌳",
    defaultName: "陽光樹洞基地",
    shortName: "樹洞基地",
    img: "./assets/images/bg_base_treehouse.webp?v=6.49.11",
    fallbackBg: "linear-gradient(180deg, #E8F5E0 0%, #F7E8C8 55%, #E7C99B 100%)",
    particleType: "sunbeam",
    unlockText: "寵物收集滿 4 隻",
    shortLock: "4 隻寵物",
    themeAccent: "#7A4B1E",
    hideProps: [
      { token: "🧺", label: "小籃子" },
      { token: "🪴", label: "小盆栽" },
      { token: "📦", label: "紙箱" },
      { token: "🍮", label: "大布丁" }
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
    img: "./assets/images/bg_base_garden.webp?v=6.49.11",
    fallbackBg: "linear-gradient(180deg, #E4F5FC 0%, #FBEBF0 48%, #CBE5B5 100%)",
    particleType: "petals",
    unlockText: "星光友誼達 8 級且寵物滿 6 隻",
    shortLock: "友誼 8 級＋6 寵",
    themeAccent: "#9E2A4F",
    hideProps: [
      { token: "🌿", label: "小草叢" },
      { token: "🧺", label: "小提籃" },
      { token: "🌼", label: "小花叢" },
      { token: "🍓", label: "小草莓" }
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
    img: "./assets/images/bg_base_cloud.webp?v=6.49.11",
    fallbackBg: "linear-gradient(180deg, #D5EEFF 0%, #FBE7F3 48%, #F6E6CE 100%)",
    particleType: "starlight",
    unlockText: "星光友誼達 15 級且寵物滿 8 隻",
    shortLock: "友誼 15 級＋8 寵",
    themeAccent: "#2A5488",
    hideProps: [
      { token: "☁️", label: "小雲朵" },
      { token: "⭐", label: "小星星" },
      { token: "🎁", label: "小禮物盒" },
      { token: "🌙", label: "小月亮" }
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

function getSecretBasePetDisplayName(petId, fallbackName = "") {
  if (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) {
    const p = MINI_PETS.find(x => x.id === petId);
    if (p) {
      if (typeof getMiniPetDisplayName === "function") return getMiniPetDisplayName(p);
      return p.name || fallbackName;
    }
  }
  return fallbackName || "小夥伴";
}

function resolveSecretBaseText(raw) {
  let out = String(raw || "");
  out = out.replace(/\{\{(pet_[a-z_]+)\}\}/g, (_, pid) => getSecretBasePetDisplayName(pid));
  if (typeof resolveHeroStoryText === "function") out = resolveHeroStoryText(out);
  return out;
}

function getBuddyAvatarHtml(buddy, cls = "w-7 h-7 object-contain") {
  if (!buddy) return _sbIcon("🐾", cls);
  if (buddy.kind === "hero") {
    const map = {
      purin: "./assets/avatar_purin.webp",
      pochacco: "./assets/avatar_pochacco.webp",
      cinnamon: "./assets/avatar_cinnamon.webp"
    };
    const src = map[buddy.heroId] || "./assets/avatar_purin.webp";
    return `<img referrerpolicy="no-referrer" src="${src}" alt="${_sbEsc(buddy.name || "")}" class="${cls} rounded-full object-cover bg-white" />`;
  }
  if (buddy.img) {
    return `<img referrerpolicy="no-referrer" src="${buddy.img}" alt="${_sbEsc(buddy.name || "")}" class="${cls} object-contain" />`;
  }
  return _sbIcon("🐾", cls);
}

const SECRET_BASE_THEATRE_SCRIPTS = [
  {
    "id": "th_daily_01",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "預備——起！從樹幹滑梯溜下來，風吹在臉上好涼快！",
        "en": "Whee! So fast!"
      },
      {
        "slot": "any2",
        "text": "換我換我！這次我要挑戰閉著眼睛滑下去！",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "小心喔，下面鋪了厚厚的軟葉子墊，超安全的！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_daily_02",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "快看樹根旁邊！有一顆圓滾滾、亮晶晶的大松果！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "我們把松果收集起來，排成一朵小花的形狀吧！",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "等小主人回來的時候，一定會誇獎我們很厲害！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_daily_03",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "哈欠～午後的陽光透過樹葉灑進來，好想睡午覺喔……",
        "en": "Sleepy time..."
      },
      {
        "slot": "any2",
        "text": "把苔蘚小枕頭拍鬆一點，我們一起窩在樹洞裡休息吧。",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "晚安，夢裡也要一起去森林裡散步喔……呼嚕……",
        "en": ""
      }
    ]
  },
  {
    "id": "th_daily_04",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "叩叩叩！請問有人在家嗎？小精靈送包裹來囉！",
        "en": "Knock, knock!"
      },
      {
        "slot": "any2",
        "text": "哈哈，原來是拿著橡果假裝郵差，差點被騙到了！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_daily_05",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "爬上樹屋最高的瞭望台，連遠處的小河都看得一清二楚！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "那邊有兩隻小鳥正在樹枝上唱歌呢，好好聽喔！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_daily_06",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "我們在樹洞牆壁上畫一張「秘密基地藏寶圖」好不好？",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "好主意！用樹枝當畫筆，把點心櫃的位置標上大大的星星！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_daily_07",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "樹洞的木地板好溫暖，光著小腳丫走來走去真舒服！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "我們來玩「輕輕走」比賽，看誰走過去樹葉不會沙沙響！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_daily_08",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "把收集到的漂亮落葉夾在書本裡，做成森林書籤送給大家！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "這片葉子的形狀好像一顆小愛心，太可愛了吧！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_daily_09",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "樹洞窗邊的風鈴叮叮噹噹響起來了，好像森林在唱歡迎歌！",
        "en": "Listen to the wind!"
      },
      {
        "slot": "any2",
        "text": "這串松果風鈴是我們一起串起來的，聲音真清脆！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_daily_10",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "大家快來猜猜看，我手心裡握著幾顆圓圓的小橡果？",
        "en": "Guess how many!"
      },
      {
        "slot": "any2",
        "text": "我猜三顆！猜對的話，等一下點心時間多分享一塊餅乾！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_daily_11",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "我們在樹洞門口鋪一排小石頭當作迎賓小路好不好？",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "好呀！這樣小主人一走進森林，就能順著石頭路找到我們！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_daily_01",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "哇！這顆草莓又紅又大，看起來好像紅寶石喔！",
        "en": "So sweet!"
      },
      {
        "slot": "any2",
        "text": "輕輕轉一下就採下來了，放進我們的小竹籃裡吧！",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "採滿一籃之後，就可以做成香噴噴的草莓果醬囉！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_daily_02",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "格子野餐墊鋪好囉！今天有草莓三明治和花果茶！",
        "en": "Tea time!"
      },
      {
        "slot": "any2",
        "text": "我還帶了小餅乾！大家一起乾杯，享受快樂的野餐茶會！",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "配著花香吃點心，感覺每一口都變甜了呢！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_daily_03",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "快看！有一隻黃色的小蝴蝶停在我的鼻尖上啦！",
        "en": "Look, a butterfly!"
      },
      {
        "slot": "any2",
        "text": "噓——別動，牠好像把你當成一朵會走路的大花朵了！",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "飛走囉！我們輕輕跟著牠，看看牠要飛去哪裡！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_daily_04",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "拿著小灑水壺幫草莓苗澆澆水，要快快長大喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "水珠在陽光下閃閃發光，好像灑了一地的小鑽石！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_daily_05",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "我們用掉落的小白花編一個花環，戴在頭上一定很可愛！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "戴好囉！大家現在都是草莓花園的小王子和小公主！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_daily_06",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "深呼吸——空氣裡滿滿都是甜甜的草莓和青草香！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "在花叢裡打個滾，心情馬上變得跟晴天一樣燦爛！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_daily_07",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "我們來比一比，誰今天找到的草莓葉片上有最多小水滴！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "這片有五顆亮晶晶的小水滴，好像一排小星星！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_daily_08",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "幫花園裡的小椅子鋪上粉紅坐墊，等小主人來坐坐！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "再擺上一杯冰涼的草莓牛奶，下午茶時光準備完成！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_daily_09",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "快看葉子底下！有一隻背上有小圓點的小瓢蟲在散步呢！",
        "en": "Look, a ladybug!"
      },
      {
        "slot": "any2",
        "text": "不要嚇到牠喔，小瓢蟲是幫草莓花園保護葉子的好朋友！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_daily_10",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "我把剛洗好的小草莓排成笑臉的形狀，看起來超可愛！",
        "en": "Big smile!"
      },
      {
        "slot": "any2",
        "text": "哇，好像一張甜甜的草莓笑臉，讓人看了心情好好！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_daily_11",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "微風吹過草莓田，小花朵都跟著節奏輕輕點頭跳舞！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "我們也手牽手轉個圈，一起加入花園舞會吧！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_daily_01",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "紅、橙、黃、綠、藍、靛、紫！浮島旁邊出現雙層彩虹了！",
        "en": "Rainbow!"
      },
      {
        "slot": "any2",
        "text": "好想踩在彩虹橋上面，一路溜到雲朵的另一端喔！",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "快把這個漂亮的畫面記下來，等一下分享給小主人看！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_daily_02",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "嘿咻嘿咻！這朵棉花雲軟綿綿的，還可以滾成大雪球耶！",
        "en": "So fluffy!"
      },
      {
        "slot": "any2",
        "text": "我們把它捏成小兔子的形狀吧，再幫它加上兩隻長耳朵！",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "跳進雲朵堆裡面，彈起來的感覺好像在坐彈簧床！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_daily_03",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "快看天空！有一顆流星拖著亮晶晶的尾巴飛過去了！",
        "en": "Make a wish!"
      },
      {
        "slot": "any2",
        "text": "趕快閉上眼睛許願！我希望小主人每天都開開心心的！",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "在雲端浮島看星星，感覺伸手就能摸到銀河呢！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_daily_04",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "有一陣風吹過來，我們坐的這朵小雲正在慢慢飄移喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "哇，下面經過了一座像城堡一樣的大積雨雲，好壯觀！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_daily_05",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "把小紙飛機從浮島邊緣射出去，看看它能飛多遠！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "它乘著氣流越飛越高，帶著我們的祝福飛向天空啦！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_daily_06",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "夕陽把整片雲海染成草莓牛奶的粉紅色了，好夢幻！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "像不像一大碗甜甜的棉花糖冰淇淋？真想咬一口！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_daily_07",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "我們在雲端浮島盪星星鞦韆吧，一盪就飛到半空中！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "抓緊囉，微風輕輕推著鞦韆，好像在雲端跳舞一樣！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_daily_08",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "今天的天空好藍好乾淨，連小鳥都在雲朵旁邊唱歌！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "把快樂的心情裝進小星星罐子裡，隨時都能拿出來分享！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_daily_09",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "快看左邊那朵雲！長得好像一隻正在打哈欠的胖胖小熊！",
        "en": "Look at that cloud!"
      },
      {
        "slot": "any2",
        "text": "右邊那朵也很像一艘小帆船，正在藍藍的天空大海裡航行！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_daily_10",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "我們把小星光燈籠掛在浮島欄杆上，傍晚就會亮晶晶的喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "暖暖的燈光就像小燈塔一樣，陪著小主人安心回家！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_daily_11",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "輕輕踩在軟綿綿的雲朵步道上，每一步都會冒出小星光！",
        "en": "Step by step!"
      },
      {
        "slot": "any2",
        "text": "好像在彈一首會發光的音樂，叮叮咚咚真好聽！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_01",
    "base": "any",
    "require": [
      "pet_hood_dog"
    ],
    "lines": [
      {
        "slot": "pet_hood_dog",
        "text": "（吸吸鼻子）嗶嗶！我的美食雷達感應到附近有剛出爐的點心！",
        "en": "Yummy smell!"
      },
      {
        "slot": "any1",
        "text": "{{pet_hood_dog}}好厲害，連藏在籃子最底下的餅乾都能聞出來！",
        "en": ""
      },
      {
        "slot": "pet_hood_dog",
        "text": "嘿嘿，好東西當然要大家一起分享，一人一半感情不會散！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_02",
    "base": "any",
    "require": [
      "pet_mint_hamster",
      "pet_pink_hamster"
    ],
    "lines": [
      {
        "slot": "pet_mint_hamster",
        "text": "{{pet_pink_hamster}}你看，我把今天最甜的葵花籽偷偷留給你囉！",
        "en": "For you!"
      },
      {
        "slot": "pet_pink_hamster",
        "text": "謝謝{{pet_mint_hamster}}！我也把小草莓乾分你一半，我們一起分享！",
        "en": ""
      },
      {
        "slot": "any1",
        "text": "你們兩個一起分享點心的樣子，真是太暖心了！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_03",
    "base": "any",
    "require": [
      "hero_purin"
    ],
    "lines": [
      {
        "slot": "hero_purin",
        "text": "吃飽飽之後，最幸福的事情就是找個軟綿綿的地方睡午覺了～",
        "en": "Nap time!"
      },
      {
        "slot": "any1",
        "text": "布丁狗連戴著貝雷帽打瞌睡的樣子都好療癒喔！",
        "en": ""
      },
      {
        "slot": "hero_purin",
        "text": "呼嚕……夢裡面有超大顆的焦糖布丁……Zzz……",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_04",
    "base": "any",
    "require": [
      "pet_chinchilla"
    ],
    "lines": [
      {
        "slot": "pet_chinchilla",
        "text": "我的毛毛是不是像雲朵一樣蓬鬆？摸起來超舒服的喔！",
        "en": "So soft!"
      },
      {
        "slot": "any1",
        "text": "{{pet_chinchilla}}的尾巴圓圓蓬蓬的，好像一顆小毛球！",
        "en": ""
      },
      {
        "slot": "pet_chinchilla",
        "text": "等一下我們一起去滾軟綿綿的墊子吧！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_05",
    "base": "any",
    "require": [
      "pet_berry_cat"
    ],
    "lines": [
      {
        "slot": "pet_berry_cat",
        "text": "喵～今天我挑了最香甜的草莓，要做成草莓小點心！",
        "en": "Sweet berry!"
      },
      {
        "slot": "any1",
        "text": "{{pet_berry_cat}}好細心，連擺盤都像小花朵一樣漂亮！",
        "en": ""
      },
      {
        "slot": "pet_berry_cat",
        "text": "大家快來坐好，一起品嚐甜甜的下午茶吧！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_06",
    "base": "any",
    "require": [
      "pet_cloud_duck"
    ],
    "lines": [
      {
        "slot": "pet_cloud_duck",
        "text": "嘎嘎～我今天在天邊看到好亮的小星星，像在跟我們眨眼！",
        "en": "Twinkle star!"
      },
      {
        "slot": "any1",
        "text": "{{pet_cloud_duck}}每次分享天空的故事，都讓人覺得好放鬆！",
        "en": ""
      },
      {
        "slot": "pet_cloud_duck",
        "text": "我們一起抬頭看看天空，找找看哪顆星星最亮吧！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_07",
    "base": "any",
    "require": [
      "pet_star_unicorn"
    ],
    "lines": [
      {
        "slot": "pet_star_unicorn",
        "text": "蹄聲輕輕踏過的地方，就會灑下一點點亮晶晶的星光喔！",
        "en": "Starlight!"
      },
      {
        "slot": "any1",
        "text": "{{pet_star_unicorn}}走過來的樣子好像童話故事裡的小精靈！",
        "en": ""
      },
      {
        "slot": "pet_star_unicorn",
        "text": "願今天的冒險也像星光一樣閃閃發亮！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_08",
    "base": "any",
    "require": [
      "pet_lucky_pony"
    ],
    "lines": [
      {
        "slot": "pet_lucky_pony",
        "text": "今天也是充滿好運氣的一天！大家一起開開心心往前走！",
        "en": "Good luck!"
      },
      {
        "slot": "any1",
        "text": "{{pet_lucky_pony}}一出現，感覺大家的笑容都變多了！",
        "en": ""
      },
      {
        "slot": "pet_lucky_pony",
        "text": "我們把好運氣分給小主人，祝今天一切順利！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_09",
    "base": "any",
    "require": [
      "pet_berry_cat",
      "pet_pink_hamster"
    ],
    "lines": [
      {
        "slot": "pet_berry_cat",
        "text": "{{pet_pink_hamster}}，我剛採了一顆最甜的小草莓，要一起分享嗎？",
        "en": "Share with you!"
      },
      {
        "slot": "pet_pink_hamster",
        "text": "太好啦！我剛好帶著小叉子和粉紅盤子，我們一起開茶會！",
        "en": ""
      },
      {
        "slot": "any1",
        "text": "粉紅搭檔一湊在一起，連空氣都變成甜甜的草莓香味了！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_10",
    "base": "any",
    "require": [
      "pet_cloud_duck",
      "pet_star_unicorn"
    ],
    "lines": [
      {
        "slot": "pet_cloud_duck",
        "text": "{{pet_star_unicorn}}你看，今晚的星星比昨天還要閃亮呢！",
        "en": "So bright!"
      },
      {
        "slot": "pet_star_unicorn",
        "text": "因為大家都這麼認真探索，星光也跟著一起開心發亮呀！",
        "en": ""
      },
      {
        "slot": "any1",
        "text": "有{{pet_cloud_duck}}和{{pet_star_unicorn}}在，感覺隨時都能看到流星雨！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_11",
    "base": "any",
    "require": [
      "pet_chinchilla",
      "pet_mint_hamster"
    ],
    "lines": [
      {
        "slot": "pet_chinchilla",
        "text": "{{pet_mint_hamster}}，你口袋裡是不是又偷偷藏了香香的小點心？",
        "en": ""
      },
      {
        "slot": "pet_mint_hamster",
        "text": "嘿嘿，被{{pet_chinchilla}}發現了！是薄荷葉形狀的小餅乾，分你一塊！",
        "en": "Here you go!"
      },
      {
        "slot": "any1",
        "text": "清爽又香甜的小餅乾，配上一杯花草茶剛剛好！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_12",
    "base": "any",
    "require": [
      "pet_lucky_pony",
      "pet_hood_dog"
    ],
    "lines": [
      {
        "slot": "pet_lucky_pony",
        "text": "{{pet_hood_dog}}，今天我們一起去基地周圍散步尋寶吧！",
        "en": "Let's explore!"
      },
      {
        "slot": "pet_hood_dog",
        "text": "沒問題！我的鼻子負責找點心，{{pet_lucky_pony}}負責帶來好運氣！",
        "en": ""
      },
      {
        "slot": "any1",
        "text": "有這對好搭檔帶路，今天一定會有超棒的新發現！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_13",
    "base": "any",
    "require": [
      "hero_pochacco",
      "pet_lucky_pony"
    ],
    "lines": [
      {
        "slot": "hero_pochacco",
        "text": "{{pet_lucky_pony}}，我們來比一場友善的慢跑接力賽怎麼樣？",
        "en": "Ready, go!"
      },
      {
        "slot": "pet_lucky_pony",
        "text": "好呀！不比誰最快，比誰的笑容最燦爛！",
        "en": ""
      },
      {
        "slot": "any1",
        "text": "看著帕恰狗和{{pet_lucky_pony}}一起奔跑，整座基地都充滿朝氣！",
        "en": ""
      }
    ]
  },
  {
    "id": "egg_char_14",
    "base": "any",
    "require": [
      "hero_purin",
      "pet_chinchilla"
    ],
    "lines": [
      {
        "slot": "hero_purin",
        "text": "{{pet_chinchilla}}的尾巴好蓬鬆喔，靠在旁邊午睡一定超舒服……",
        "en": "So cozy..."
      },
      {
        "slot": "pet_chinchilla",
        "text": "布丁狗想休息的話，隨時都可以靠過來一起打個小盹喔！",
        "en": ""
      },
      {
        "slot": "any1",
        "text": "軟綿綿的午睡組合誕生了，連微風都變輕柔了呢！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_edu_01",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "你知道嗎？大樹樹幹裡一圈一圈的「年輪」，就像大樹的日記，可以算出它幾歲喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "大樹真是太神奇了！一起用英文跟森林說聲你好吧：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Look at the big green tree!（看那棵大大的綠樹！）",
        "en": "Look at the big green tree!"
      }
    ]
  },
  {
    "id": "th_edu_02",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "生活小知識：松鼠在秋天會把松果埋進土裡存起來，忘記挖出來的松果，春天就會長成小樹苗喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "原來小松鼠還是森林裡的小小種樹幫手呢！這句英文學起來：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "I can help you!（我可以幫你的忙！）",
        "en": "I can help you!"
      }
    ]
  },
  {
    "id": "th_edu_03",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "為什麼樹葉到了秋天會變黃或變紅呢？因為天氣變冷，葉子裡的綠色色素減少，原本的黃色和紅色就露出來囉！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "就像幫森林換上新衣服一樣！我們一起唸唸看：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "The leaves are yellow and red.（樹葉是黃色和紅色的。）",
        "en": "The leaves are yellow and red."
      }
    ]
  },
  {
    "id": "th_edu_04",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "生活小知識：貓頭鷹的脖子非常靈活，頭可以轉動將近一圈，這樣不用轉身就能看到身後的動靜喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "哇，好厲害的本領！點點喇叭聽聽看這句英文怎麼說：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "That is so cool!（那真是太酷了！）",
        "en": "That is so cool!"
      }
    ]
  },
  {
    "id": "th_edu_05",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "生活小知識：森林裡的樹葉在白天會吸收陽光和空氣，幫我們製造清新的空氣，讓大家呼吸更順暢喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "愛護樹木就是愛護我們的生活環境！一起唸這句英文：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Fresh air is so nice!（新鮮空氣真舒服！）",
        "en": "Fresh air is so nice!"
      }
    ]
  },
  {
    "id": "th_edu_06",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "你知道嗎？啄木鳥用尖尖的嘴啄樹幹的時候，一秒鐘可以啄好幾下，是在幫大樹找躲在裡面的小蟲子喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "啄木鳥真是大樹的好醫生呢！這句英文一起說說看：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Good job, little bird!（做得好，小鳥！）",
        "en": "Good job, little bird!"
      }
    ]
  },
  {
    "id": "th_edu_07",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "生活小知識：有些樹木到了冬天會把葉子落光光，這樣可以減少水分蒸發，安心度過冷冷的冬天喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "大樹真懂得保護自己！一起用英文關心小夥伴吧：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Keep warm and take care!（要注意保暖和照顧自己喔！）",
        "en": "Keep warm and take care!"
      }
    ]
  },
  {
    "id": "th_edu_08",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "你知道嗎？森林裡的小螞蟻會用頭上的「觸角」互相碰一碰，就像在跟同伴打招呼、分享食物在哪裡喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "小螞蟻真團結！遇到朋友時也來唸這句英文：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Nice to see you!（很高興見到你！）",
        "en": "Nice to see you!"
      }
    ]
  },
  {
    "id": "sb_edu_01",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "生活小知識：草莓表面那一顆顆黃色的小點點，其實才是草莓真正的「種子」和果實喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "原來我們平時吃的草莓有這麼多小秘密！這句英文超實用：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Strawberries are sweet and yummy!（草莓又甜又好吃！）",
        "en": "Strawberries are sweet and yummy!"
      }
    ]
  },
  {
    "id": "sb_edu_02",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "你知道嗎？蝴蝶是用「腳」來嚐味道的喔！只要停在花朵或葉子上，就能知道好不好吃！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "大自然真的處處充滿驚喜！跟著一起唸這句英文吧：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "It is a beautiful day!（今天真是美好的一天！）",
        "en": "It is a beautiful day!"
      }
    ]
  },
  {
    "id": "sb_edu_03",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "生活小知識：小蜜蜂採花蜜的時候，身上會沾滿花粉，幫花朵傳粉，這樣果園才會結出又大又甜的水果喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "小蜜蜂真是勤勞的好朋友！遇到幫忙要記得說：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Thank you very much!（非常謝謝你！）",
        "en": "Thank you very much!"
      }
    ]
  },
  {
    "id": "sb_edu_04",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "為什麼剛下過雨後，花園裡的泥土聞起來香香的？因為雨滴打在泥土上，把植物和土壤裡的清新氣味帶到空氣中囉！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "一起深呼吸感受好心情，順便學一句日常英文：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Let's have a picnic!（我們一起去野餐吧！）",
        "en": "Let's have a picnic!"
      }
    ]
  },
  {
    "id": "sb_edu_05",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "生活小知識：植物需要陽光、空氣和水才能健康長大，所以我們澆水的時候不能太多也不能太少喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "照顧花草就像照顧小夥伴一樣需要耐心！一起唸唸看：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Water the flowers gently.（輕輕幫花朵澆水。）",
        "en": "Water the flowers gently."
      }
    ]
  },
  {
    "id": "sb_edu_06",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "你知道嗎？有些花朵到了晚上會把花瓣合起來，好像在睡覺一樣，等早上太陽出來才會慢慢打開喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "花朵也有自己的作息時間呢！這句英文一起學：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Good morning, little flowers!（早安，小花朵們！）",
        "en": "Good morning, little flowers!"
      }
    ]
  },
  {
    "id": "sb_edu_07",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "生活小知識：蔬果有紅、黃、綠、紫等不同顏色，每天均衡吃各種顏色的蔬果，身體才會更有活力喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "吃得營養又健康，天天都精神飽滿！一起唸這句英文：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Fruits and veggies are good for you!（水果和蔬菜對你很有益！）",
        "en": "Fruits and veggies are good for you!"
      }
    ]
  },
  {
    "id": "sb_edu_08",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "你知道嗎？在野餐或吃點心之前，用肥皂仔細把手洗乾淨，可以趕走看不見的小細菌，吃得更安心喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "養成洗手好習慣超重要！點點喇叭聽聽這句英文：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Wash your hands before eating!（吃東西前要先洗手！）",
        "en": "Wash your hands before eating!"
      }
    ]
  },
  {
    "id": "cl_edu_01",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "生活小知識：天上的雲其實不是棉花糖，而是由無數個超級小的「小水滴」和「小冰晶」聚在一起變成的喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "原來白雲是水寶寶變的魔術！這句英文一起聽聽看：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "The clouds are white and soft.（雲朵又白又軟。）",
        "en": "The clouds are white and soft."
      }
    ]
  },
  {
    "id": "cl_edu_02",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "你知道彩虹為什麼總是在雨過天晴時出現嗎？因為太陽光穿過空氣中的小水滴，折射出七種漂亮的顏色！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "雨後看到彩虹真的好幸運！一起唸出這句英文吧：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Look! A rainbow in the sky!（看！天空有一道彩虹！）",
        "en": "Look! A rainbow in the sky!"
      }
    ]
  },
  {
    "id": "cl_edu_03",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "生活小知識：月亮其實自己不會發光喔！我們晚上看到亮晶晶的月光，是因為月亮像鏡子一樣反射了太陽的光芒！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "晚上的星空藏著好多科學小奧秘！睡前可以說這句英文：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Good night, sweet dreams!（晚安，祝你好夢！）",
        "en": "Good night, sweet dreams!"
      }
    ]
  },
  {
    "id": "cl_edu_04",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "為什麼閃電和打雷同時發生，我們卻總是先看到閃電、才聽到雷聲呢？因為「光」跑得比「聲音」快很多喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "又學到一個超棒的科學知識了！為自己拍拍手：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "You are so smart!（你真聰明！）",
        "en": "You are so smart!"
      }
    ]
  },
  {
    "id": "cl_edu_05",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "生活小知識：風其實是空氣在流動喔！有時候輕輕吹像微風，有時候跑得快一點，就能把蒲公英種子帶到遠方！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "感受微風吹過臉頰的感覺，一起唸這句英文：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "The wind is blowing gently.（微風輕輕吹拂。）",
        "en": "The wind is blowing gently."
      }
    ]
  },
  {
    "id": "cl_edu_06",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "你知道嗎？太陽其實是一顆非常巨大的恆星，地球繞著它轉一圈剛好是一年，讓四季輪流出現喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "宇宙的運行真是太奇妙了！這句英文一起說說看：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "I love exploring the sky!（我喜歡探索天空！）",
        "en": "I love exploring the sky!"
      }
    ]
  },
  {
    "id": "cl_edu_07",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "生活小知識：地球外面包著一層厚厚的「大氣層」，就像一件隱形的保護外套，幫我們擋住太空中的小碎石和強光喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "地球就像一個溫暖的家！一起唸出這句英文吧：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "We love our beautiful Earth!（我們愛我們美麗的地球！）",
        "en": "We love our beautiful Earth!"
      }
    ]
  },
  {
    "id": "cl_edu_08",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "你知道嗎？早晨草地或葉子上亮晶晶的小「露水」，是晚上空氣變涼時，空氣裡的水蒸氣凝結變成的喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "大自然的水循環真是太奇妙了！這句英文一起學起來：",
        "en": ""
      },
      {
        "slot": "any3",
        "text": "Nature is full of wonders!（大自然充滿了奇蹟！）",
        "en": "Nature is full of wonders!"
      }
    ]
  },
  {
    "id": "th_extra_01",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "下午的陽光灑在樹屋地板上，光影跳起舞來了！",
        "en": "Sunny afternoon!"
      },
      {
        "slot": "any2",
        "text": "我們一起把小墊子排成一圈，聽森林微風說故事吧！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_extra_02",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "今天在樹屋門口發現一朵小小的黃色野花，好精神喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "我們好好照顧它，讓樹洞周圍越來越熱鬧！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_extra_03",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "把今天收集的松果和樹葉分類放好，桌面變得很整齊！",
        "en": "Tidy and neat!"
      },
      {
        "slot": "any2",
        "text": "等小主人回來，就能一眼看到我們的小收藏了！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_extra_04",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "樹梢上的小鳥好像在跟我們打招呼，啾啾叫得好開心！",
        "en": "Tweet, tweet!"
      },
      {
        "slot": "any2",
        "text": "我們也揮揮手回應牠，祝牠今天飛得自由自在！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_extra_05",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "在樹洞裡畫一本「快樂冒險小冊子」，記錄每一天的微笑！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "翻開每一頁都是滿滿的溫暖回憶呢！",
        "en": ""
      }
    ]
  },
  {
    "id": "th_extra_06",
    "base": "base_treehouse",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "傍晚的森林好安靜好溫柔，我們一起準備收心休息囉。",
        "en": "Peaceful evening."
      },
      {
        "slot": "any2",
        "text": "明天也要帶著好奇心，一起快樂探索新事物喔！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_extra_01",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "草莓花園裡的微風帶著甜甜果香，連走路都輕飄飄的！",
        "en": "Sweet breeze!"
      },
      {
        "slot": "any2",
        "text": "我們一起坐在花叢邊，分享今天的好心情吧！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_extra_02",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "快看這顆草莓的葉子像小皇冠一樣，好特別喔！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "一定是每天吸收充足陽光和露水才長得這麼漂亮！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_extra_03",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "我們用小杯子裝滿清涼的果汁，替大家補充水分！",
        "en": "Drink some water!"
      },
      {
        "slot": "any2",
        "text": "喝完水精神更好，等一下繼續開心地玩！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_extra_04",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "小蝴蝶在花朵之間飛來飛去，好像在跳華爾滋一樣！",
        "en": "Dance with me!"
      },
      {
        "slot": "any2",
        "text": "我們也輕輕轉一圈，享受花園裡的美好時光！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_extra_05",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "幫野餐籃蓋上漂亮的格子布，點心都被照顧得好好的！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "等小主人一起來野餐時，就能馬上享用囉！",
        "en": ""
      }
    ]
  },
  {
    "id": "sb_extra_06",
    "base": "base_garden",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "今天的草莓花園充滿笑聲，每朵花都開得更燦爛了！",
        "en": "Happy garden!"
      },
      {
        "slot": "any2",
        "text": "把這份甜甜的快樂，一起送給正在努力的小主人！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_extra_01",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "雲端浮島的微風輕輕吹過，好像在幫我們搧涼風呢！",
        "en": "Cloud breeze!"
      },
      {
        "slot": "any2",
        "text": "躺在軟綿綿的雲朵上，看著天空發呆也好舒服！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_extra_02",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "我們一起數數看，遠方有幾朵像小羊一樣的雲朵？",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "一朵、兩朵、三朵……好像一群溫柔的小白羊在散步！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_extra_03",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "把小星星貼紙貼在雲朵欄杆上，晚上看起來更閃亮了！",
        "en": "Shiny stars!"
      },
      {
        "slot": "any2",
        "text": "每一顆小星星都代表一個溫柔的祝福喔！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_extra_04",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "今天的天空畫布好美，雲朵們排成一道溫柔的波浪！",
        "en": ""
      },
      {
        "slot": "any2",
        "text": "好像在天空大海裡乘風破浪一樣，太有趣了！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_extra_05",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "在雲端浮島做幾個深呼吸，把煩惱都交給風帶走吧！",
        "en": "Breathe in, smile!"
      },
      {
        "slot": "any2",
        "text": "呼——吸——現在心裡變得好輕盈好快樂！",
        "en": ""
      }
    ]
  },
  {
    "id": "cl_extra_06",
    "base": "base_cloud",
    "require": [],
    "lines": [
      {
        "slot": "any1",
        "text": "夜空慢慢亮起星光，雲端浮島變成最溫柔的星空小站！",
        "en": "Starry sky!"
      },
      {
        "slot": "any2",
        "text": "陪著小主人一起充電休息，明天再出發去冒險吧！",
        "en": ""
      }
    ]
  }
];


function getBuddyNativeFace(buddyOrUid) {
  let key = "";
  if (typeof buddyOrUid === "string") {
    key = buddyOrUid.replace(/^pet_/, "").replace(/^hero_/, "");
    if (SB_NATIVE_FACE[buddyOrUid] != null) return SB_NATIVE_FACE[buddyOrUid];
  } else if (buddyOrUid && typeof buddyOrUid === "object") {
    key = buddyOrUid.petId || buddyOrUid.heroId || "";
  }
  return SB_NATIVE_FACE[key] != null ? SB_NATIVE_FACE[key] : -1;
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
  overlay.className = "fixed inset-0 bg-stone-900/45 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4";
  overlay.style.zIndex = "140";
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
              ${ownedPets.map(p => renderTile(p.token, getSecretBasePetDisplayName(p.petId, p.shortName), picked === p.token)).join("")}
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
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeOverlay = () => {
    overlay.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  };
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
      progressHint = unlocked ? "已解鎖" : `友誼等級 ${bondLv}/8・寵物 ${ownedPetCount}/6`;
    } else if (def.id === "base_cloud") {
      unlocked = bondLv >= 15 && ownedPetCount >= 8;
      progressHint = unlocked ? "已解鎖" : `友誼等級 ${bondLv}/15・寵物 ${ownedPetCount}/8`;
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
        ${anyOpen ? `<span class="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 shrink-0">已開啟</span>` : ""}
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
    const cleanHeroName = hid === "purin"
      ? "布丁狗"
      : (hid === "pochacco"
          ? "帕恰狗"
          : ((state && state.cinnamonUnlocked) ? "大耳狗" : "雲朵好友"));
    buddies.push({
      uid: `hero_${hid}`,
      kind: "hero",
      heroId: hid,
      name: cleanHeroName,
      shortName: cleanHeroName,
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
      shortName: dName,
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
      const bottom = Math.round(6 + Math.random() * 42);
      const tooClose = slots.some(s => Math.hypot(s.left - left, (s.bottom - bottom) * 1.25) < 16);
      best = {
        left,
        bottom,
        z: 62 - bottom,
        scale: bottom > 32 ? 0.90 : 1.0,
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
  trainIdleTimer: null,
  aiSkitSeq: 0,
  aiSkitOpen: false,
  rafId: null,
  mode: "idle", // idle | theatre | race | train | hide
  decorMode: false,
  hideBuddies: false,
  selectedFurnId: "",
  polaroidMode: false,
  renameOpen: false,
  draftIcon: "",
  activeBaseId: "base_treehouse",
  buddies: [],
  posMap: {}, // uid -> { left, bottom, face }
  recentTheatreIds: []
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
    stage.querySelectorAll(".sb-furn-item").forEach(el => {
      el.style.opacity = "";
      el.style.visibility = "";
    });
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
          const candB = b.isFly ? Math.round(18 + Math.random() * 30) : Math.round(6 + Math.random() * 42);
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

  _sbRuntime.scheduleBuddyFn = scheduleBuddy;

  pool.forEach((b, idx) => {
    const initDelay = 600 + Math.floor(Math.random() * 4800) + idx * 140;
    scheduleBuddy(b, initDelay);
  });

  startSecretBaseChatter();
}

function _sbResetUiFlags(keepDecor = false) {
  _sbRuntime.aiSkitOpen = false;
  _sbRuntime.aiSkitBusy = false;
  _sbRuntime.hideBuddies = false;
  _sbRuntime.selectedFurnId = "";
  _sbRuntime.draftIcon = "";
  _sbRuntime.renameOpen = false;
  _sbRuntime.polaroidMode = false;
  if (!keepDecor) _sbRuntime.decorMode = false;
}

function stopSecretBaseActivities() {
  stopSecretBaseWander();
  _sbRuntime.timers.forEach(id => clearTimeout(id));
  _sbRuntime.timers = [];
  _sbRuntime.aiSkitSeq = (_sbRuntime.aiSkitSeq || 0) + 1;
  _sbRuntime.aiSkitBusy = false;
  if (_sbRuntime.trainIdleTimer) {
    clearTimeout(_sbRuntime.trainIdleTimer);
    _sbRuntime.trainIdleTimer = null;
  }
  if (_sbRuntime.rafId) {
    cancelAnimationFrame(_sbRuntime.rafId);
    _sbRuntime.rafId = null;
  }
  _sbRuntime.mode = "idle";
  const stage = document.getElementById("secret-base-stage");
  if (stage) {
    stage.querySelectorAll(".sb-fx-layer, .sb-bubble-node, .sb-race-track-fx, .sb-train-card, .sb-hide-prop, .sb-poof-cloud, .sb-micro-badge").forEach(el => el.remove());
    const chStrip = document.getElementById("sb-race-cheer-strip");
    if (chStrip) chStrip.remove();
    stage.querySelectorAll(".sb-buddy-node").forEach(el => {
      el.style.opacity = "1";
      el.style.pointerEvents = "";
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
  bub.className = "sb-bubble-node absolute bg-white border-2 border-pink-400 rounded-2xl px-2.5 py-1 text-[11px] sm:text-xs font-black text-pink-900 shadow-lg max-w-[68%] leading-snug transition-opacity duration-300";
  bub.style.zIndex = "72";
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
  const cleanEn = String(speakEnText || "").trim();
  const hasEnInText = cleanEn && String(rawText || "").toLowerCase().includes(cleanEn.replace(/[.!?…]+$/, "").toLowerCase());
  bub.innerHTML = cleanEn
    ? `<span class="inline-flex items-center gap-1 flex-wrap"><span>${bodyHtml}</span><button type="button" data-sb-speak="${_sbEsc(cleanEn)}" class="sb-speak-btn inline-flex items-center justify-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10.5px] font-black shrink-0" title="聽英文發音">${_sbIcon("🔊", "w-3.5 h-3.5 object-contain")}${hasEnInText ? "" : `<span>${_sbEsc(cleanEn)}</span>`}</button></span>`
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
  const cleanEn = String(speakEnText || "").trim();
  const hasEnInText = cleanEn && String(text || "").toLowerCase().includes(cleanEn.replace(/[.!?…]+$/, "").toLowerCase());
  const speakBtn = cleanEn
    ? `<button type="button" id="btn-sb-top-speak" class="inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-[11px] font-black ml-1 shrink-0" title="聽英文發音">${_sbIcon("🔊", "w-3.5 h-3.5 object-contain")}${hasEnInText ? "" : `<span>${_sbEsc(cleanEn)}</span>`}</button>`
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
  banner.className = `absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-2xl border-2 shadow-md text-[11px] sm:text-xs font-black max-w-[94%] text-center leading-snug break-words ${accentCls}`;
  banner.style.zIndex = "74";
  banner.style.backgroundColor = "#ffffff";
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

// ---------- Activity 1: 💬 萌寵小劇場 (89 Scripts + 20-ID Dedup + Dynamic Pet Nicknames) ----------
function startSecretBaseTheatre() {
  const buddies = _sbRuntime.buddies || [];
  if (buddies.length < 2) return;
  stopSecretBaseActivities();
  _sbRuntime.mode = "theatre";
  if (typeof SFX !== "undefined") SFX.click();
  const baseId = _sbRuntime.activeBaseId;

  const findBuddyByKey = (key) => buddies.find(b => b.uid === key || b.petId === key);
  const eligible = SECRET_BASE_THEATRE_SCRIPTS.filter(sc => {
    if (sc.base !== baseId && sc.base !== "any") return false;
    const reqs = Array.isArray(sc.require) ? sc.require : [];
    return reqs.every(rk => !!findBuddyByKey(rk));
  });
  if (!eligible.length) {
    resumeCozySecretBase();
    return;
  }

  const recent = Array.isArray(_sbRuntime.recentTheatreIds) ? _sbRuntime.recentTheatreIds : [];
  const fresh = eligible.filter(sc => !recent.includes(sc.id));
  const pool = fresh.length ? fresh : eligible;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  recent.push(chosen.id);
  while (recent.length > 20) recent.shift();
  _sbRuntime.recentTheatreIds = recent;

  // Bind required slots first, then assign any1/any2/any3 to distinct shuffled remaining buddies
  const slotMap = {};
  const usedUids = new Set();
  (chosen.require || []).forEach(rk => {
    const b = findBuddyByKey(rk);
    if (b) {
      slotMap[rk] = b;
      usedUids.add(b.uid);
    }
  });
  const remaining = buddies.filter(b => !usedUids.has(b.uid)).sort(() => Math.random() - 0.5);
  const fallbackPool = buddies.slice().sort(() => Math.random() - 0.5);
  ["any1", "any2", "any3"].forEach((ak, idx) => {
    slotMap[ak] = remaining[idx] || fallbackPool[idx % fallbackPool.length];
  });

  const resolvedLines = (chosen.lines || []).map(ln => {
    const speaker = slotMap[ln.slot] || findBuddyByKey(ln.slot) || buddies[0];
    return {
      who: speaker,
      text: resolveSecretBaseText(ln.text || ""),
      en: ln.en || ""
    };
  });

  playSecretBaseTheatreLines_(resolvedLines);
}

function playSecretBaseTheatreLines_(resolvedLines) {
  if (!Array.isArray(resolvedLines) || !resolvedLines.length) {
    resumeCozySecretBase();
    return;
  }
  resolvedLines.forEach((line, idx) => {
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
    }, idx * 3500 + 180);
  });

  _sbLater(() => {
    if (_sbRuntime.mode === "theatre") {
      const stage = document.getElementById("secret-base-stage");
      if (stage) stage.querySelectorAll(".sb-buddy-node").forEach(n => n.classList.remove("sb-hop-fast", "sb-speaker-glow"));
      resumeCozySecretBase();
    }
  }, resolvedLines.length * 3500 + 2300);
}

const SB_AI_SKIT_DAILY_CAP = 3;
const SB_AI_SKIT_DAILY_KEY = "sanrio_rpg_sb_ai_skit_daily_v1";
const SECRET_BASE_AI_THEMES = [
  { id: "rainy",    icon: "🌧️", label: "下雨天" },
  { id: "teatime",  icon: "🍰", label: "下午茶" },
  { id: "camp",     icon: "🏕️", label: "去露營" },
  { id: "bedtime",  icon: "🌙", label: "睡前聊天" },
  { id: "party",    icon: "🎉", label: "開派對" },
  { id: "beach",    icon: "🏖️", label: "去海邊" },
  { id: "treasure", icon: "🗺️", label: "找寶藏" },
  { id: "cheer",    icon: "💖", label: "誇誇主人" }
];

function _sbGetAiSkitDailyUsed() {
  const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  try {
    const raw = localStorage.getItem(SB_AI_SKIT_DAILY_KEY);
    if (!raw) return 0;
    const obj = JSON.parse(raw);
    if (obj && obj.date === today) return Math.max(0, Number(obj.count) || 0);
  } catch (_) {}
  return 0;
}

function _sbGetAiSkitDailyCap() {
  return (typeof getCloudAiQuotaCap === "function") ? getCloudAiQuotaCap(SB_AI_SKIT_DAILY_CAP) : SB_AI_SKIT_DAILY_CAP;
}

function _sbMarkAiSkitDailyUsed() {
  const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  const next = _sbGetAiSkitDailyUsed() + 1;
  try {
    localStorage.setItem(SB_AI_SKIT_DAILY_KEY, JSON.stringify({ date: today, count: next }));
  } catch (_) {}
  const remEl = document.getElementById("sb-ai-skit-rem-badge");
  if (remEl) {
    const cap = _sbGetAiSkitDailyCap();
    const rem = Math.max(0, cap - next);
    remEl.textContent = rem > 0 ? `今日剩 ${rem}/${cap}` : "今日點菜已滿";
  }
  return next;
}

function _sbCanUseAiSkit() {
  if (typeof isCloudAiAllowed === "function") return !!isCloudAiAllowed();
  return !!(typeof cloudSession === "object" && cloudSession && cloudSession.apiUrl && cloudSession.familyKey && cloudSession.aiAllowed !== false);
}

function startSecretBaseAiStickerSkit(themeId) {
  if (_sbRuntime.aiSkitBusy) return;
  const theme = SECRET_BASE_AI_THEMES.find(t => t.id === themeId);
  if (!theme) return;
  const buddies = _sbRuntime.buddies || [];
  if (buddies.length < 2) return;

  // Close drawer locally without full modal rebuild
  const drawer = document.getElementById("sb-ai-skit-drawer");
  if (drawer) drawer.classList.add("hidden");
  _sbRuntime.aiSkitOpen = false;

  if (!_sbCanUseAiSkit() || (typeof navigator !== "undefined" && navigator.onLine === false)) {
    startSecretBaseTheatre();
    setSecretBaseBanner("✨ 目前離線或未連雲端，先演一齣基地小劇場給你聽喔！", "bg-white border-amber-300 text-amber-900");
    return;
  }

  const aiCap = _sbGetAiSkitDailyCap();
  const used = _sbGetAiSkitDailyUsed();
  if (used >= aiCap) {
    startSecretBaseTheatre();
    setSecretBaseBanner(`✨ 今日點菜 ${aiCap} 次已演完，先看免費基地小劇場喔！`, "bg-white border-pink-300 text-pink-800");
    return;
  }

  stopSecretBaseActivities();
  _sbRuntime.mode = "theatre";
  _sbRuntime.aiSkitBusy = true;
  const mySeq = (_sbRuntime.aiSkitSeq = (_sbRuntime.aiSkitSeq || 0) + 1);
  if (typeof SFX !== "undefined") SFX.click();

  const disp = getSecretBaseDisplay(_sbRuntime.activeBaseId);
  const cast = buddies.slice().sort(() => Math.random() - 0.5).slice(0, Math.min(3, buddies.length));
  setSecretBaseBanner(`${theme.icon} 小夥伴正在排練「${theme.label}」專屬小劇場…`, "bg-white border-[#C8B2EE] text-[#4A2E7A]");

  fetch(cloudSession.apiUrl, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      action: "secretBaseSkit",
      familyKey: cloudSession.familyKey || "",
      grade: (typeof CLOUD_GRADE === "string" && CLOUD_GRADE) ? CLOUD_GRADE : "G4",
      baseName: disp.name,
      themeId: theme.id,
      cinnamonUnlocked: !!(typeof state === "object" && state && state.cinnamonUnlocked),
      cast: cast.map(b => ({ id: b.petId || b.heroId || b.uid, name: b.name }))
    })
  })
    .then(r => (r && r.ok) ? r.json() : null)
    .then(data => {
      if (_sbRuntime.aiSkitSeq === mySeq) _sbRuntime.aiSkitBusy = false;
      if (_sbRuntime.mode !== "theatre" || _sbRuntime.aiSkitSeq !== mySeq) return;
      if (!data || !data.ok || !Array.isArray(data.lines) || data.lines.length < 2) {
        startSecretBaseTheatre();
        setSecretBaseBanner("✨ 靈感小精靈去打盹了，先演一齣基地經典小劇場！", "bg-white border-amber-300 text-amber-900");
        return;
      }
      _sbMarkAiSkitDailyUsed();
      setSecretBaseBanner(`${theme.icon} 主題點菜開演：${theme.label}`, "bg-white border-[#DF99B6] text-[#7A1F42]");
      const resolvedLines = data.lines.map((ln, idx) => {
        const spk = cast[Number(ln.idx)] || cast[idx % cast.length] || buddies[0];
        return {
          who: spk,
          text: resolveSecretBaseText(String(ln.text || "")),
          en: String(ln.en || "").trim()
        };
      });
      playSecretBaseTheatreLines_(resolvedLines);
    })
    .catch(() => {
      if (_sbRuntime.aiSkitSeq === mySeq) _sbRuntime.aiSkitBusy = false;
      if (_sbRuntime.mode !== "theatre" || _sbRuntime.aiSkitSeq !== mySeq) return;
      startSecretBaseTheatre();
      setSecretBaseBanner("✨ 連線忙碌中，先演一齣基地經典小劇場喔！", "bg-white border-amber-300 text-amber-900");
    });
}

// ---------- Activity 2: 🏁 萌寵大賽跑 (1~3 Random Boosts + Bottom Cheer Strip) ----------
function startSecretBaseRace() {
  const stage = document.getElementById("secret-base-stage");
  const buddies = _sbRuntime.buddies || [];
  if (!stage || !buddies.length) return;
  stopSecretBaseActivities();
  _sbRuntime.mode = "race";
  if (typeof SFX !== "undefined") SFX.click();
  const racerCount = Math.min(4, buddies.length);
  const shuffled = [...buddies].sort(() => Math.random() - 0.5);
  const racers = shuffled.slice(0, racerCount);
  const spectators = shuffled.slice(racerCount);

  stage.querySelectorAll(".sb-furn-item").forEach(el => {
    el.style.opacity = "0";
    el.style.visibility = "hidden";
  });

  const trackFx = document.createElement("div");
  trackFx.className = "sb-race-track-fx absolute inset-0 pointer-events-none";
  trackFx.style.zIndex = "16";
  trackFx.innerHTML = `
    <div class="absolute left-[10%] bottom-[11%] h-[38%] w-2.5 rounded-full opacity-90" style="background:repeating-linear-gradient(180deg,#fff 0 6px,#f472b6 6px 12px);border:1px solid rgba(236,72,153,0.45);"></div>
    <div class="absolute left-[5.5%] bottom-[51%] px-2 py-0.5 rounded-full bg-white border border-pink-300 text-[10px] font-black text-pink-700 shadow-xs inline-flex items-center gap-0.5">${_sbIcon("🏁", "w-3.5 h-3.5 object-contain")}<span>終點</span></div>
  `;
  stage.appendChild(trackFx);

  const laneBottoms = racerCount <= 3 ? [16, 28, 40] : [13, 23, 33, 43];

  setSecretBaseBanner("✨ 場地清空囉，準備開跑！", "bg-white border-amber-300 text-amber-900");
  let maxWalkMs = 1800;
  const racerState = racers.map((r, i) => {
    const b = laneBottoms[i];
    const el = stage.querySelector(`[data-sb-uid="${r.uid}"]`);
    const dur = walkBuddyTo(r.uid, 82, b, {
      delayMs: i * 110,
      minMs: 1300,
      maxMs: 2400,
      speedFactor: 46,
      zIndex: 60 - Math.round(b),
      endFace: -1
    });
    if (dur > maxWalkMs) maxWalkMs = dur;
    return {
      buddy: r,
      el,
      laneBottom: b,
      x: 82,
      baseSpeed: 4.0 + Math.random() * 1.15,
      pausedUntil: 0,
      boostUntil: 0,
      cheerUntil: 0
    };
  });

  const topSpectators = [];
  const bottomSpectators = [];
  spectators.forEach((sp, i) => {
    const isTop = i % 2 === 0;
    const idxInRow = Math.floor(i / 2);
    const leftPos = Math.min(78, 18 + idxInRow * 19);
    const targetB = isTop ? 53 : 2;
    const dur = walkBuddyTo(sp.uid, leftPos, targetB, {
      delayMs: (i + 1) * 90,
      minMs: 1200,
      maxMs: 2200,
      speedFactor: 46,
      zIndex: isTop ? 14 : 62,
      endFace: 1
    });
    if (dur > maxWalkMs) maxWalkMs = dur;
    if (isTop) topSpectators.push(sp);
    else bottomSpectators.push(sp);
  });

  // Build non-intrusive cheer strip right below stage (top edge flush with stage bottom)
  let cheerStrip = document.getElementById("sb-race-cheer-strip");
  if (!cheerStrip) {
    cheerStrip = document.createElement("div");
    cheerStrip.id = "sb-race-cheer-strip";
    stage.insertAdjacentElement("afterend", cheerStrip);
  }
  cheerStrip.className = "mt-0 px-2.5 py-2 rounded-b-2xl bg-gradient-to-r from-[#FFF9EB] via-[#FFF2F7] to-[#EEF8FF] border-x-2 border-b-2 border-pink-300 space-y-1.5 shadow-2xs";
  cheerStrip.innerHTML = `
    <div class="text-center text-sm sm:text-base font-black text-pink-800 flex items-center justify-center gap-1">${_sbWc("📣 點頭像加油！", "w-5 h-5 inline-block object-contain align-[-3px] mr-0.5")}</div>
    <div class="grid grid-cols-2 gap-2">
      ${racerState.map((rs, ri) => `
        <button type="button" data-cheer-ri="${ri}" class="sb-cheer-btn sanrio-btn p-2 rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-300 flex flex-col items-center justify-center gap-1 shadow-2xs active:scale-95 transition-transform" title="幫${_sbEsc(rs.buddy.shortName)}加油！">
          ${getBuddyAvatarHtml(rs.buddy, "w-11 h-11 sm:w-12 sm:h-12 shrink-0")}
          <span class="text-xs sm:text-sm font-black text-stone-800 whitespace-nowrap">${_sbEsc(rs.buddy.shortName)}</span>
        </button>
      `).join("")}
    </div>
  `;

  cheerStrip.querySelectorAll(".sb-cheer-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (_sbRuntime.mode !== "race") return;
      const ri = Number(btn.getAttribute("data-cheer-ri"));
      const target = racerState[ri];
      if (!target) return;
      if (typeof SFX !== "undefined") SFX.click();
      target.cheerUntil = performance.now() + 1850;
      const cheerCalls = [
        `小主人幫 ${target.buddy.shortName} 加油！衝呀～`,
        `小主人幫 ${target.buddy.shortName} 加油！Go, go, go!`,
        `小主人幫 ${target.buddy.shortName} 加油！最棒囉！`
      ];
      const msg = cheerCalls[Math.floor(Math.random() * cheerCalls.length)];
      showSecretBaseTopBubble(target.buddy.shortName, msg, "");
      if (target.el) {
        target.el.classList.add("sb-hop-fast");
        _sbLater(() => target.el && target.el.classList.remove("sb-hop-fast"), 700);
        const hr = document.createElement("span");
        hr.className = "sb-micro-badge";
        hr.innerHTML = _sbIcon("💖", "w-5 h-5 object-contain");
        target.el.appendChild(hr);
        _sbLater(() => hr.remove(), 1400);
      }
    });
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

  // Plan 1~3 random mid-race boost triggers (weighted slightly toward trailing runners)
  const boostCount = 1 + Math.floor(Math.random() * 3); // 1, 2, or 3
  const boostTimes = [4.5, 7.6, 10.6].slice(0, boostCount).map(t => t + (Math.random() * 0.9 - 0.45));
  let boostIdx = 0;

  const pickWeightedRacer = () => {
    // Larger x means further from finish (x=11), i.e., currently trailing
    const ranked = [...racerState].sort((a, b) => b.x - a.x);
    const weights = ranked.map((_, idx) => Math.max(1, (ranked.length - idx) * 2.2));
    const total = weights.reduce((s, w) => s + w, 0);
    let r = Math.random() * total;
    for (let i = 0; i < ranked.length; i++) {
      r -= weights[i];
      if (r <= 0) return ranked[i];
    }
    return ranked[0];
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
    setSecretBaseBanner(`🚀 GO! 賽跑開始（本場 ${boostCount} 次加速帶）`, "bg-[#FFF3CC] border-amber-400 text-amber-950");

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
    let cheer2Done = false;
    let finished = false;
    const finishX = 11;

    const tick = (now) => {
      if (_sbRuntime.mode !== "race" || finished) return;
      const dt = Math.min(0.06, (now - lastTs) / 1000);
      lastTs = now;
      const elapsed = (now - startTs) / 1000;

      if (!funnyDone && elapsed >= 3.2) {
        funnyDone = true;
        const victim = racerState[Math.floor(Math.random() * racerState.length)];
        victim.pausedUntil = now + 1150;
        const funnyLines = ["哎呀！停下來聞小花一下～", "等等！差點被蝴蝶吸引走了！", "哇！跳起來閃過小草葉！"];
        showSecretBaseBubble(victim.buddy.uid, funnyLines[Math.floor(Math.random() * funnyLines.length)], 2000);
      }

      if (!cheer2Done && elapsed >= 6.2 && spectators.length) {
        cheer2Done = true;
        const sp = spectators[Math.floor(Math.random() * spectators.length)];
        showSpectatorCheer(sp, cheers[(Math.floor(Math.random() * cheers.length) + 1) % cheers.length]);
      }

      if (boostIdx < boostTimes.length && elapsed >= boostTimes[boostIdx]) {
        boostIdx += 1;
        const chosenRacer = pickWeightedRacer();
        if (chosenRacer && chosenRacer.x > finishX + 6) {
          chosenRacer.boostUntil = now + 1850;
          if (chosenRacer.el) chosenRacer.el.classList.add("sb-boost-glow");
          const padX = Math.max(18, Math.min(76, chosenRacer.x - 6));
          const pad = document.createElement("div");
          pad.className = "sb-fx-layer absolute px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-pink-200 border border-amber-400 text-[10px] font-black text-amber-950 shadow animate-bounce pointer-events-none inline-flex items-center gap-0.5";
          pad.style.zIndex = "19";
          pad.style.left = `${padX}%`;
          pad.style.bottom = `${chosenRacer.laneBottom}%`;
          pad.innerHTML = `${_sbIcon("🌟", "w-3.5 h-3.5 object-contain")}<span>星星加速帶!</span>`;
          stage.appendChild(pad);
          _sbLater(() => pad.remove(), 1850);
          setSecretBaseBanner(`🌟 第 ${boostIdx}/${boostCount} 次加速帶！${chosenRacer.buddy.shortName} 衝刺！`, "bg-[#FFF3CC] border-amber-400 text-amber-950");
          showSecretBaseBubble(chosenRacer.buddy.uid, "Star Boost! 衝呀！", 1800);
        }
      }

      let winner = null;
      racerState.forEach(rs => {
        let spd = rs.baseSpeed + Math.sin(elapsed * 2.1 + rs.laneBottom) * 0.6;
        if (now < rs.pausedUntil) spd = 0.5;
        else if (now < rs.boostUntil) spd = 10.6;
        else if (rs.el) rs.el.classList.remove("sb-boost-glow");

        if (now < rs.cheerUntil) spd += 1.45;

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

// ---------- Activity 3: 🚂 英文接龍小火車 (Major->G1 Pool + Last 2 Relaxed + 5~8 Cars) ----------
function buildEnglishWordChain(targetLen = 6) {
  const gradeOrder = ["G1", "G2", "G3", "G4", "G5", "G6"];
  const majorCode = (typeof state !== "undefined" && state && state.majorGrade)
    ? state.majorGrade
    : ((typeof CLOUD_GRADE !== "undefined" && CLOUD_GRADE) ? CLOUD_GRADE : "G4");
  const curCode = (typeof CLOUD_GRADE !== "undefined" && CLOUD_GRADE) ? CLOUD_GRADE : majorCode;
  const startIdx = Math.max(0, gradeOrder.indexOf(majorCode));
  const majorDownOrder = gradeOrder.slice(0, startIdx + 1).reverse();

  const bankMap = {
    G1: typeof SPELL_BANK_G1 !== "undefined" ? SPELL_BANK_G1 : [],
    G2: typeof SPELL_BANK_G2 !== "undefined" ? SPELL_BANK_G2 : [],
    G3: typeof SPELL_BANK_G3 !== "undefined" ? SPELL_BANK_G3 : [],
    G4: typeof SPELL_BANK_G4 !== "undefined" ? SPELL_BANK_G4 : [],
    G5: typeof SPELL_BANK_G5 !== "undefined" ? SPELL_BANK_G5 : [],
    G6: typeof SPELL_BANK_G6 !== "undefined" ? SPELL_BANK_G6 : []
  };

  const isCleanWord = (it) => {
    if (!it || !it.w) return false;
    const wStr = String(it.w).trim();
    return /^[A-Za-z]{2,14}$/.test(wStr);
  };

  const dedup = (arr) => {
    const seen = new Set();
    return arr.filter(it => {
      const k = String(it.w).trim().toUpperCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  };

  const curPool = dedup((bankMap[curCode] || []).filter(isCleanWord));
  const majorDownPool = dedup(majorDownOrder.flatMap(g => (bankMap[g] || []).filter(isCleanWord)));
  const allPool = dedup(Object.values(bankMap).flat().filter(isCleanWord));
  const primaryPool = majorDownPool.length ? majorDownPool : (curPool.length ? curPool : allPool);
  const fullPool = allPool.length ? allPool : [
    { w: "APPLE", zh: "蘋果" }, { w: "ELEPHANT", zh: "大象" }, { w: "TIGER", zh: "老虎" },
    { w: "RABBIT", zh: "兔子" }, { w: "TRAIN", zh: "火車" }, { w: "NOSE", zh: "鼻子" },
    { w: "EAGLE", zh: "老鷹" }, { w: "SUN", zh: "太陽" }
  ];

  const starts = (curPool.length ? curPool : primaryPool).slice().sort(() => Math.random() - 0.5);
  let bestChain = [];

  for (let attempt = 0; attempt < Math.min(36, Math.max(1, starts.length)); attempt++) {
    const first = starts[attempt] || fullPool[0];
    const chain = [{ ...first, linked: true }];
    const used = new Set([String(first.w).toUpperCase()]);

    for (let step = 1; step < targetLen; step++) {
      const isTailRelaxed = step >= Math.max(1, targetLen - 2);
      const prev = chain[chain.length - 1].w.toUpperCase();
      const needChar = prev[prev.length - 1];

      let cands = primaryPool.filter(it => !used.has(it.w.toUpperCase()) && it.w.toUpperCase().startsWith(needChar));
      if (!cands.length) {
        cands = fullPool.filter(it => !used.has(it.w.toUpperCase()) && it.w.toUpperCase().startsWith(needChar));
      }

      if (cands.length) {
        const pick = cands[Math.floor(Math.random() * cands.length)];
        chain.push({ ...pick, linked: true });
        used.add(pick.w.toUpperCase());
      } else if (isTailRelaxed) {
        // Last 2 cars allowed to pull unlinked word from major-downward or full pool
        const relaxPool = primaryPool.filter(it => !used.has(it.w.toUpperCase()));
        const relaxFallback = relaxPool.length ? relaxPool : fullPool.filter(it => !used.has(it.w.toUpperCase()));
        if (!relaxFallback.length) break;
        const pick = relaxFallback[Math.floor(Math.random() * relaxFallback.length)];
        chain.push({ ...pick, linked: false });
        used.add(pick.w.toUpperCase());
      } else {
        // Dead-end before tail window: break to try next starting word
        break;
      }
    }

    if (chain.length > bestChain.length) bestChain = chain;
    if (bestChain.length >= targetLen) break;
  }

  if (bestChain.length < targetLen) {
    const usedFinal = new Set(bestChain.map(it => String(it.w || "").toUpperCase()));
    while (bestChain.length < targetLen) {
      const relaxPool = primaryPool.filter(it => !usedFinal.has(it.w.toUpperCase()));
      const relaxFallback = relaxPool.length ? relaxPool : fullPool.filter(it => !usedFinal.has(it.w.toUpperCase()));
      if (!relaxFallback.length) break;
      const pick = relaxFallback[Math.floor(Math.random() * relaxFallback.length)];
      bestChain.push({ ...pick, linked: false });
      usedFinal.add(pick.w.toUpperCase());
    }
  }

  return bestChain;
}

function startSecretBaseWordTrain() {
  const stage = document.getElementById("secret-base-stage");
  const buddies = _sbRuntime.buddies || [];
  if (!stage || !buddies.length) return;
  stopSecretBaseActivities();
  _sbRuntime.mode = "train";
  if (typeof SFX !== "undefined") SFX.click();
  const maxByBuddies = Math.min(8, Math.max(5, buddies.length));
  const desiredLen = 5 + Math.floor(Math.random() * 4); // 5~8 cars
  const chain = buildEnglishWordChain(Math.min(8, desiredLen));
  const actualLen = Math.min(chain.length, maxByBuddies);
  const trainChain = chain.slice(0, actualLen);

  // Assign train cars to buddies (cycle if needed, though buddies typically has 6~11 members)
  const trainBuddies = [];
  for (let i = 0; i < actualLen; i++) {
    trainBuddies.push(buddies[i % buddies.length]);
  }
  const trainUidSet = new Set(trainBuddies.map(b => b.uid));
  const spectators = buddies.filter(b => !trainUidSet.has(b.uid));

  stage.querySelectorAll(".sb-furn-item").forEach(el => {
    el.style.opacity = "0";
    el.style.visibility = "hidden";
  });

  const cx = 44, cy = 27, rx = 31, ry = 15.5;
  const angleStep = actualLen >= 7 ? 0.56 : (actualLen === 6 ? 0.64 : 0.72);
  const startTheta = Math.PI * 0.85;

  const majorLbl = (typeof state !== "undefined" && state && state.majorGrade)
    ? state.majorGrade.replace("G", "") + "年級↓"
    : "全學年";
  setSecretBaseBanner(`🚂 場地清空囉，小火車準備出發！（${actualLen} 節・${majorLbl}）`, "bg-white border-amber-300 text-amber-950");

  let maxLineUpMs = 2000;
  trainBuddies.forEach((b, i) => {
    const th = startTheta - i * angleStep;
    const tx = Math.max(10, Math.min(76, cx + rx * Math.cos(th)));
    const ty = Math.max(7, Math.min(46, cy + ry * Math.sin(th)));
    const dur = walkBuddyTo(b.uid, tx, ty, {
      delayMs: i * 95,
      minMs: 1400,
      maxMs: 2400,
      speedFactor: 48,
      zIndex: 54 - Math.round(ty)
    });
    if (dur > maxLineUpMs) maxLineUpMs = dur;
  });
  spectators.forEach((sp, i) => {
    walkBuddyTo(sp.uid, 16 + (i % 4) * 16, 54, {
      delayMs: i * 80,
      minMs: 1200,
      maxMs: 2000,
      speedFactor: 46,
      zIndex: 14,
      endFace: 1
    });
  });

  _sbLater(() => {
    if (_sbRuntime.mode !== "train") return;
    if (typeof SFX !== "undefined") SFX.win();
    setSecretBaseBanner(`🚂 接龍火車開動！（共 ${actualLen} 節）`, "bg-[#FFF7E2] border-amber-400 text-amber-950");

    const els = trainBuddies.map(b => stage.querySelector(`[data-sb-uid="${b.uid}"]`));
    els.forEach(el => {
      if (el) {
        el.style.transition = "none";
        el.classList.add("sb-walking");
      }
    });

    const loopStart = performance.now();
    const speedRad = 0.24;
    const calledWords = [];
    let trainFinished = false;
    const scheduleTrainIdleExit = () => {
      if (_sbRuntime.trainIdleTimer) {
        clearTimeout(_sbRuntime.trainIdleTimer);
        _sbRuntime.trainIdleTimer = null;
      }
      if (_sbRuntime.mode !== "train" || !trainFinished) return;
      _sbRuntime.trainIdleTimer = setTimeout(() => {
        _sbRuntime.trainIdleTimer = null;
        if (_sbRuntime.mode === "train") resumeCozySecretBase();
      }, 15000);
    };

    trainChain.forEach((wordObj, idx) => {
      _sbLater(() => {
        if (_sbRuntime.mode !== "train") return;
        const el = els[idx];
        const b = trainBuddies[idx];
        if (!el || !b) return;
        const wUp = String(wordObj.w || "").toUpperCase();
        calledWords.push(wUp);

        const firstCh = wUp.slice(0, 1);
        const midCh = wUp.length > 2 ? wUp.slice(1, -1) : "";
        const lastCh = wUp.length > 1 ? wUp.slice(-1) : "";

        const card = document.createElement("button");
        card.type = "button";
        card.className = "sb-train-card absolute -top-9 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-xl bg-white hover:bg-amber-50 border-2 border-amber-400 shadow-md text-center whitespace-nowrap active:scale-95 transition-transform";
        card.style.zIndex = "72";
        card.style.backgroundColor = "#ffffff";
        card.innerHTML = `
          <div class="text-[10.5px] sm:text-xs font-black tracking-wide leading-tight">
            <span class="text-rose-600 underline decoration-2">${_sbEsc(firstCh)}</span><span class="text-stone-800">${_sbEsc(midCh)}</span><span class="text-sky-600 underline decoration-2">${_sbEsc(lastCh)}</span>
          </div>
          <div class="text-[9px] font-bold text-stone-600 leading-tight inline-flex items-center justify-center gap-0.5">${_sbEsc(wordObj.zh || "")}${_sbIcon("🔊", "w-3 h-3 object-contain")}</div>
        `;
        card.addEventListener("click", (e) => {
          e.stopPropagation();
          if (typeof speakText === "function") speakText(wordObj.w, "en-US", 0.9);
          el.classList.add("sb-hop-fast");
          _sbLater(() => el.classList.remove("sb-hop-fast"), 700);
          if (trainFinished) scheduleTrainIdleExit();
        });
        el.appendChild(card);
        el.classList.add("sb-hop-fast");
        _sbLater(() => el.classList.remove("sb-hop-fast"), 900);
        if (typeof SFX !== "undefined") SFX.click();

        // Keep top banner compact so long trains never get cut off
        const tailPreview = calledWords.length > 4
          ? `…${calledWords.slice(-4).join("→")}`
          : calledWords.join("→");
        const breakNote = wordObj.linked === false ? "（新起頭）" : "";
        setSecretBaseBanner(`🚂 ${idx + 1}/${actualLen} ${tailPreview}${breakNote}`, "bg-[#FFF7E2] border-amber-400 text-amber-950");
      }, idx * 2350 + 350);
    });

    const totalRunMs = actualLen * 2350 + 2200;
    const tickTrain = (now) => {
      if (_sbRuntime.mode !== "train") return;
      const elapsed = now - loopStart;
      const tSec = elapsed / 1000;

      trainBuddies.forEach((b, i) => {
        const el = els[i];
        if (!el) return;
        const th = startTheta + tSec * speedRad - i * angleStep;
        const x = Math.max(9, Math.min(77, cx + rx * Math.cos(th)));
        const y = Math.max(7, Math.min(46, cy + ry * Math.sin(th)));
        const vx = -rx * Math.sin(th);
        const moveDir = vx >= 0 ? 1 : -1;
        el.style.left = `${x.toFixed(2)}%`;
        el.style.bottom = `${y.toFixed(2)}%`;
        el.style.zIndex = String(56 - Math.round(y));

        // Offset card slightly inward/upward when near right edge so it stays clear
        const cardEl = el.querySelector(".sb-train-card");
        if (cardEl) {
          cardEl.style.transform = x > 64 ? "translate(-78%, -4px)" : "translate(-50%, 0)";
        }

        const flip = el.querySelector(".sb-buddy-flip");
        if (flip) flip.style.transform = `scaleX(${getBuddyScaleX(b, moveDir)})`;
      });

      if (elapsed < totalRunMs) {
        _sbRuntime.rafId = requestAnimationFrame(tickTrain);
      } else {
        trainFinished = true;
        els.forEach(el => { if (el) el.classList.remove("sb-walking"); });
        _sbRuntime.rafId = null;
        const banner = document.getElementById("sb-activity-banner");
        if (banner) {
          banner.className = "absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-2xl border-2 border-emerald-400 bg-white text-emerald-800 shadow-md text-[11px] sm:text-xs font-black max-w-[94%] text-center leading-snug";
          banner.style.zIndex = "74";
          banner.style.backgroundColor = "#ffffff";
          banner.innerHTML = `<span class="inline-flex items-center justify-center flex-wrap gap-1.5">${_sbWc(`🚂 ${actualLen} 節完成！點卡片聽發音`, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}<button id="btn-sb-train-done" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-[#D6F0E4] hover:bg-[#C2E8D6] border border-[#79C7A6] text-[#1E5D46] text-[11px] font-black whitespace-nowrap shadow-2xs">✓ 聽完了</button></span>`;
          banner.classList.remove("hidden");
          const doneBtn = document.getElementById("btn-sb-train-done");
          if (doneBtn) {
            doneBtn.addEventListener("click", (e) => {
              e.stopPropagation();
              if (typeof SFX !== "undefined") SFX.click();
              resumeCozySecretBase();
            });
          }
        }
        scheduleTrainIdleExit();
      }
    };
    _sbRuntime.rafId = requestAnimationFrame(tickTrain);
  }, maxLineUpMs + 240);
}

// ---------- Activity 4: 🙈 基地躲貓貓 (2 Rounds + Buddy Clue + Avatar Guess Picker) ----------
function getHideClueForBuddy(buddy, helperBuddy = null, spotName = "", zoneLeft = 50) {
  const helperPrefix = helperBuddy ? `${helperBuddy.shortName}說：` : "線索：";
  const side = zoneLeft < 35 ? "左邊" : (zoneLeft > 65 ? "右邊" : "中間");
  const templates = [
    side === "中間"
      ? `${helperPrefix}${buddy.shortName}好像躲在中間一帶喔！快去中間找找看～`
      : `${helperPrefix}${buddy.shortName}好像躲在靠${side}喔！快去${side}找找看～`,
    spotName
      ? `${helperPrefix}${buddy.shortName}就藏在「${spotName}」旁邊，好像還聽得到輕輕的動靜呢！`
      : `${helperPrefix}快找找看，${buddy.shortName} 躲在哪裡呢？`
  ];
  return templates[Math.floor(Math.random() * templates.length)];
}

function startSecretBaseHideAndSeek() {
  const stage = document.getElementById("secret-base-stage");
  const buddies = _sbRuntime.buddies || [];
  if (!stage || !buddies.length) return;
  stopSecretBaseActivities();
  _sbRuntime.mode = "hide";
  if (typeof SFX !== "undefined") SFX.click();
  const def = SECRET_BASE_DEFS.find(d => d.id === _sbRuntime.activeBaseId) || SECRET_BASE_DEFS[0];
  let roundNum = 1;
  const totalRounds = 2;

  const runHideRound = (currentRound) => {
    if (_sbRuntime.mode !== "hide") return;
    stage.querySelectorAll(".sb-hide-prop, .sb-poof-cloud").forEach(el => el.remove());

    const shuffled = [...buddies].sort(() => Math.random() - 0.5);
    const hiders = shuffled.slice(0, Math.min(3, buddies.length));
    const nonHiders = shuffled.slice(hiders.length);
    const helperBuddy = nonHiders[0] || shuffled.find(b => !hiders.some(h => h.uid === b.uid)) || buddies[0];
    const foundSet = new Set();

    setSecretBaseBanner(`✨ 第${currentRound}/${totalRounds}回合・小夥伴躲起來囉！`, "bg-white border-pink-300 text-pink-800");

    hiders.forEach((h) => {
      const el = stage.querySelector(`[data-sb-uid="${h.uid}"]`);
      if (!el) return;
      const curL = parseFloat(el.style.left || "45");
      const curB = parseFloat(el.style.bottom || "18");

      const poof = document.createElement("div");
      poof.className = "sb-poof-cloud absolute pointer-events-none flex items-center justify-center";
      poof.style.zIndex = "69";
      poof.style.left = `${curL}%`;
      poof.style.bottom = `${curB}%`;
      poof.innerHTML = `<div class="px-2.5 py-1.5 rounded-full bg-white border-2 border-pink-200 shadow-md inline-flex items-center gap-0.5">${_sbIcon("☁️", "w-5 h-5 object-contain")}${_sbIcon("✨", "w-4 h-4 object-contain")}</div>`;
      stage.appendChild(poof);

      el.style.transition = "opacity 0.45s ease, transform 0.45s ease";
      el.style.opacity = "0";
      el.style.transform = "scale(0.35)";
      el.style.pointerEvents = "none";
      _sbLater(() => poof.remove(), 750);
    });

    _sbLater(() => {
      if (_sbRuntime.mode !== "hide") return;
      const propsPool = (def.hideProps || SECRET_BASE_DEFS[0].hideProps).slice().sort(() => Math.random() - 0.5);
      const zones = [
        { left: 15 + Math.floor(Math.random() * 8), bottom: 12 + Math.floor(Math.random() * 20) },
        { left: 37 + Math.floor(Math.random() * 8), bottom: 22 + Math.floor(Math.random() * 18) },
        { left: 59 + Math.floor(Math.random() * 8), bottom: 13 + Math.floor(Math.random() * 20) },
        { left: 79 + Math.floor(Math.random() * 7), bottom: 18 + Math.floor(Math.random() * 20) }
      ].sort(() => Math.random() - 0.5);

      const peekQuotes = [
        { txt: "Peek-a-boo! 被你猜中啦！", en: "Peek-a-boo!" },
        { txt: "You found me! 好厲害喔！", en: "You found me!" },
        { txt: "Surprise! 這裡超好躲的說～", en: "Surprise!" }
      ];

      const hiderSpots = {};
      const updateClueBanner = () => {
        const remaining = hiders.filter(h => !foundSet.has(h.uid));
        if (!remaining.length) return;
        const target = remaining[0];
        const info = hiderSpots[target.uid] || { label: "", left: 50 };
        const clue = getHideClueForBuddy(target, helperBuddy, info.label, info.left);
        setSecretBaseBanner(`第${currentRound}回合・${foundSet.size}/${hiders.length}｜${clue}`, "bg-white border-pink-300 text-pink-800");
      };

      const revealHiderAtProp = (h, el, propBtn, propIdx) => {
        if (!h || foundSet.has(h.uid)) return;
        foundSet.add(h.uid);
        if (propBtn && propBtn.parentNode) propBtn.remove();
        if (typeof SFX !== "undefined") SFX.win();

        if (el) {
          el.style.transition = "opacity 0.3s ease, transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)";
          el.style.opacity = "1";
          el.style.transform = "scale(1)";
          el.style.pointerEvents = "";
          el.classList.add("sb-hop-fast");
          _sbLater(() => el.classList.remove("sb-hop-fast"), 1000);
        }

        const q = peekQuotes[propIdx % peekQuotes.length];
        showSecretBaseTopBubble(h.name, q.txt, q.en);

        if (foundSet.size >= hiders.length) {
          stage.querySelectorAll(".sb-hide-prop").forEach(p => p.remove());
          if (typeof confetti === "function") confetti({ particleCount: 52, spread: 64, origin: { y: 0.5 } });
          stage.querySelectorAll(".sb-buddy-node").forEach(n => {
            n.classList.add("sb-hop-fast");
            _sbLater(() => n.classList.remove("sb-hop-fast"), 1200);
          });
          if (currentRound < totalRounds) {
            setSecretBaseBanner(`🎉 第${currentRound}回合完成！準備第${currentRound + 1}回合～`, "bg-[#FFF0F6] border-pink-400 text-[#7A2044]");
            _sbLater(() => {
              if (_sbRuntime.mode === "hide") runHideRound(currentRound + 1);
            }, 1900);
          } else {
            setSecretBaseBanner("🎉 兩回合全找到囉！大家擊掌歡呼～", "bg-[#FFF0F6] border-pink-400 text-[#7A2044]");
            _sbLater(() => {
              if (_sbRuntime.mode === "hide") resumeCozySecretBase();
            }, 2600);
          }
        } else {
          updateClueBanner();
        }
      };

      const openAvatarGuessMenu = (h, el, propBtn, propIdx) => {
        const thBub = document.getElementById("sb-theatre-bubble");
        if (!thBub) {
          revealHiderAtProp(h, el, propBtn, propIdx);
          return;
        }
        const choiceBtns = hiders.map(cand => {
          const alreadyFound = foundSet.has(cand.uid);
          return `
            <button type="button" data-guess-uid="${_sbEsc(cand.uid)}" ${alreadyFound ? "disabled" : ""} class="sb-guess-cand sanrio-btn px-2 py-1 rounded-xl border-2 text-[11px] font-black inline-flex items-center gap-1 ${alreadyFound ? "bg-emerald-50 border-emerald-200 text-emerald-700 opacity-60" : "bg-white hover:bg-pink-50 border-pink-300 text-stone-800"}">
              ${getBuddyAvatarHtml(cand, "w-5 h-5 shrink-0")}
              <span>${_sbEsc(cand.shortName)}</span>
            </button>
          `;
        }).join("");

        thBub.innerHTML = `
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2 text-[11px] font-black text-pink-800">
              <span>${_sbWc("🤔 猜猜誰躲在這裡？", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</span>
              <button type="button" id="btn-sb-guess-peek" class="px-2 py-0.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-[10px] font-black">直接掀開</button>
            </div>
            <div class="flex flex-wrap items-center justify-center gap-1.5">${choiceBtns}</div>
          </div>
        `;
        thBub.classList.remove("hidden");

        thBub.querySelectorAll(".sb-guess-cand").forEach(gb => {
          gb.addEventListener("click", (ev) => {
            ev.stopPropagation();
            const pickedUid = gb.getAttribute("data-guess-uid");
            if (pickedUid === h.uid) {
              thBub.classList.add("hidden");
              thBub.innerHTML = "";
              revealHiderAtProp(h, el, propBtn, propIdx);
            } else {
              if (typeof SFX !== "undefined") SFX.click();
              const wrongCand = hiders.find(x => x.uid === pickedUid);
              const wName = wrongCand ? wrongCand.shortName : "這位夥伴";
              showSecretBaseTopBubble("💡 提示", `這裡不是 ${wName} 喔！再對照上面的線索猜猜看～`, "");
              if (propBtn) {
                propBtn.classList.add("animate-bounce");
                _sbLater(() => propBtn.classList.remove("animate-bounce"), 650);
              }
            }
          });
        });

        const peekBtn = thBub.querySelector("#btn-sb-guess-peek");
        if (peekBtn) {
          peekBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            thBub.classList.add("hidden");
            thBub.innerHTML = "";
            revealHiderAtProp(h, el, propBtn, propIdx);
          });
        }
      };

      const totalProps = Math.min(4, hiders.length + 1);
      for (let idx = 0; idx < totalProps; idx++) {
        const spot = zones[idx];
        const prop = propsPool[idx % propsPool.length];
        const h = idx < hiders.length ? hiders[idx] : null;
        if (h) hiderSpots[h.uid] = { label: prop.label || "", left: spot.left };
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
        propBtn.className = "sb-hide-prop sb-prop-frameless absolute p-1 cursor-pointer select-none active:scale-90 transition-transform";
        propBtn.style.zIndex = "68";
        propBtn.style.left = `${spot.left}%`;
        propBtn.style.bottom = `${spot.bottom}%`;
        propBtn.style.animationDelay = `${idx * 0.55}s`;
        propBtn.innerHTML = `
          <div class="relative flex flex-col items-center justify-center">
            <div class="cottage-ground-shadow" style="width:76%;bottom:-2px;"></div>
            <span class="relative drop-shadow-[0_4px_6px_rgba(92,61,46,0.28)]" style="z-index:2;">${_sbIcon(prop.token, "w-14 h-14 sm:w-16 sm:h-16 object-contain pointer-events-none")}</span>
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
          if (typeof SFX !== "undefined") SFX.click();
          openAvatarGuessMenu(h, el, propBtn, idx);
        });
        stage.appendChild(propBtn);
      }

      updateClueBanner();
    }, 720);
  };

  runHideRound(roundNum);
}

// ---------- Secret Base Ambient Particles ----------
function buildSecretBaseParticlesHtml(type) {
  if (type === "sunbeam") {
    return `<div class="sb-ambient-layer sb-ambient-sunbeam absolute inset-0 pointer-events-none" style="z-index:6;">
      ${[14, 28, 44, 60, 76, 86].map((x, i) => `<span class="sb-dust-dot" style="left:${x}%;top:${18 + (i % 3) * 20}%;animation-delay:${i * 0.7}s;"></span>`).join("")}
    </div>`;
  }
  if (type === "petals") {
    return `<div class="sb-ambient-layer sb-ambient-petals absolute inset-0 pointer-events-none" style="z-index:6;">
      ${[10, 26, 42, 58, 74, 88].map((x, i) => `<span class="sb-petal-dot" style="left:${x}%;animation-delay:${-i * 1.1}s;"></span>`).join("")}
    </div>`;
  }
  return `<div class="sb-ambient-layer sb-ambient-stars absolute inset-0 pointer-events-none" style="z-index:6;">
    ${[12, 27, 45, 62, 78, 89].map((x, i) => `<span class="sb-star-dot" style="left:${x}%;top:${12 + (i % 3) * 16}%;animation-delay:${i * 0.6}s;">✦</span>`).join("")}
  </div>`;
}

// ---------- Live Freeze Polaroid Snapshot (Download + Share + Starlight Showcase Cabinet) ----------
async function captureSecretBasePolaroid(targetId) {
  const stage = document.getElementById("secret-base-stage");
  if (!stage) return;
  const disp = getSecretBaseDisplay(targetId);
  const def = disp.def;
  const sRect = stage.getBoundingClientRect();
  if (sRect.width <= 0 || sRect.height <= 0) return;

  // 1. Freeze exact live positions and collect drawables BEFORE stopping timers
  const W = 1080, PAD = 32, CAP_H = 84;
  const imgW = W - PAD * 2, imgH = imgW; // 1:1 exact aspect
  const H = PAD + imgH + CAP_H;
  const scaleX = imgW / Math.max(1, sRect.width);
  const scaleY = imgH / Math.max(1, sRect.height);

  const drawables = [];
  stage.querySelectorAll(".sb-furn-item, .sb-buddy-node").forEach(node => {
    const cs = getComputedStyle(node);
    if (parseFloat(cs.opacity || "1") <= 0.05) return;
    const z = parseInt(cs.zIndex, 10) || 10;
    const flipEl = node.querySelector(".sb-buddy-flip");
    const inlineTf = flipEl ? (flipEl.style.transform || "") : "";
    const compTf = flipEl ? (getComputedStyle(flipEl).transform || "") : "";
    const flipped = inlineTf.includes("scaleX(-1)") || /^matrix\(\s*-/.test(compTf);
    node.querySelectorAll("img").forEach(im => {
      if (im.closest(".sb-micro-badge, .sb-train-card, .sb-bubble-node")) return;
      if (!im.complete || im.naturalWidth === 0) return;
      const ir = im.getBoundingClientRect();
      if (ir.width <= 0 || ir.height <= 0) return;
      drawables.push({ z, im, ir, flipped });
    });
  });
  drawables.sort((a, b) => a.z - b.z);

  // Grab background image element
  const bgImg = stage.querySelector(":scope > img");

  // Now pause stage timers cleanly
  stopSecretBaseActivities();
  if (typeof SFX !== "undefined") SFX.win();
  if (typeof confetti === "function") confetti({ particleCount: 42, spread: 60, origin: { y: 0.45 } });

  const cvs = document.createElement("canvas");
  cvs.width = W; cvs.height = H;
  const ctx = cvs.getContext("2d");

  // White Polaroid frame + soft pink border
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#fbcfe8";
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, W - 6, H - 6);

  // Rounded inner clip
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

  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    const bw = bgImg.naturalWidth, bh = bgImg.naturalHeight;
    const coverScale = Math.max(imgW / bw, imgH / bh);
    const dw = bw * coverScale, dh = bh * coverScale;
    const dx = sx - (dw - imgW) * 0.5;
    const dy = sy - (dh - imgH) * 1.0;
    ctx.drawImage(bgImg, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = "#fffbeb";
    ctx.fillRect(sx, sy, imgW, imgH);
  }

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

  drawables.forEach(d => {
    const x = sx + (d.ir.left - sRect.left) * scaleX;
    const y = sy + (d.ir.top - sRect.top) * scaleY;
    const w = d.ir.width * scaleX;
    const h = d.ir.height * scaleY;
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
    const dSrc = _relSrc(d.im);
    if (dSrc) {
      _capturedLayers.push([dSrc, _r3((dx - sx) / imgW), _r3((dy - sy) / imgH), _r3(dw / imgW), _r3(dh / imgH), d.flipped ? 1 : 0, 0]);
    }
  });

  // Subtle ambient particles matching base theme
  const weatherKey = def.particleType === "petals" ? "sakura" : (def.particleType === "starlight" ? "firefly" : "none");
  if (weatherKey !== "none" && typeof drawPolaroidWeatherParticles === "function") {
    drawPolaroidWeatherParticles(ctx, weatherKey, PAD, imgW, imgH);
  }
  ctx.restore();

  // Footer caption
  const titleTxt = (typeof getComposedTitleText === "function") ? getComposedTitleText() : "知識小冒險家";
  const capLeft = `${disp.name}・${titleTxt}`;
  const todayStr = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  const capRight = todayStr.replace(/-/g, "/");
  if (typeof drawPolaroidCaptionLeftAsync === "function") {
    await drawPolaroidCaptionLeftAsync(ctx, capLeft, PAD + 8, PAD + imgH + CAP_H / 2 + 2, W - PAD * 2 - 210, 26);
    ctx.font = "900 26px 'Noto Sans TC', 'PingFang TC', sans-serif";
    ctx.textBaseline = "middle";
  } else {
    ctx.font = "900 26px 'Noto Sans TC', 'PingFang TC', sans-serif";
    ctx.fillStyle = "#9d174d";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(capLeft, PAD + 8, PAD + imgH + CAP_H / 2 + 2, W - PAD * 2 - 210);
  }
  ctx.fillStyle = "#ec4899";
  ctx.textAlign = "right";
  ctx.fillText(capRight, W - PAD - 8, PAD + imgH + CAP_H / 2 + 2);

  let dataUrl = "";
  try { dataUrl = cvs.toDataURL("image/png"); } catch (e) { dataUrl = ""; }
  const fileName = `sanrio_secret_base_${todayStr.replace(/-/g, "")}.png`;
  if (!Array.isArray(state.showcasePhotos)) state.showcasePhotos = [];
  const savedCnt = state.showcasePhotos.length;

  const polaroidRecipe = {
    id: "ph_" + Date.now().toString(36),
    bgId: targetId,
    aspect: "1:1",
    roomName: disp.name,
    weather: weatherKey,
    capLeft,
    capRight,
    skin: (state && state.activeSkin) || "default",
    layers: _capturedLayers,
    heroes: [],
    pets: []
  };

  showModal("📷 秘密基地拍立得完成！", `
    <div class="space-y-3 text-center">
      ${dataUrl ? `<img src="${dataUrl}" alt="秘密基地拍立得" class="w-full rounded-2xl border-2 border-pink-200 shadow-md" />` : `<div class="p-6 rounded-2xl bg-amber-50 border-2 border-amber-200 text-xs font-bold text-amber-900">拍立得合成失敗，請再試一次喔！</div>`}
      <div class="grid grid-cols-2 gap-2">
        <a id="btn-sb-dl-polaroid" href="${dataUrl}" download="${fileName}" class="sanrio-btn py-2.5 px-3 rounded-2xl bg-pink-100 hover:bg-pink-200 border-2 border-pink-300 text-pink-900 text-xs sm:text-sm font-black shadow-2xs text-center inline-flex items-center justify-center gap-1">${_sbIcon("📷", "w-4 h-4 object-contain")}<span>下載照片</span></a>
        <button id="btn-sb-share-polaroid" type="button" class="sanrio-btn py-2.5 px-3 rounded-2xl bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-900 text-xs sm:text-sm font-black shadow-2xs inline-flex items-center justify-center gap-1">${_sbIcon("🎁", "w-4 h-4 object-contain")}<span>分享給爸媽</span></button>
      </div>
      <button id="btn-sb-save-showcase" type="button" class="sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 text-xs sm:text-sm font-black shadow-2xs inline-flex items-center justify-center gap-1">${_sbIcon("✨", "w-4 h-4 object-contain")}<span>放進星光展示櫃（${savedCnt} / 6 張）</span></button>
      <div id="sb-showcase-save-fb" class="hidden text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2 space-y-1.5"></div>
      <div class="text-[11px] font-bold text-stone-500 inline-flex items-center justify-center gap-1">${_sbIcon("💡", "w-4 h-4 object-contain")}<span>iPhone 也可以直接「長按上方照片」存到相簿喔！</span></div>
    </div>
  `, false, {
    closeLabel: "← 回秘密基地",
    hideFontBtn: true,
    onClose: () => openSecretBaseModal(targetId)
  });

  const saveScBtn = document.getElementById("btn-sb-save-showcase");
  const saveScFb = document.getElementById("sb-showcase-save-fb");
  if (saveScBtn) {
    let _savedToCabinet = false;
    saveScBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      if (_savedToCabinet) {
        if (typeof openShowcaseCabinetModal === "function") openShowcaseCabinetModal();
        return;
      }
      if (!Array.isArray(state.showcasePhotos)) state.showcasePhotos = [];
      if (state.showcasePhotos.length < 6) {
        state.showcasePhotos.push(polaroidRecipe);
        if (typeof saveState === "function") saveState();
        _savedToCabinet = true;
        if (typeof SFX !== "undefined") SFX.win();
        saveScBtn.innerHTML = `${_sbIcon("✅", "w-4 h-4 object-contain")}<span>已收藏進展示櫃（${state.showcasePhotos.length} / 6）・點我去逛展示櫃 →</span>`;
        saveScBtn.className = "sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-[#D6F3E6] text-[#16543E] text-xs sm:text-sm font-black shadow border border-[#79C7A6] inline-flex items-center justify-center gap-1";
      } else if (saveScFb) {
        saveScFb.classList.remove("hidden");
        saveScFb.innerHTML = `
          <div>展示櫃已放滿 6 張拍立得囉！要替換掉最舊的第 1 張，還是先去展示櫃整理？</div>
          <div class="flex gap-2 justify-center">
            <button id="btn-sb-sc-replace" type="button" class="sanrio-btn px-3 py-1 rounded-xl bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black inline-flex items-center gap-1">${_sbIcon("🔄", "w-3.5 h-3.5 object-contain")}<span>替換最舊的</span></button>
            <button id="btn-sb-sc-organize" type="button" class="sanrio-btn px-3 py-1 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-black inline-flex items-center gap-1">${_sbIcon("🏆", "w-3.5 h-3.5 object-contain")}<span>去展示櫃整理</span></button>
          </div>`;
        const repBtn = document.getElementById("btn-sb-sc-replace");
        const orgBtn = document.getElementById("btn-sb-sc-organize");
        if (repBtn) repBtn.onclick = () => {
          state.showcasePhotos.shift();
          state.showcasePhotos.push(polaroidRecipe);
          if (typeof saveState === "function") saveState();
          _savedToCabinet = true;
          if (typeof SFX !== "undefined") SFX.win();
          saveScFb.classList.add("hidden");
          saveScBtn.innerHTML = `${_sbIcon("✅", "w-4 h-4 object-contain")}<span>已替換收藏進展示櫃（6 / 6）・點我去逛展示櫃 →</span>`;
          saveScBtn.className = "sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-[#D6F3E6] text-[#16543E] text-xs sm:text-sm font-black shadow border border-[#79C7A6] inline-flex items-center justify-center gap-1";
        };
        if (orgBtn) orgBtn.onclick = () => {
          if (typeof SFX !== "undefined") SFX.click();
          if (typeof openShowcaseCabinetModal === "function") openShowcaseCabinetModal();
        };
      }
    });
  }

  const shBtn = document.getElementById("btn-sb-share-polaroid");
  if (shBtn) {
    shBtn.addEventListener("click", async () => {
      try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], fileName, { type: "image/png" });
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: `我的秘密基地｜${disp.name}`, files: [file] });
          return;
        }
      } catch (_) {}
      const dl = document.getElementById("btn-sb-dl-polaroid");
      if (dl) dl.click();
    });
  }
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
          收集 4 隻小屋寵物，就能開啟超寬敞的專屬秘密基地！所有英雄與寵物夥伴都會在這裡自由散步，還能玩大賽跑、英文接龍小火車和躲貓貓喔！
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
    const pos = (baseRec.furniturePos && baseRec.furniturePos[fid]) || { left: 16 + (idx % 5) * 15, bottom: 18 + (idx % 2) * 14, scale: 1, flipX: false };
    const wPct = Math.max(9, Math.min(20, (it.wPct || 14) * 0.85));
    const fScale = Math.max(0.65, Math.min(1.5, Number(pos.scale) || 1));
    const fFlip = pos.flipX ? -1 : 1;
    const isSel = _sbRuntime.decorMode && _sbRuntime.selectedFurnId === fid;
    const z = Math.max(10, 44 - Math.round(pos.bottom || 18)) + (isSel ? 20 : 0);
    return `
      <div data-sb-furn="${_sbEsc(fid)}" class="sb-furn-item absolute select-none ${_sbRuntime.decorMode ? "cursor-grab active:cursor-grabbing rounded-xl bg-white/25 " + (isSel ? "ring-2 ring-pink-400" : "ring-1 ring-amber-300/80") : "pointer-events-none"}"
           style="left:${pos.left}%; bottom:${pos.bottom}%; width:${wPct}%; z-index:${z}; touch-action:none;">
        <img referrerpolicy="no-referrer" src="${it.img}" alt="${_sbEsc(it.name || "")}" class="w-full h-auto object-contain pointer-events-none drop-shadow-sm" style="transform:scale(${(fScale * fFlip).toFixed(2)}, ${fScale.toFixed(2)});transform-origin:bottom center;" />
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
           class="sb-buddy-node absolute cursor-pointer select-none ${b.kind === "hero" ? "aspect-square" : ""} ${(_sbRuntime.decorMode && _sbRuntime.hideBuddies) ? "opacity-0 pointer-events-none" : ""}"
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
  const renameDrawerHtml = `
    <div id="sb-rename-bar" class="${_sbRuntime.renameOpen ? "" : "hidden"} p-2.5 rounded-2xl border-2 border-pink-200 bg-gradient-to-r from-pink-50/90 to-amber-50/80 space-y-1.5">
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
        <button id="btn-sb-reset-name" type="button" class="${disp.isCustom ? "" : "hidden"} sanrio-btn px-2 py-1.5 rounded-xl bg-stone-200 text-stone-700 text-xs font-black shrink-0" title="還原預設名稱">${_sbIcon("🔄", "w-3.5 h-3.5 object-contain")}</button>
      </div>
    </div>
  `;

  const hasSelFurnNow = !!(_sbRuntime.selectedFurnId && placedIds.includes(_sbRuntime.selectedFurnId));
  const decorStripHtml = (_sbRuntime.decorMode && !_sbRuntime.polaroidMode) ? `
    <div class="px-2.5 py-2 rounded-2xl bg-[#FFF9EE] border-2 border-[#ECD5A6] shadow-2xs space-y-1.5">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <span class="text-xs font-black text-amber-900">${_sbWc("🛋️ 點家具放進基地，可拖曳與調整大小！")}</span>
        <div class="flex items-center gap-1.5 shrink-0">
          <button id="btn-sb-toggle-hide-buddies" type="button" class="sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black ${_sbRuntime.hideBuddies ? "bg-sky-100 border-sky-300 text-sky-900" : "bg-white border-pink-200 text-pink-800"}">${_sbRuntime.hideBuddies ? "👀 顯示夥伴" : "🙈 隱藏夥伴"}</button>
          <button id="btn-sb-decor-done" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#EAE0FA] border border-[#B99BE2] text-[#4C2A78] text-[11px] font-black">✓ 完成佈置</button>
        </div>
      </div>
      <div id="sb-furn-ctrl-bar" class="${hasSelFurnNow ? "" : "hidden"} flex items-center justify-center gap-1.5 pt-1 border-t" style="border-color:rgba(236,213,166,0.6);">
        <button id="btn-sb-furn-smaller" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-amber-300 text-amber-900 text-[11px] font-black">－ 縮小</button>
        <button id="btn-sb-furn-bigger" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-amber-300 text-amber-900 text-[11px] font-black">＋ 放大</button>
        <button id="btn-sb-furn-flip" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-amber-300 text-amber-900 text-[11px] font-black">⇄ 翻轉</button>
        <button id="btn-sb-furn-remove" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-black">✕ 收起</button>
      </div>
      ${furnCatalog.length ? `
        <div class="flex items-center gap-2 overflow-x-auto pb-1" style="scrollbar-width:thin;">
          ${furnCatalog.map(it => {
            const on = placedIds.includes(it.id);
            return `<button type="button" data-sb-toggle-furn="${_sbEsc(it.id)}" title="${_sbEsc(it.name || "")}" class="sb-furn-toggle sanrio-btn relative shrink-0 w-14 h-14 p-1.5 rounded-2xl border-2 flex items-center justify-center ${on ? "bg-[#E6F7EE] border-[#79C7A6]" : "bg-white border-pink-200"}">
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
          <span id="sb-header-icon" class="inline-flex shrink-0">${_sbIcon(disp.icon, "w-6 h-6 object-contain shrink-0")}</span>
          <span id="sb-header-name" class="text-sm sm:text-base font-black text-pink-900 truncate">${_sbEsc(disp.name)}</span>
          <button id="btn-sb-open-rename" type="button" title="自訂基地門牌" class="sanrio-btn w-6 h-6 rounded-full bg-white hover:bg-pink-50 border border-pink-200 flex items-center justify-center shrink-0">${_sbIcon("✏️", "w-3.5 h-3.5 object-contain")}</button>
        </div>
        <button id="btn-sb-toggle-decor" type="button" class="sanrio-btn px-2.5 py-1 rounded-full text-xs font-black whitespace-nowrap shrink-0 border shadow-2xs inline-flex items-center gap-1 ${_sbRuntime.decorMode ? "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78]" : "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900"}">${_sbRuntime.decorMode ? "✓ 完成" : `${_sbIcon("🛋️", "w-4 h-4 object-contain")}<span>佈置</span>`}</button>
      </div>

      ${renameDrawerHtml}

      <!-- Full-Bleed Cottage-Style Stage Container -->
      <div class="-mx-3 sm:-mx-5">
        <div class="${_sbRuntime.polaroidMode ? "hidden" : "flex"} items-end gap-1 px-1.5 sm:px-2 pt-1 relative -mb-[1px]" style="z-index:3;">
          ${switcherTabsHtml}
        </div>
        <div id="sb-polaroid-shell" class="relative ${_sbRuntime.polaroidMode ? "cottage-polaroid-on" : ""}">
          <div id="secret-base-stage" class="relative w-full secret-base-stage-43 overflow-hidden ${_sbRuntime.polaroidMode ? "rounded-xl border border-pink-200" : "border-y-2 border-pink-300"} select-none" style="background:${def.fallbackBg};">
            <img referrerpolicy="no-referrer" src="${def.img}" alt="${_sbEsc(disp.name)}" class="w-full h-full object-cover object-bottom pointer-events-none" onerror="this.style.opacity='0'" />
            ${buildSecretBaseParticlesHtml(def.particleType)}
            <div id="sb-activity-banner" class="hidden"></div>
            <div id="sb-theatre-bubble" class="hidden absolute top-11 left-1/2 -translate-x-1/2 bg-white border-2 border-pink-400 rounded-2xl px-3.5 py-1.5 text-xs sm:text-sm font-black text-pink-700 shadow-lg w-max max-w-[92%] text-center leading-snug break-words" style="background-color:#ffffff; z-index:75;"></div>
            ${placedFurnHtml}
            ${buddiesHtml}
            <button id="btn-sb-polaroid" type="button" title="${_sbRuntime.polaroidMode ? "退出大合照模式" : "全體大合照拍立得"}" class="cottage-corner-icon absolute top-2 right-2" style="z-index:76;">${_sbRuntime.polaroidMode ? "✕" : _sbIcon("📸", "w-6 h-6 object-contain pointer-events-none")}</button>
          </div>
          <div class="${_sbRuntime.polaroidMode ? "flex" : "hidden"} absolute bottom-2 left-3 right-3 items-center justify-between gap-2 text-[11px] font-black text-pink-800">
            <span id="sb-polaroid-title" class="inline-flex items-center gap-1 truncate">${_sbIcon(disp.icon, "w-4 h-4 object-contain")}<span>${_sbEsc(disp.name)}・全體大合照（${buddies.length} 位夥伴）</span></span>
            <span class="text-pink-500 shrink-0">${_sbEsc(todayFmt)}</span>
          </div>
        </div>
      </div>

      ${decorStripHtml}

      <!-- 4 Interactive Edutainment Party Buttons (No Cooldown, 100% Watercolor) -->
      <div class="grid grid-cols-2 gap-2.5 ${_sbRuntime.polaroidMode ? "hidden" : ""}">
        <button id="btn-sb-theatre" type="button" class="sanrio-btn py-3.5 px-3 rounded-2xl bg-gradient-to-b from-[#FFF5F9] to-[#FCE6F0] hover:from-[#FFEBF3] hover:to-[#FAD4E6] border-2 border-[#EAA8C2] text-[#7A1F42] flex items-center justify-center gap-2 text-sm sm:text-base font-black shadow-xs">
          ${_sbIcon("💬", "w-6 h-6 object-contain shrink-0")}<span>萌寵小劇場</span>
        </button>
        <button id="btn-sb-race" type="button" class="sanrio-btn py-3.5 px-3 rounded-2xl bg-gradient-to-b from-[#FFF8E6] to-[#FDEAC2] hover:from-[#FFF1CE] hover:to-[#FBDF9F] border-2 border-[#E4BA68] text-[#6E4008] flex items-center justify-center gap-2 text-sm sm:text-base font-black shadow-xs">
          ${_sbIcon("🏁", "w-6 h-6 object-contain shrink-0")}<span>萌寵大賽跑</span>
        </button>
        <button id="btn-sb-train" type="button" class="sanrio-btn py-3.5 px-3 rounded-2xl bg-gradient-to-b from-[#EFF8FF] to-[#D9EEFF] hover:from-[#E2F2FF] hover:to-[#C8E6FF] border-2 border-[#98C5EA] text-[#1D4E7C] flex items-center justify-center gap-2 text-sm sm:text-base font-black shadow-xs">
          ${_sbIcon("🚂", "w-6 h-6 object-contain shrink-0")}<span>英文接龍火車</span>
        </button>
        <button id="btn-sb-hide" type="button" class="sanrio-btn py-3.5 px-3 rounded-2xl bg-gradient-to-b from-[#F1FAF3] to-[#DAF2E1] hover:from-[#E4F6E9] hover:to-[#C7EBD2] border-2 border-[#8ECDA4] text-[#1E5C39] flex items-center justify-center gap-2 text-sm sm:text-base font-black shadow-xs">
          ${_sbIcon("🙈", "w-6 h-6 object-contain shrink-0")}<span>基地躲貓貓</span>
        </button>
      </div>

      ${(!_sbRuntime.polaroidMode && buddies.length >= 2) ? (() => {
        const aiReady = _sbCanUseAiSkit();
        const skitCap = _sbGetAiSkitDailyCap();
        const remSkit = Math.max(0, skitCap - _sbGetAiSkitDailyUsed());
        const badgeLbl = !aiReady ? "需連雲端" : (remSkit > 0 ? `今日剩 ${remSkit}/${skitCap}` : "今日點菜已滿");
        return `
        <div class="rounded-2xl border-2 border-[#D8C5F2] bg-[#FAF6FF] p-2 space-y-2 shadow-2xs">
          <button id="btn-sb-ai-skit-toggle" type="button" class="w-full flex items-center justify-between gap-2 text-left">
            <span class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#4A2E7A] min-w-0">
              ${_sbIcon("✨", "w-5 h-5 object-contain shrink-0")}
              <span class="truncate">主題貼紙點菜小劇場</span>
            </span>
            <span class="inline-flex items-center gap-1.5 shrink-0">
              <span id="sb-ai-skit-rem-badge" class="px-2 py-0.5 rounded-full bg-white border border-[#D0BDF0] text-[10.5px] font-black text-[#5B3A8C] whitespace-nowrap">${badgeLbl}</span>
              <span id="sb-ai-skit-caret" class="text-xs font-black text-[#6B4B9E]">${_sbRuntime.aiSkitOpen ? "▴" : "▾"}</span>
            </span>
          </button>
          <div id="sb-ai-skit-drawer" class="${_sbRuntime.aiSkitOpen ? "" : "hidden"} pt-1 border-t border-[#E6DAF8] space-y-1.5">
            <div class="text-[11px] font-bold text-[#6E568E]">點一張主題貼紙，讓場上小夥伴現場即興演一齣專屬短劇！</div>
            <div class="grid grid-cols-4 gap-1.5">
              ${SECRET_BASE_AI_THEMES.map(t => `
                <button type="button" data-sb-ai-theme="${t.id}" class="sb-ai-theme-btn sanrio-btn py-1.5 px-1 rounded-xl bg-white hover:bg-[#F3EBFF] border border-[#D8C5F2] flex flex-col items-center justify-center gap-0.5 shadow-2xs active:scale-95 transition-transform">
                  ${_sbIcon(t.icon, "w-6 h-6 object-contain pointer-events-none")}
                  <span class="text-[11px] font-black text-[#4A2E7A] leading-tight whitespace-nowrap">${_sbEsc(t.label)}</span>
                </button>
              `).join("")}
            </div>
          </div>
        </div>`;
      })() : ""}

      <div class="text-center text-[11px] font-bold text-stone-500 ${_sbRuntime.polaroidMode ? "hidden" : ""}">
        目前有 <span class="font-black text-pink-700">${buddies.length}</span> 位夥伴在基地自由散步中・點夥伴也能打招呼喔！
      </div>
    </div>
  `, false, {
    fullScreen: true,
    hideFontBtn: true,
    onClose: () => {
      stopSecretBaseActivities();
      _sbResetUiFlags(false);
      closeModal(true);
    }
  });

  if (!_sbRuntime.decorMode && !_sbRuntime.polaroidMode) {
    startSecretBaseWander();
  }

  // First-time Welcome Guide (Scheme A, 100% Watercolor Icons)
  if (typeof state !== "undefined" && state && !state.secretBaseOnboarded && !document.getElementById("sb-welcome-overlay")) {
    const hasCinnW = !!state.cinnamonUnlocked;
    const welcomeText = "歡迎來到我們的秘密基地！把小狗夥伴跟可愛寵物全都找來一起玩吧！";
    const ov = document.createElement("div");
    ov.id = "sb-welcome-overlay";
    ov.className = "fixed inset-0 bg-stone-900/45 backdrop-blur-[2px] flex items-center justify-center p-4";
    ov.style.zIndex = "145";
    ov.innerHTML = `
      <div class="w-full max-w-sm rounded-3xl bg-[#FFFDF9] border-2 border-pink-300 shadow-2xl p-4 space-y-3 text-center">
        <div class="flex items-end justify-center gap-2.5 pt-1">
          <div class="w-16 h-16 rounded-full bg-amber-50 border-2 border-amber-300 p-1 overflow-hidden shadow-xs"><img src="./assets/avatar_purin.webp" alt="布丁狗" class="w-full h-full object-contain" /></div>
          <div class="w-16 h-16 rounded-full bg-sky-50 border-2 border-sky-300 p-1 overflow-hidden shadow-xs"><img src="./assets/avatar_pochacco.webp" alt="帕恰狗" class="w-full h-full object-contain" /></div>
          ${hasCinnW ? `<div class="w-16 h-16 rounded-full bg-indigo-50 border-2 border-indigo-200 p-1 overflow-hidden shadow-xs"><img src="./assets/avatar_cinnamon.webp" alt="大耳狗" class="w-full h-full object-contain" /></div>` : ""}
        </div>
        <div class="text-base font-black text-pink-800 inline-flex items-center justify-center gap-1.5">${_sbIcon("🌳", "w-5 h-5 object-contain")}<span>歡迎來到我們的秘密基地！</span></div>
        <div class="space-y-2 text-left text-xs sm:text-sm font-bold text-stone-700">
          <div class="p-2.5 rounded-2xl bg-amber-50/90 border border-amber-200 flex items-start gap-2">
            ${_sbIcon("🎮", "w-5 h-5 object-contain shrink-0 mt-0.5")}
            <div><span class="font-black text-amber-900">一起玩：</span>把小狗夥伴跟可愛寵物全都找來一起玩！想玩小劇場、賽跑、接龍火車還是躲貓貓，隨時都能開玩喔～</div>
          </div>
          <div class="p-2.5 rounded-2xl bg-pink-50/80 border border-pink-200 flex items-start gap-2">
            ${_sbIcon("🛋️", "w-5 h-5 object-contain shrink-0 mt-0.5")}
            <div><span class="font-black text-pink-900">佈置：</span>點喜歡的家具就能擺上來，用手拉一拉換位子，還能變大、變小或左右轉一轉！</div>
          </div>
          <div class="p-2.5 rounded-2xl bg-sky-50/80 border border-sky-200 flex items-start gap-2">
            ${_sbIcon("🐾", "w-5 h-5 object-contain shrink-0 mt-0.5")}
            <div><span class="font-black text-sky-900">找夥伴：</span>點點我們就會跟你打招呼；玩有些遊戲時，我們會乖乖陪著你，或先把場地收整齊讓你看得更清楚！</div>
          </div>
        </div>
        <div class="flex items-center gap-2 pt-1">
          <button id="btn-sb-welcome-speak" type="button" class="sanrio-btn px-3 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-900 text-xs font-black inline-flex items-center justify-center gap-1 shrink-0">${_sbIcon("🔊", "w-4 h-4 object-contain")}<span>唸給我聽</span></button>
          <button id="btn-sb-welcome-go" type="button" class="sanrio-btn flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#FCE8C8] hover:from-[#F6C5D9] hover:to-[#FADCA8] border-2 border-[#E298B3] text-[#7A1F42] text-sm font-black shadow-xs">太棒了，我們開始玩！</button>
        </div>
      </div>
    `;
    document.body.appendChild(ov);
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    const finishWelcome = () => {
      if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
      if (typeof SFX !== "undefined") SFX.win();
      state.secretBaseOnboarded = true;
      if (typeof saveState === "function") saveState();
      ov.remove();
      if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    };
    ov.querySelector("#btn-sb-welcome-go").addEventListener("click", finishWelcome);
    ov.querySelector("#btn-sb-welcome-speak").addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      if (typeof speakText === "function") speakText(welcomeText);
    });
  }

  const backBtn = document.getElementById("btn-sb-back-cottage");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
      stopSecretBaseActivities();
      _sbResetUiFlags(false);
      if (typeof openShopAndCottageModal === "function") openShopAndCottageModal();
    });
  }

  const syncHeaderDisplayDom = () => {
    const curDisp = getSecretBaseDisplay(targetId);
    const hdrIcon = document.getElementById("sb-header-icon");
    const hdrName = document.getElementById("sb-header-name");
    const polTitle = document.getElementById("sb-polaroid-title");
    const resetBtn = document.getElementById("btn-sb-reset-name");
    if (hdrIcon) hdrIcon.innerHTML = _sbIcon(curDisp.icon, "w-6 h-6 object-contain shrink-0");
    if (hdrName) hdrName.textContent = curDisp.name;
    if (polTitle) polTitle.innerHTML = `${_sbIcon(curDisp.icon, "w-4 h-4 object-contain")}<span>${_sbEsc(curDisp.name)}・全體大合照（${buddies.length} 位夥伴）</span>`;
    if (resetBtn) resetBtn.classList.toggle("hidden", !curDisp.isCustom);
  };

  const openRenBtn = document.getElementById("btn-sb-open-rename");
  if (openRenBtn) {
    openRenBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      const curDisp = getSecretBaseDisplay(targetId);
      _sbRuntime.renameOpen = !_sbRuntime.renameOpen;
      _sbRuntime.draftIcon = curDisp.icon;
      const bar = document.getElementById("sb-rename-bar");
      if (bar) bar.classList.toggle("hidden", !_sbRuntime.renameOpen);
      const th = document.getElementById("sb-picked-icon-thumb");
      if (th) th.innerHTML = _sbIcon(_sbRuntime.draftIcon, "w-6 h-6 object-contain");
      const inp = document.getElementById("input-sb-name");
      if (inp) inp.value = baseRec.name || "";
    });
  }
  const closeRenBtn = document.getElementById("btn-sb-rename-close");
  if (closeRenBtn) {
    closeRenBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      _sbRuntime.renameOpen = false;
      const bar = document.getElementById("sb-rename-bar");
      if (bar) bar.classList.add("hidden");
    });
  }
  const pickBaseIconBtn = document.getElementById("btn-sb-pick-icon");
  if (pickBaseIconBtn) {
    pickBaseIconBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      const curDisp = getSecretBaseDisplay(targetId);
      const inp = document.getElementById("input-sb-name");
      openNameplateIconPickerModal({
        title: "選擇秘密基地門牌圖樣",
        currentIcon: _sbRuntime.draftIcon || curDisp.icon,
        previewText: (inp && inp.value.trim()) || curDisp.name,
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
      const bar = document.getElementById("sb-rename-bar");
      if (bar) bar.classList.add("hidden");
      syncHeaderDisplayDom();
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
      const bar = document.getElementById("sb-rename-bar");
      if (bar) bar.classList.add("hidden");
      syncHeaderDisplayDom();
    });
  }

  const decorToggle = document.getElementById("btn-sb-toggle-decor");
  if (decorToggle) {
    decorToggle.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      const nextDecor = !_sbRuntime.decorMode;
      _sbResetUiFlags(true);
      _sbRuntime.decorMode = nextDecor;
      openSecretBaseModal(targetId);
    });
  }
  const decorDone = document.getElementById("btn-sb-decor-done");
  if (decorDone) {
    decorDone.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      _sbResetUiFlags(false);
      openSecretBaseModal(targetId);
    });
  }
  const hideBuddiesBtn = document.getElementById("btn-sb-toggle-hide-buddies");
  if (hideBuddiesBtn) {
    hideBuddiesBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      _sbRuntime.hideBuddies = !_sbRuntime.hideBuddies;
      const stg = document.getElementById("secret-base-stage");
      if (stg) {
        stg.querySelectorAll(".sb-buddy-node").forEach(node => {
          node.classList.toggle("opacity-0", _sbRuntime.hideBuddies);
          node.classList.toggle("pointer-events-none", _sbRuntime.hideBuddies);
        });
      }
      hideBuddiesBtn.textContent = _sbRuntime.hideBuddies ? "👀 顯示夥伴" : "🙈 隱藏夥伴";
      hideBuddiesBtn.className = `sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black ${_sbRuntime.hideBuddies ? "bg-sky-100 border-sky-300 text-sky-900" : "bg-white border-pink-200 text-pink-800"}`;
    });
  }

  const syncSelectedFurnDom = () => {
    const stg = document.getElementById("secret-base-stage");
    const ctrlBar = document.getElementById("sb-furn-ctrl-bar");
    const selId = _sbRuntime.selectedFurnId;
    const hasSel = !!(selId && (baseRec.placedFurniture || []).includes(selId));
    if (ctrlBar) ctrlBar.classList.toggle("hidden", !hasSel);
    if (!stg) return;
    stg.querySelectorAll(".sb-furn-item").forEach(el => {
      const fid = el.getAttribute("data-sb-furn");
      const isSel = !!(hasSel && fid === selId);
      el.classList.toggle("ring-2", isSel);
      el.classList.toggle("ring-pink-400", isSel);
      el.classList.toggle("ring-1", !isSel);
      el.classList.toggle("ring-amber-300/80", !isSel);
      const pos = (baseRec.furniturePos && baseRec.furniturePos[fid]) || {};
      const bp = Number(pos.bottom) || parseFloat(el.style.bottom || "18") || 18;
      el.style.zIndex = String(Math.max(10, 44 - Math.round(bp)) + (isSel ? 20 : 0));
    });
  };

  const _sbMutateFurn = (fn) => {
    const fid = _sbRuntime.selectedFurnId;
    if (!fid || !baseRec.furniturePos[fid]) return;
    if (typeof SFX !== "undefined") SFX.click();
    fn(baseRec.furniturePos[fid], fid);
    if (typeof saveState === "function") saveState();
    const stg = document.getElementById("secret-base-stage");
    const itemEl = stg ? stg.querySelector(`.sb-furn-item[data-sb-furn="${CSS.escape(fid)}"]`) : null;
    if (!baseRec.placedFurniture.includes(fid)) {
      if (itemEl) itemEl.remove();
      const togBtn = document.querySelector(`.sb-furn-toggle[data-sb-toggle-furn="${CSS.escape(fid)}"]`);
      if (togBtn) {
        togBtn.classList.remove("bg-[#E6F7EE]", "border-[#79C7A6]");
        togBtn.classList.add("bg-white", "border-pink-200");
        const badge = togBtn.querySelector("span");
        if (badge) {
          badge.textContent = "+";
          badge.className = "absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center border bg-[#FFF0F6] border-[#E7B5C8] text-[#8E2A4A]";
        }
      }
      syncSelectedFurnDom();
      return;
    }
    if (itemEl) {
      const pos = baseRec.furniturePos[fid];
      const fScale = Math.max(0.65, Math.min(1.5, Number(pos.scale) || 1));
      const fFlip = pos.flipX ? -1 : 1;
      const imgEl = itemEl.querySelector("img");
      if (imgEl) imgEl.style.transform = `scale(${(fScale * fFlip).toFixed(2)}, ${fScale.toFixed(2)})`;
    }
    syncSelectedFurnDom();
  };
  const bSm = document.getElementById("btn-sb-furn-smaller");
  if (bSm) bSm.addEventListener("click", () => _sbMutateFurn(p => { p.scale = Math.max(0.65, Number(((Number(p.scale) || 1) - 0.12).toFixed(2))); }));
  const bBg = document.getElementById("btn-sb-furn-bigger");
  if (bBg) bBg.addEventListener("click", () => _sbMutateFurn(p => { p.scale = Math.min(1.5, Number(((Number(p.scale) || 1) + 0.12).toFixed(2))); }));
  const bFl = document.getElementById("btn-sb-furn-flip");
  if (bFl) bFl.addEventListener("click", () => _sbMutateFurn(p => { p.flipX = !p.flipX; }));
  const bRm = document.getElementById("btn-sb-furn-remove");
  if (bRm) bRm.addEventListener("click", () => _sbMutateFurn((p, fid) => {
    const i = baseRec.placedFurniture.indexOf(fid);
    if (i >= 0) baseRec.placedFurniture.splice(i, 1);
    _sbRuntime.selectedFurnId = "";
  }));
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
        if (_sbRuntime.selectedFurnId !== fid) {
          _sbRuntime.selectedFurnId = fid;
          if (!baseRec.furniturePos[fid]) baseRec.furniturePos[fid] = { left: 24, bottom: 18, scale: 1, flipX: false };
          syncSelectedFurnDom();
          return;
        }
        const rect = stageEl.getBoundingClientRect();
        itemEl.setPointerCapture && itemEl.setPointerCapture(e.pointerId);
        const onMove = (ev) => {
          const lp = Math.max(2, Math.min(84, ((ev.clientX - rect.left) / rect.width) * 100 - 6));
          const bp = Math.max(2, Math.min(54, ((rect.bottom - ev.clientY) / rect.height) * 100 - 5));
          itemEl.style.left = `${lp.toFixed(1)}%`;
          itemEl.style.bottom = `${bp.toFixed(1)}%`;
          itemEl.style.zIndex = String(Math.max(10, 44 - Math.round(bp)) + 20);
          baseRec.furniturePos[fid] = Object.assign({}, baseRec.furniturePos[fid], { left: Math.round(lp), bottom: Math.round(bp) });
        };
        const finishFurnDrag = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", finishFurnDrag);
          window.removeEventListener("pointercancel", finishFurnDrag);
          if (typeof saveState === "function") saveState();
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", finishFurnDrag);
        window.addEventListener("pointercancel", finishFurnDrag);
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
      _sbResetUiFlags(false);
      openSecretBaseModal(nextId);
    });
  });

  const polaroidBtn = document.getElementById("btn-sb-polaroid");
  if (polaroidBtn) {
    polaroidBtn.addEventListener("click", () => {
      captureSecretBasePolaroid(targetId);
    });
  }

  const stageNode = document.getElementById("secret-base-stage");
  if (stageNode) {
    stageNode.querySelectorAll(".sb-buddy-node").forEach(el => {
      el.addEventListener("pointerdown", (e) => {
        const uid = el.getAttribute("data-sb-uid");
        const b = buddies.find(x => x.uid === uid);
        if (!b) return;
        // Race & word-train lock dragging completely
        if (_sbRuntime.mode === "race" || _sbRuntime.mode === "train") return;
        // Theatre & hide-and-seek show gentle reminder bubble when trying to grab
        if (_sbRuntime.mode === "theatre" || _sbRuntime.mode === "hide") {
          if (typeof SFX !== "undefined") SFX.click();
          showSecretBaseTopBubble(b.shortName, "在小夥伴的秘密基地～我們安靜陪伴不要打擾他們唷！", "");
          return;
        }
        if (_sbRuntime.decorMode) return;
        if (_sbRuntime.walkerTimers && _sbRuntime.walkerTimers[uid]) {
          clearTimeout(_sbRuntime.walkerTimers[uid]);
          delete _sbRuntime.walkerTimers[uid];
        }
        if (_sbRuntime.movingSet) _sbRuntime.movingSet.delete(uid);
        el.classList.remove("sb-walking");
        const rect = stageNode.getBoundingClientRect();
        let moved = false;
        const startX = e.clientX;
        const startY = e.clientY;
        el.setPointerCapture && el.setPointerCapture(e.pointerId);
        const onMove = (ev) => {
          if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 6) return;
          moved = true;
          el.style.transition = "none";
          const lp = Math.max(4, Math.min(86, ((ev.clientX - rect.left) / rect.width) * 100 - 6));
          const bp = Math.max(4, Math.min(54, ((rect.bottom - ev.clientY) / rect.height) * 100 - 4));
          el.style.left = `${lp.toFixed(1)}%`;
          el.style.bottom = `${bp.toFixed(1)}%`;
          el.style.zIndex = String(Math.max(12, 58 - Math.round(bp)));
          _sbRuntime.posMap[uid] = Object.assign({}, _sbRuntime.posMap[uid], { left: Math.round(lp), bottom: Math.round(bp) });
        };
        const finishBuddyDrag = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", finishBuddyDrag);
          window.removeEventListener("pointercancel", finishBuddyDrag);
          if (!moved) {
            if (typeof SFX !== "undefined") SFX.click();
            triggerBuddySpecialAction(b, el);
            const line = getBuddyChatterLine(b);
            showSecretBaseTopBubble(b.shortName, line.txt, line.en);
          } else {
            el.classList.add("sb-hop-fast");
            _sbLater(() => el && el.classList.remove("sb-hop-fast"), 420);
          }
          if (_sbRuntime.mode === "idle" && !_sbRuntime.decorMode && !_sbRuntime.polaroidMode && typeof _sbRuntime.scheduleBuddyFn === "function") {
            _sbRuntime.scheduleBuddyFn(b, 2200 + Math.floor(Math.random() * 2800));
          }
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", finishBuddyDrag);
        window.addEventListener("pointercancel", finishBuddyDrag);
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

  const btnAiToggle = document.getElementById("btn-sb-ai-skit-toggle");
  if (btnAiToggle) {
    btnAiToggle.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      _sbRuntime.aiSkitOpen = !_sbRuntime.aiSkitOpen;
      const dr = document.getElementById("sb-ai-skit-drawer");
      const cr = document.getElementById("sb-ai-skit-caret");
      if (dr) dr.classList.toggle("hidden", !_sbRuntime.aiSkitOpen);
      if (cr) cr.textContent = _sbRuntime.aiSkitOpen ? "▴" : "▾";
    });
  }
  document.querySelectorAll(".sb-ai-theme-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tid = btn.getAttribute("data-sb-ai-theme");
      if (tid) startSecretBaseAiStickerSkit(tid);
    });
  });
}
