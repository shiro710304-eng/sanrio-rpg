// ============================================================================
// 《台灣野生動物＆保育萌寵圖鑑》第四彈資料檔 (banks/animals_pokedex.js)
// 規格版本：v6.14.1 / 108 課綱自然與生活素養導向（生態學者＋兒童認知雙重校正 v1.2）
// 總筆數：30 筆（高山與雲霧林 5、淺山森林與公園 12、溪流與河口濕地 7、海岸與蔚藍海洋 6）
// 核心原則：全互動零測驗扣分、點選式朗讀絕不自動播放、嚴守 {{CIN_ZH}} 零暴雷防線
// ============================================================================

window.POKEDEX4_ANIMALS_META = {
  id: "pokedex_animals_v4",
  title: "台灣野生動物＆保育萌寵圖鑑",
  subtitle: "從高山雲霧到蔚藍海洋，認識 30 位台灣野生好朋友",
  totalCount: 30,
  assetBasePath: "./assets/images/pokedex4/",
  imageSpec: {
    width: 512,
    height: 512,
    format: "webp",
    backgroundColor: "#FFFDF7"
  },
  habitats: [
    {
      id: "mountain",
      label: "高山與雲霧林",
      shortLabel: "高山雲霧",
      icon: "⛰️",
      vehicleName: "高山小火車",
      vehicleImg: "./assets/images/pokedex4/hab_1_train.webp",
      desc: "海拔 1,500～3,000 公尺以上、涼爽多霧的高山森林",
      hintMiss: "這裡海拔好高、霧氣涼涼的，試試看別的家吧！"
    },
    {
      id: "forest",
      label: "淺山、森林與公園",
      shortLabel: "淺山公園",
      icon: "🌳",
      vehicleName: "森林腳踏車",
      vehicleImg: "./assets/images/pokedex4/hab_2_bike.webp",
      desc: "海拔 1,000 公尺以下丘陵、農林交錯帶與公園綠地",
      hintMiss: "這裡有很多大樹和草叢，但牠好像更喜歡別的地方喔！"
    },
    {
      id: "wetland",
      label: "溪流與河口濕地",
      shortLabel: "溪流濕地",
      icon: "🏞️",
      vehicleName: "溪流小木舟",
      vehicleImg: "./assets/images/pokedex4/hab_3_canoe.webp",
      desc: "高山冷溪、清澈溪畔、紅樹林泥灘與河口濕地",
      hintMiss: "這裡水草豐富又濕潤，但不是牠最常住的地方喔！"
    },
    {
      id: "ocean",
      label: "海岸與蔚藍海洋",
      shortLabel: "海岸海洋",
      icon: "🌊",
      vehicleName: "海洋小帆船",
      vehicleImg: "./assets/images/pokedex4/hab_4_boat.webp",
      desc: "海岸防風林、沙灘、西部近岸淺海與東部外海",
      hintMiss: "這裡海浪鹹鹹的，試試看往山上或陸地找找吧！"
    }
  ],
  sizeTiers: {
    eraser:   { id: "eraser",   label: "橡皮擦級",         range: "1～6 cm",   useEraserSvg: true, icon: "" },
    bottle:   { id: "bottle",   label: "手掌／寶特瓶級",   range: "7～30 cm",  useEraserSvg: false, icon: "✋" },
    backpack: { id: "backpack", label: "書包／家貓～柴犬級", range: "30～85 cm", useEraserSvg: false, icon: "🎒" },
    bike:     { id: "bike",     label: "腳踏車／大人級",   range: "90～180 cm", useEraserSvg: false, icon: "🚲" },
    bus:      { id: "bus",      label: "雙人床／公車級",   range: "200 cm+",   useEraserSvg: false, icon: "🚌" }
  },
  stampStates: {
    seen: { key: "seen", label: "🐾 認識牠了" },
    wish: { key: "wish", label: "⭐ 想親眼看看" }
  },
  milestones: [
    {
      thresholdPercent: 0,
      minCount: 0,
      title: "🌱 生態小新手",
      message: "歡迎來到台灣野生動物圖鑑！點開動物卡聽故事、玩玩看日夜手電筒與保育小偵探吧！"
    },
    {
      thresholdPercent: 25,
      minCount: 8,
      title: "🔍 保育小偵探",
      message: "太棒了！你已經認識好多台灣野生好朋友，布丁狗說你帶放大鏡去爬山一定超厲害！"
    },
    {
      thresholdPercent: 60,
      minCount: 18,
      title: "🔭 台灣觀察家",
      message: "哇！從高山雲霧到蔚藍大海都難不倒你，連 {{CIN_ZH}} 都想跟你一起去認識動物！"
    },
    {
      thresholdPercent: 100,
      minCount: 30,
      title: "🏅 守護台灣小大使",
      message: "恭喜認識全部 30 位台灣野生動物好朋友！你是最溫柔、最懂大自然的小小守護大使！"
    }
  ]
};

window.POKEDEX4_ANIMALS_TTS_FIX = {
  "綠蠵龜": "綠希龜",
  "山羌": "山腔",
  "白面鼯鼠": "白面無鼠",
  "領角鴞": "領角肖",
  "帝雉": "帝制",
  "頰囊": "俠囊",
  "嘓": "郭",
  "犄角": "基角",
  "嘴喙": "嘴會",
  "長長": "常常",
  "大螯": "大熬",
  "清白招潮蟹": "清白招潮謝"
};

window.SANRIO_ANIMALS_POKEDEX = [
  // ==================== ⛰️ 第一區：高山與雲霧林（5 隻） ====================
  {
    id: "tw_ani_01",
    zh: "台灣黑熊",
    en: "Formosan Black Bear",
    habitat: "mountain",
    altHabitat: "forest",
    spotHint: "玉山、雪霸與中央山脈深山",
    isNocturnal: false,
    dayNightLabel: "日夜皆活動",
    sizeTier: "bike",
    sizeLabel: "腳踏車／大人級",
    image: "./assets/images/pokedex4/tw_ani_01_black_bear.webp",
    story: "住在台灣深山裡的森林大暖男！牠最著名的標記就是胸口那塊像月亮、又像白色「V」字的毛，站起來有 120～180 公分，跟一個高個子大人差不多高喔！別看牠圓滾滾的，牠平常大多愛吃橡實、甜果實和嫩葉，偶爾也會找蜂蜜和小昆蟲當點心，而且還是爬樹跟游泳高手呢。",
    gentleRule: "走山林步道時把廚餘跟垃圾都帶下山，才不會害黑熊誤吃不健康的東西喔！",
    tapFx: "bounce",
    tapIcon: "🍯",
    tapText: "比出胸口白 V！今天找到好多橡實跟甜果子喔～",
    clues: [
      "森林樹幹上留著長長抓痕，周圍散落著咬開的橡實殼。",
      "牠站起來跟一個高個子大人差不多高，還是爬樹游泳高手！",
      "放大鏡特寫：胸口有一塊超級明顯的白色「V」字形月亮花紋！"
    ],
    caseSolved: "哈哈，被小偵探抓包啦！樹幹上那些長長抓痕，其實是我爬上去採橡實時不小心留下的，謝謝你幫我把步道垃圾都帶下山喔！"
  },
  {
    id: "tw_ani_02",
    zh: "台灣長鬃山羊",
    en: "Formosan Serow",
    habitat: "mountain",
    altHabitat: "forest",
    spotHint: "台灣中高海拔陡峭岩壁與山坡",
    isNocturnal: false,
    dayNightLabel: "晨昏與白天",
    sizeTier: "bike",
    sizeLabel: "腳踏車／大人級",
    image: "./assets/images/pokedex4/tw_ani_02_formosan_serow.webp",
    story: "台灣唯一原生的野生牛科動物，也是超厲害的高山攀岩冠軍！牠體長約 80～115 公分，跟一台兒童腳踏車差不多長。牠的蹄子外硬內軟像天然防滑鞋，能穩穩卡住又高又陡的岩壁小縫隙，完全不會腳軟呢！",
    gentleRule: "在高山如果遠遠看到牠站在岩壁上，安靜欣賞不要大喊，免得嚇到正在攀岩的牠喔！",
    tapFx: "bounce",
    tapIcon: "⛰️",
    tapText: "咚咚咚～我穿著天然防滑鞋，懸崖也難不倒我！",
    clues: [
      "陡峭的山壁岩縫旁，留著一對小巧又穩固的蹄印。",
      "牠體型像一台兒童腳踏車，是台灣高山的攀岩冠軍！",
      "放大鏡特寫：穿著深咖啡色蓬鬆毛衣，頭上有一對向後彎的小短角！"
    ],
    caseSolved: "哇，連懸崖邊這對小小防滑蹄印都被你認出來了！小偵探眼力真好，我剛剛只是在高處吃早餐看風景啦～"
  },
  {
    id: "tw_ani_03",
    zh: "帝雉",
    en: "Mikado Pheasant",
    habitat: "mountain",
    altHabitat: null,
    spotHint: "玉山、阿里山、大雪山等中高海拔雲霧林",
    isNocturnal: false,
    dayNightLabel: "晨昏起霧時",
    sizeTier: "backpack",
    sizeLabel: "書包／家貓～柴犬級",
    image: "./assets/images/pokedex4/tw_ani_03_mikado_pheasant.webp",
    story: "千元大鈔背面那位優雅的「霧中王者」就是牠！帝雉爸爸穿著深藍帶紫的亮麗禮服，加上長長的黑白條紋尾羽全長約 70～85 公分（身體跟一隻大公雞差不多，媽媽則是溫柔的咖啡色，約 47 公分）。每當高山起霧、細雨飄飄時，牠最喜歡優雅地出來散步。",
    gentleRule: "高山起霧開車時放慢速度，讓正在馬路邊散步的帝雉安心過馬路。",
    tapFx: "nod",
    tapIcon: "🌫️",
    tapText: "起霧囉～展開我最漂亮的長尾羽散個步！",
    clues: [
      "高山起霧的馬路邊，掉落了一根長長的黑白條紋羽毛。",
      "牠最喜歡在細雨飄飄、霧氣濃濃的時候出來優雅散步。",
      "放大鏡特寫：千元大鈔背面印的「霧中王者」就是牠喔！"
    ],
    caseSolved: "真不愧是小偵探！濃霧裡只掉了一根黑白條紋的長尾羽，就被你猜出是千元大鈔上的我啦，給你拍拍手！"
  },
  {
    id: "tw_ani_04",
    zh: "台灣獼猴",
    en: "Formosan Rock Macaque",
    habitat: "mountain",
    altHabitat: "forest",
    spotHint: "全台從淺山到高山森林（如柴山、太魯閣、塔塔加）",
    isNocturnal: false,
    dayNightLabel: "白天",
    sizeTier: "backpack",
    sizeLabel: "書包／家貓～柴犬級",
    image: "./assets/images/pokedex4/tw_ani_04_rock_macaque.webp",
    story: "聰明又愛熱鬧的台灣特有種小猴子，從海邊淺山一路住到高山森林都看得到牠們的大家族！身體約 40～60 公分（坐著跟你的國小書包差不多高），再加上一條長長的小尾巴幫助平衡。兩頰還有神奇的「頰囊」，可以像小口袋一樣暫時塞滿果子帶去樹上慢慢吃！",
    gentleRule: "遇到野生獼猴時「不餵食、不提塑膠袋、不邊走邊吃」，把食物收進背包就是最有禮貌的好鄰居！",
    tapFx: "bounce",
    tapIcon: "🍑",
    tapText: "吱吱！我把果子藏在鼓鼓的臉頰口袋裡囉～",
    clues: [
      "樹下掉了一地啃過的野果核，枝頭傳來熱鬧的「吱吱」聊天聲。",
      "牠坐著跟國小書包差不多高，身後有一條長長的平衡尾巴。",
      "放大鏡特寫：兩邊臉頰鼓鼓的，像藏著兩個裝滿果子的小口袋！"
    ],
    caseSolved: "吱吱！被你從樹下掉滿的果核猜到了～我臉頰裡還藏著兩顆果子呢！小偵探記得把點心收進背包，我們當最有禮貌的好鄰居喔！"
  },
  {
    id: "tw_ani_05",
    zh: "白面鼯鼠",
    en: "White-faced Flying Squirrel",
    habitat: "mountain",
    altHabitat: "forest",
    spotHint: "台灣中海拔闊葉林（如溪頭、奧萬大）",
    isNocturnal: true,
    dayNightLabel: "🌙 夜行明星",
    nightWhisper: "🌙 夜晚悄悄話：晚上九點是我的滑翔時間！只要張開身體兩側的毛絨飛膜，我就能安靜地從這棵大樹滑到另一棵樹找嫩葉吃喔！",
    sizeTier: "backpack",
    sizeLabel: "書包／家貓～柴犬級",
    image: "./assets/images/pokedex4/tw_ani_05_flying_squirrel.webp",
    story: "夜晚森林裡會「飛」的毛絨披風俠！牠有一張圓圓白白的小臉和大眼睛，身體其實像一隻大貓咪一樣有 35～45 公分，加上毛茸茸的長尾巴全長快 90 公分喔！只要張開身體兩側的飛膜，就能從這棵大樹帥氣滑翔到幾十公尺外的另一棵樹！",
    gentleRule: "夜晚在山林裡走動時，不要用強光手電筒直照樹梢，才不會害正在滑翔的牠頭暈喔！",
    tapFx: "glide",
    tapIcon: "🌙",
    tapText: "咻——張開毛毛斗篷，夜晚滑翔出發！",
    clues: [
      "天黑後的森林樹梢，突然有一個張開大披風的黑影安靜滑過！",
      "牠是夜行明星，身體跟大貓咪差不多，還有超長的蓬鬆尾巴。",
      "放大鏡特寫：有著一張圓圓雪白的小臉蛋和圓滾滾大眼睛！"
    ],
    caseSolved: "咻——竟然被你發現昨晚飛過樹梢的黑影就是我！小偵探超厲害，不過夜晚見面時別開強光手電筒照我眼睛，我會害羞頭暈喔！"
  },

  // ==================== 🌳 第二區：淺山、森林與公園（12 隻） ====================
  {
    id: "tw_ani_06",
    zh: "石虎",
    en: "Leopard Cat",
    habitat: "forest",
    altHabitat: null,
    spotHint: "苗栗、台中、南投淺山農林交錯帶",
    isNocturnal: true,
    dayNightLabel: "🌙 夜行明星",
    nightWhisper: "🌙 夜晚悄悄話：我白天都躲在安靜的草叢裡睡午覺，等到晚上農田安靜下來，才會悄悄出門幫農夫伯伯抓田鼠喔！",
    sizeTier: "backpack",
    sizeLabel: "書包／家貓～柴犬級",
    image: "./assets/images/pokedex4/tw_ani_06_leopard_cat.webp",
    story: "台灣僅存的野生貓科小精靈，體長約 45～65 公分，體型跟家裡養的貓咪差不多大。要認出牠超簡單：看牠額頭有兩條白線、耳朵後面有兩塊明顯白斑，身上還有像迷你小豹一樣的深色實心斑點！牠白天躲在草叢休息，夜晚才會悄悄出來抓田鼠，是農夫伯伯的好幫手。",
    gentleRule: "提醒大人開車經過淺山路牌時放慢車速，而且永遠不隨便棄養家裡的寵物，就是守護石虎最棒的方式！",
    tapFx: "bounce",
    tapIcon: "🐾",
    tapText: "哈囉～你看我耳後有兩顆亮晶晶的小白點喔！",
    clues: [
      "淺山農田邊的泥土上，留著跟家貓差不多大的輕巧小腳印。",
      "牠是夜行性的野生貓科小精靈，晚上最愛幫農夫伯伯抓田鼠。",
      "放大鏡特寫：額頭有兩條白線，圓圓黑耳朵後面有兩塊明顯白斑！"
    ],
    caseSolved: "哇，小偵探的放大鏡太神了！沒有把我跟家貓搞混，還認出我耳後的兩塊小白斑！我昨晚幫農夫抓完田鼠就乖乖回家睡覺囉～"
  },
  {
    id: "tw_ani_07",
    zh: "台灣藍鵲",
    en: "Taiwan Blue Magpie",
    habitat: "forest",
    altHabitat: null,
    spotHint: "陽明山、全台低海拔森林與近郊公園",
    isNocturnal: false,
    dayNightLabel: "白天",
    sizeTier: "backpack",
    sizeLabel: "書包／家貓～柴犬級",
    image: "./assets/images/pokedex4/tw_ani_07_blue_magpie.webp",
    story: "有「長尾山娘」美稱的台灣特有種！牠有著紅紅的嘴喙、寶藍色的羽毛，雖然身體只跟鴿子差不多（約 25 公分），但身後拖著一條 40 公分的飄逸長尾羽，全長超過 60 公分！牠們超團結，常常排成一列「長尾陣」一起在樹林間飛過，還會分工合作保護寶寶呢。",
    gentleRule: "春夏繁殖期如果看到藍鵲在樹上築巢，記得繞道走或撐把傘，給正在保護寶寶的爸媽一點安全感喔！",
    tapFx: "glide",
    tapIcon: "🪶",
    tapText: "唰——我們藍鵲家族最喜歡排隊一起飛囉！",
    clues: [
      "樹林間剛剛飛過一長列排隊的寶藍色身影，超級整齊！",
      "牠有「長尾山娘」的美稱，光尾巴就長達 40 公分呢。",
      "放大鏡特寫：亮紅色的嘴喙和腳丫，配上寶藍色羽毛和白色尾尖！"
    ],
    caseSolved: "叮咚答對！剛剛排成一長列飛過樹梢的藍色閃電就是我們全家啦！等寶寶長大後，再表演空中排隊給小偵探看喔！"
  },
  {
    id: "tw_ani_08",
    zh: "台灣穿山甲",
    en: "Taiwanese Pangolin",
    habitat: "forest",
    altHabitat: null,
    spotHint: "全台淺山丘陵與竹林、闊葉林",
    isNocturnal: true,
    dayNightLabel: "🌙 夜行明星",
    nightWhisper: "🌙 夜晚悄悄話：晚上森林裡最安靜，我可以慢慢用靈敏的鼻子找螞蟻窩，遇到緊張的聲音就立刻縮成一顆圓滾滾的鎧甲球！",
    sizeTier: "backpack",
    sizeLabel: "書包／家貓～柴犬級",
    image: "./assets/images/pokedex4/tw_ani_08_pangolin.webp",
    story: "全身穿著棕色鱗片鎧甲的森林挖洞高手！牠的身體約 45～55 公分（跟國小書包差不多大），再拖著一條長長的鱗片尾巴（全長近 90 公分）。牠沒有牙齒，但有一條超長又黏黏的舌頭專門舔螞蟻和白蟻吃；遇到緊張的事時，會立刻把自己捲成一顆圓滾滾的「松果球」保護肚肚！",
    gentleRule: "不購買來路不明的野生動物製品，牽好家裡的狗狗不追逐淺山野生動物，穿山甲才能安心散步。",
    tapFx: "curl",
    tapIcon: "🌀",
    tapText: "咕嚕～捲成一顆圓圓的鎧甲球，誰都找不到我！",
    clues: [
      "淺山土坡上多了一個圓圓的新洞口，旁邊的螞蟻窩被舔得乾乾淨淨。",
      "牠沒有牙齒，靠一條又長又黏的舌頭專門吃螞蟻和白蟻！",
      "放大鏡特寫：全身穿著整齊的棕色鱗片鎧甲，緊張時會捲成松果球！"
    ],
    caseSolved: "哎呀～我在土坡上挖的小圓洞被你發現啦！放心，我只是用黏黏長舌頭找白蟻當宵夜，不是來搗蛋的喔！"
  },
  {
    id: "tw_ani_09",
    zh: "台灣梅花鹿",
    en: "Formosan Sika Deer",
    habitat: "forest",
    altHabitat: "ocean",
    spotHint: "墾丁社頂草原、綠島野外與合法鹿園",
    isNocturnal: false,
    dayNightLabel: "晨昏與白天",
    sizeTier: "bike",
    sizeLabel: "腳踏車／大人級",
    image: "./assets/images/pokedex4/tw_ani_09_sika_deer.webp",
    story: "夏天會換上橘棕色外套、點綴滿身白色梅花斑點的溫柔小鹿，到了冬天還會換上深灰褐色的冬毛保暖喔！牠體長約 120～150 公分，跟一台腳踏車差不多長。其實台灣野生梅花鹿曾經在野外消失過，後來靠著許多保育人員長期努力復育，才重新在墾丁草原和綠島奔跑起來喔！",
    gentleRule: "在野外遇到梅花鹿請遠遠欣賞、不餵食；如果是去合法鹿園，也只餵園方準備的專用牧草，不餵人類零食喔！",
    tapFx: "bounce",
    tapIcon: "🌸",
    tapText: "跳跳～夏天一到，我背上的小梅花就開滿囉！",
    clues: [
      "墾丁草原的嫩草叢裡，留著優雅輕巧的雙瓣小蹄印。",
      "牠體長跟一台腳踏車差不多，靠保育人員努力復育重回大自然。",
      "放大鏡特寫：夏天的橘棕色背上，開滿了一朵朵像白色花瓣般的小斑點！"
    ],
    caseSolved: "被小偵探找到了！草地上輕輕踩過的小腳印就是我的～如果下次在野外草原遇見我，記得遠遠跟我揮手就好，不要餵我零食喔！"
  },
  {
    id: "tw_ani_10",
    zh: "領角鴞",
    en: "Collared Scops Owl",
    habitat: "forest",
    altHabitat: null,
    spotHint: "全台都會公園大樹、校園與淺山樹林",
    isNocturnal: true,
    dayNightLabel: "🌙 夜行明星",
    nightWhisper: "🌙 夜晚悄悄話：天一黑我就醒來囉！如果在公園大樹下聽到輕輕的「嗚——」聲，記得抬頭找找看我圓圓的大眼睛！",
    sizeTier: "bottle",
    sizeLabel: "手掌／寶特瓶級",
    image: "./assets/images/pokedex4/tw_ani_10_scops_owl.webp",
    story: "住在台灣城市公園和淺山裡最常見的萌萌貓頭鷹！牠身長約 23～25 公分，差不多像一瓶 600ml 的寶特瓶那麼高。頭上有兩撮像貓耳朵一樣的角羽，白天閉著眼睛躲在茂密樹葉裡睡覺，到了晚上才會睜開圓圓大眼睛「嗚——」地輕聲唱歌。",
    gentleRule: "如果在公園撿到學飛落單的貓頭鷹幼鳥，先遠遠觀察牠爸媽有沒有在附近，別急著帶回家，可以請大人打電話給野生動物救傷單位幫忙！",
    tapFx: "nod",
    tapIcon: "🌙",
    tapText: "咕嚕轉個頭～晚上好，我剛睡醒喔！",
    clues: [
      "夜晚的城市公園大樹上，傳來溫柔又神祕的「嗚——」歌聲。",
      "牠圓滾滾的跟一瓶 600ml 寶特瓶差不多高，白天都躲在樹葉裡睡覺。",
      "放大鏡特寫：頭上有兩撮像貓耳朵一樣的可愛角羽，還有一雙圓圓大眼睛！"
    ],
    caseSolved: "嗚——被你聽出是我昨晚在公園大樹上唱歌啦！小偵探耳朵超靈敏，白天我還要補眠，晚上再唱搖籃曲給你聽喔～"
  },
  {
    id: "tw_ani_11",
    zh: "山羌",
    en: "Reeves's Muntjac",
    habitat: "forest",
    altHabitat: "mountain",
    spotHint: "全台淺山至中海拔森林林下",
    isNocturnal: false,
    dayNightLabel: "晨昏與白天",
    sizeTier: "backpack",
    sizeLabel: "書包／家貓～柴犬級",
    image: "./assets/images/pokedex4/tw_ani_11_muntjac.webp",
    story: "台灣體型最小、最害羞的小鹿！牠體長約 50～70 公分，站起來大概像一隻中型柴犬那麼大。最讓人驚訝的是，明明是隻可愛小鹿，牠受到驚嚇時的叫聲竟然像小狗一樣「汪！汪！」叫，所以大家也常暱稱牠是「會汪汪叫的小鹿」呢！",
    gentleRule: "走進郊山步道時輕聲細語，才有機會悄悄看見正在吃嫩葉的害羞小山羌。",
    tapFx: "bounce",
    tapIcon: "💬",
    tapText: "汪！汪！別嚇一跳，其實我是害羞的小鹿山羌啦～",
    clues: [
      "安靜的森林步道旁突然傳出「汪！汪！」聲，卻看不到任何小狗！",
      "牠體型像一隻中型柴犬，是台灣最小也最害羞的鹿科動物。",
      "放大鏡特寫：紅棕色小臉上有細細的 V 字紋，男生頭上有短短小鹿角！"
    ],
    caseSolved: "嘿嘿，你沒被「汪汪」聲騙倒耶！大家都以為森林裡有小狗，只有最聰明的小偵探猜出是我這隻害羞小鹿！"
  },
  {
    id: "tw_ani_12",
    zh: "五色鳥",
    en: "Taiwan Barbet",
    habitat: "forest",
    altHabitat: null,
    spotHint: "全台都會公園大樹與低中海拔樹林",
    isNocturnal: false,
    dayNightLabel: "白天",
    sizeTier: "bottle",
    sizeLabel: "手掌／寶特瓶級",
    image: "./assets/images/pokedex4/tw_ani_12_taiwan_barbet.webp",
    story: "身上藏著綠、藍、黃、紅、黑五種顏色、愛敲木魚的「森林花和尚」！牠圓滾滾的身長約 20～22 公分，剛好跟你的鉛筆盒差不多長。雖然衣服五彩繽紛，但因為綠色佔最多，躲在樹葉裡根本超隱形！你常常會先聽到牠「嘓、嘓、嘓」像敲木魚一樣的聲音，找半天才發現牠就在頭上喔。",
    gentleRule: "公園裡的枯樹幹常常是五色鳥辛苦啄出來的樹洞小家，看到樹洞記得遠遠欣賞，不要拿樹枝去戳喔！",
    tapFx: "nod",
    tapIcon: "🎵",
    tapText: "嘓、嘓、嘓～猜猜看我躲在哪一片綠葉後面？",
    clues: [
      "公園大樹上傳來「嘓、嘓、嘓」像敲木魚一樣的節奏聲！",
      "枯樹幹上多了一個圓圓的新樹洞，樹下散落著細細的小木屑。",
      "放大鏡特寫：身穿綠色迷彩衣，頭上藏著藍、黃、紅、黑等繽紛亮麗的色彩！"
    ],
    caseSolved: "嘓、嘓、嘓！我明明穿了綠色迷彩衣躲在樹葉後面，竟然還是被小偵探聽聲音找出來了！枯樹上的小圓洞是我剛蓋好的新家喔～"
  },
  {
    id: "tw_ani_13",
    zh: "紫斑蝶",
    en: "Purple Crow Butterfly",
    habitat: "forest",
    altHabitat: null,
    spotHint: "高雄茂林紫蝶幽谷（冬季）與全台淺山花叢",
    isNocturnal: false,
    dayNightLabel: "白天",
    sizeTier: "bottle",
    sizeLabel: "手掌／寶特瓶級",
    image: "./assets/images/pokedex4/tw_ani_13_crow_butterfly.webp",
    story: "擁有魔幻紫色金屬光澤翅膀的美麗蝴蝶，張開翅膀約 6～9 公分，像半個小朋友的手掌那麼寬！每到冬天，成千上萬隻紫斑蝶會飛到溫暖避風的高雄茂林「紫蝶幽谷」一起過冬；春天一到，牠們還會成群結隊一路往北飛，是與美洲帝王斑蝶齊名的世界級越冬蝴蝶奇觀喔！",
    gentleRule: "經過紫斑蝶遷徙的季節，用眼睛欣賞牠們漫天飛舞，不要伸手抓翅膀，才不會把保護牠們的細鱗粉弄掉喔！",
    tapFx: "glow",
    tapIcon: "✨",
    tapText: "閃亮亮～換個陽光角度，我的翅膀會變出紫色魔法喔！",
    clues: [
      "花園裡剛剛飛過一群會隨著陽光變色的神祕舞者！",
      "冬天牠們會成千上萬隻一起飛到高雄茂林的溫暖山谷過冬。",
      "放大鏡特寫：黑棕色翅膀在陽光下會閃出夢幻的紫色金屬光澤！"
    ],
    caseSolved: "答對囉！陽光一照就閃出紫色光芒的翅膀被你認出來啦～春天我們正要全家往北旅行，小偵探用眼睛幫我們加油就好喔！"
  },
  {
    id: "tw_ani_14",
    zh: "獨角仙",
    en: "Japanese Rhinoceros Beetle",
    habitat: "forest",
    altHabitat: null,
    spotHint: "全台淺山與公園光臘樹林（夏季）",
    isNocturnal: false,
    dayNightLabel: "日夜皆可見（夜晚最活躍）",
    sizeTier: "bottle",
    sizeLabel: "手掌／寶特瓶級",
    image: "./assets/images/pokedex4/tw_ani_14_rhino_beetle.webp",
    story: "夏天光臘樹上的大力士甲蟲王者！公獨角仙頭上有一支帥氣的 Y 字形大犄角，含犄角全長約 5～8 公分（母獨角仙沒有長角，約 4～6 公分），大概像半個手掌大。牠一生會經歷卵、白胖幼蟲（大家常叫牠雞母蟲）、蛹、成蟲四個神奇階段，最喜歡舔樹皮上甜甜的樹液！小知識：牠的英文叫 Japanese Rhinoceros Beetle，是因為在日本夏天超受歡迎而得名，但其實牠是台灣、日本等東亞地區共同的原住民喔！",
    gentleRule: "在大自然看到獨角仙時，觀察完就讓牠留在樹上自由生活，不要把牠抓回家當玩具喔！",
    tapFx: "bounce",
    tapIcon: "💪",
    tapText: "舉起大犄角！夏天到了，光臘樹的甜甜樹液開喝！",
    clues: [
      "夏天的光臘樹幹上留著一條條啃痕，正滲出香香甜甜的樹液。",
      "牠小時候是白白胖胖的「雞母蟲」，長大後變成力氣超大的甲蟲！",
      "放大鏡特寫：亮晶晶的紅棕色外殼，頭上舉著一支帥氣的 Y 字形大犄角！"
    ],
    caseSolved: "哈哈，光臘樹幹上那些甜甜的啃痕就是我留下的！小偵探超懂昆蟲，看完我喝樹液果汁，記得讓我留在樹上自由生活喔！"
  },
  {
    id: "tw_ani_15",
    zh: "黑翅螢",
    en: "Taiwanese Firefly",
    habitat: "forest",
    altHabitat: "wetland",
    spotHint: "全台無光害淺山林緣與田園（4～5 月）",
    isNocturnal: true,
    dayNightLabel: "🌙 夜行明星",
    nightWhisper: "🌙 夜晚悄悄話：4、5 月晚上七點左右我最活躍喔！我們靠屁股發出的黃綠色閃光互相找朋友，所以賞螢時把白光手電筒收起來，我們會超感謝你！",
    sizeTier: "eraser",
    sizeLabel: "橡皮擦級",
    image: "./assets/images/pokedex4/tw_ani_15_firefly.webp",
    story: "春夏夜晚提著小燈籠跳舞的森林精靈！牠其實非常嬌小，成蟲體長只有約 1 公分（跟你的大拇指指甲差不多大！）。牠的幼蟲住在潮濕乾淨的森林落葉堆裡（不是住水裡喔），長大後屁股會發出柔和的黃綠色冷光，一閃一閃地跟朋友打招呼！",
    gentleRule: "賞螢時記得「不開白光手電筒、不開閃光燈、不抓回家」，手電筒貼上紅色玻璃紙，螢火蟲才能順利找到朋友！",
    tapFx: "glow",
    tapIcon: "✨",
    tapText: "一閃、一閃～亮起小燈籠，夜晚森林開派對囉！",
    clues: [
      "春夏無光害的夜晚草叢裡，飄起了好多一閃一閃的黃綠色小星光！",
      "牠非常嬌小，成蟲只有約 1 公分，跟你的大拇指指甲差不多大。",
      "放大鏡特寫：披著黑色小翅膀，屁股提著一盞不燙手的發光小燈籠！"
    ],
    caseSolved: "嘻嘻，提著黃綠色小燈籠在草叢裡閃呀閃，還是被最棒的小偵探破案了！春夏晚上來找我玩時，記得幫手電筒貼上紅色玻璃紙喔～"
  },
  {
    id: "tw_ani_16",
    zh: "赤腹松鼠",
    en: "Pallas's Squirrel",
    habitat: "forest",
    altHabitat: null,
    spotHint: "全台都會公園、校園與淺山樹林",
    isNocturnal: false,
    dayNightLabel: "白天",
    sizeTier: "backpack",
    sizeLabel: "書包／家貓～柴犬級",
    image: "./assets/images/pokedex4/tw_ani_16_squirrel.webp",
    story: "台灣公園和校園裡最愛在樹枝間跑酷的毛茸茸鄰居！牠的肚子是暖暖的紅棕色，身體約 20 公分（像鉛筆盒大小），但身後拖著一條跟身體一樣長的蓬鬆大尾巴（全長約 40 公分，跟小書包差不多長），跳躍時尾巴就像降落傘一樣幫牠保持平衡喔！",
    gentleRule: "松鼠自己就很會找樹上的果實吃，不要餵牠麵包或餅乾，才不會害牠蛀牙或肚子痛喔！",
    tapFx: "bounce",
    tapIcon: "🌰",
    tapText: "喀滋喀滋～抱著小果子，甩甩我的蓬鬆大尾巴！",
    clues: [
      "公園大樹下留著一堆啃得乾乾淨淨的果子殼，電線上剛剛跑過一道毛茸茸身影。",
      "牠身後拖著一條跟身體一樣長的蓬鬆大尾巴，跳樹時就像降落傘！",
      "放大鏡特寫：背上是沒有條紋的橄欖棕色，肚肚卻是暖暖的紅棕色！"
    ],
    caseSolved: "喀滋！樹下那堆啃得乾乾淨淨的果子殼就是我的傑作啦！小偵探太厲害了，不過我愛吃樹上果子，千萬別餵我餅乾麵包喔～"
  },
  {
    id: "tw_ani_17",
    zh: "綠繡眼",
    en: "Swinhoe's White-eye",
    habitat: "forest",
    altHabitat: null,
    spotHint: "社區行道樹、陽台花盆與公園樹冠",
    isNocturnal: false,
    dayNightLabel: "白天",
    sizeTier: "bottle",
    sizeLabel: "手掌／寶特瓶級",
    image: "./assets/images/pokedex4/tw_ani_17_white_eye.webp",
    story: "常常飛到家裡陽台或公園樹上唱「啾啾」的可愛小綠球！牠身長只有 10～11 公分，圓滾滾地剛好可以放進小朋友的手掌心。最迷人的地方是眼睛周圍有一圈白白的「小眼鏡」，活潑又愛吃花蜜和小果子，有時候還會倒掛在樹枝上喝花蜜呢！",
    gentleRule: "在陽台種些會開花結果的台灣小植物，綠繡眼就可能天天來你家窗外開免費演唱會喔！",
    tapFx: "bounce",
    tapIcon: "🌸",
    tapText: "啾啾～戴上我的白色小眼鏡，去吸一口甜甜花蜜！",
    clues: [
      "早上陽台花盆傳來清脆的「啾啾」歌聲，花朵上留著喝過花蜜的痕跡。",
      "牠身長只有 10～11 公分，圓滾滾地像一顆能放進手掌心的小綠球。",
      "放大鏡特寫：眼睛周圍有一圈好可愛的白色「小眼鏡」！"
    ],
    caseSolved: "啾啾！原來是你發現陽台花朵被我偷偷吸過一口花蜜啦～我戴著白色小眼鏡超好認吧？明天早上我再來窗外唱歌給你聽！"
  },

  // ==================== 🏞️ 第三區：溪流與河口濕地（7 隻） ====================
  {
    id: "tw_ani_18",
    zh: "台灣櫻花鉤吻鮭",
    en: "Formosan Landlocked Salmon",
    habitat: "wetland",
    altHabitat: "mountain",
    spotHint: "雪霸國家公園七家灣溪（大甲溪上游冷溪）",
    isNocturnal: false,
    dayNightLabel: "白天",
    sizeTier: "bottle",
    sizeLabel: "手掌／寶特瓶級",
    image: "./assets/images/pokedex4/tw_ani_18_landlocked_salmon.webp",
    story: "住在大甲溪上游高山冷溪裡的「冰河國寶魚」！成魚全長約 25～35 公分（像一瓶寶特瓶到一把 30 公分長尺），身體兩側有 8～12 個可愛的橢圓形小斑點。牠超級怕熱，只能住在水溫 16°C 以下（比冷氣房還冰涼、像高山冰泉一樣）的清澈七家灣溪裡，是遠古冰河時期留在台灣的珍貴寶貝！",
    gentleRule: "珍惜水資源、支持山林水土保持，讓高山溪水一直保持乾淨冰涼，國寶魚就能安心住下去。",
    tapFx: "glide",
    tapIcon: "❄️",
    tapText: "呼～冰冰涼涼的高山溪水最舒服了！",
    clues: [
      "這裡的溪水冰冰涼涼不到 16°C，清澈得可以直接看見溪底石頭。",
      "牠是遠古冰河時期留在台灣的國寶魚，全長跟一把 30 公分長尺差不多。",
      "放大鏡特寫：銀綠色的身體兩側排著 8～12 個可愛的橢圓形小斑點！"
    ],
    caseSolved: "破案成功！只有 16°C 以下冰冰涼涼的七家灣溪才找得到我喔～謝謝小偵探一起珍惜水資源，讓我永遠有乾淨冰涼的家！"
  },
  {
    id: "tw_ani_19",
    zh: "黑面琵鷺",
    en: "Black-faced Spoonbill",
    habitat: "wetland",
    altHabitat: "ocean",
    spotHint: "台南七股曾文溪口與西部沿海濕地（秋冬）",
    isNocturnal: false,
    dayNightLabel: "晨昏與白天",
    sizeTier: "backpack",
    sizeLabel: "書包／家貓～柴犬級",
    image: "./assets/images/pokedex4/tw_ani_19_spoonbill.webp",
    story: "每年秋天從遙遠北方飛來台灣台南七股過冬的國際明星！牠站起來約 75～85 公分高（大概到低年級小朋友的腰部），張開雪白大翅膀時甚至有 120 公分寬！最酷的是那張像黑色大湯匙一樣的嘴巴，吃飯時會把嘴放進淺水裡左右掃來掃去，像在用神奇湯匙撈小魚小蝦呢！",
    gentleRule: "去濕地賞鳥時穿低調柔和顏色的衣服、放低音量用望遠鏡看，別驚動正在休息補充體力的遠方貴客！",
    tapFx: "wave",
    tapIcon: "🥄",
    tapText: "左右掃掃～用我的黑色大湯匙撈一頓海鮮大餐！",
    clues: [
      "台南七股的淺水濕地裡，留著左右掃來掃去的神奇水紋。",
      "牠每年秋冬從遙遠北方飛來台灣過冬，站起來差不多到低年級小朋友的腰部。",
      "放大鏡特寫：全身雪白羽毛，配上一張黑黑扁扁、像大湯匙一樣的嘴巴！"
    ],
    caseSolved: "哇，你光看淺水裡左右掃來掃去的水紋，就猜到是我的黑色大湯匙啦！小偵探超強，下次帶望遠鏡來七股看我吃飯喔～"
  },
  {
    id: "tw_ani_20",
    zh: "歐亞水獺",
    en: "Eurasian Otter",
    habitat: "wetland",
    altHabitat: "ocean",
    spotHint: "金門湖泊、農塘與海岸溪口",
    isNocturnal: true,
    dayNightLabel: "🌙 夜行明星",
    nightWhisper: "🌙 夜晚悄悄話：晚上金門的湖畔好安靜，正是我潛水抓魚的快樂時光！我的毛皮超級防水，游完泳甩甩頭就乾囉！",
    sizeTier: "bike",
    sizeLabel: "腳踏車／大人級",
    image: "./assets/images/pokedex4/tw_ani_20_eurasian_otter.webp",
    story: "台灣最珍稀的游泳小健將，目前主要住在金門的湖泊與溪畔！牠身體約 60～80 公分，加上粗壯靈活的尾巴全長超過 100 公分（像一台流線型小腳踏車）。腳趾間有蹼、毛皮超防水，晚上最愛潛進水裡抓魚吃，還會在水邊岩石上留下有特殊氣味的領地記號，像立小告示牌告訴同伴「這裡有人住囉」！",
    gentleRule: "不把垃圾和廢油倒進水溝與河川，守護乾淨水域，才能讓可愛的水獺永遠有清澈的游泳池。",
    tapFx: "dive",
    tapIcon: "💦",
    tapText: "噗通！潛進水裡轉一圈，抓魚我是第一名！",
    clues: [
      "金門溪邊濕潤的石頭上，留著可愛的帶蹼小腳印和魚鱗痕跡。",
      "牠是夜行性的游泳健將，身體加粗壯尾巴像一台流線型小腳踏車。",
      "放大鏡特寫：光滑防水的咖啡色毛皮、俏皮鬍鬚，最愛晚上潛水抓魚！"
    ],
    caseSolved: "噗通！水邊石頭上的帶蹼小腳印被你破解啦～沒錯，我昨晚剛在金門溪邊游完夜泳，記得一起守護乾淨水域喔！"
  },
  {
    id: "tw_ani_21",
    zh: "台北樹蛙",
    en: "Taipei Tree Frog",
    habitat: "wetland",
    altHabitat: "forest",
    spotHint: "台灣中北部淺山潮濕樹林與水池邊",
    isNocturnal: true,
    dayNightLabel: "🌙 夜行明星",
    nightWhisper: "🌙 夜晚悄悄話：別人都怕冷，我卻最愛在冬天微雨的夜晚出來唱歌！只要靜靜聽「呱——」的聲音，就能在水邊葉子上找到我喔！",
    sizeTier: "eraser",
    sizeLabel: "橡皮擦級",
    image: "./assets/images/pokedex4/tw_ani_21_tree_frog.webp",
    story: "別被名字騙了，牠不只住台北，整個台灣中北部淺山都找得到這位翠綠小精靈！牠體長只有 3.5～5.5 公分（像一塊大橡皮擦），每根小指頭前端都有圓圓的綠色吸盤，可以穩穩吸在葉子上。冬天夜晚男生會鼓起泡泡般的鳴囊「呱——」地深情唱歌喔！",
    gentleRule: "看到樹蛙用眼睛靜靜觀察就好，不要用手直接抓（人類手心的體溫對小小青蛙來說太燙了喔！）。",
    tapFx: "bounce",
    tapIcon: "🎵",
    tapText: "呱～伸出綠色小吸盤，穩穩黏在大葉子上！",
    clues: [
      "冬天夜晚的水池邊，大葉子上傳來深情又清亮的「呱——」歌聲。",
      "牠體長只有 3.5～5.5 公分，像一塊能放進掌心的翠綠大橡皮擦。",
      "放大鏡特寫：每根手指頭前端都長著圓圓的綠色小吸盤！"
    ],
    caseSolved: "呱——竟然在涼涼夜晚的大葉子上找到我這塊翠綠小橡皮擦！小偵探好眼力，用眼睛看我就好，別用手抓我，你的手心對我來說熱呼呼的喔！"
  },
  {
    id: "tw_ani_22",
    zh: "清白招潮蟹",
    en: "Milky Fiddler Crab",
    habitat: "wetland",
    altHabitat: "ocean",
    spotHint: "淡水、新竹香山、彰化芳苑、高美濕地泥灘",
    isNocturnal: false,
    dayNightLabel: "退潮白天",
    sizeTier: "eraser",
    sizeLabel: "橡皮擦級",
    image: "./assets/images/pokedex4/tw_ani_22_fiddler_crab.webp",
    story: "紅樹林泥灘上最愛跟大家招手的小白蟹！牠的背甲只有 1.5～2 公分寬（含大螯約 4 公分，像一塊小橡皮擦）。男生有一支超級巨大的白色大螯，退潮時會站在洞口把大螯舉高又放下，像在揮手說「哈囉！快來看我！」，吃飯時還會把沙泥篩一篩，留下一顆顆小泥球擺在洞口旁喔！",
    gentleRule: "去濕地退潮玩耍時走在木棧道上，不要把泥灘上的招潮蟹裝進水桶帶回家，泥巴才是牠真正的家！",
    tapFx: "wave",
    tapIcon: "👋",
    tapText: "嗨～舉起我的大白螯跟你打招呼囉！",
    clues: [
      "退潮後的紅樹林泥灘洞口，擺滿了一顆顆整齊的小圓泥球！",
      "牠小巧得像一塊橡皮擦，退潮時最愛站在洞口跟大家招手。",
      "放大鏡特寫：全身像白瓷一樣雪白，男生舉著一支超級巨大的白色大螯！"
    ],
    caseSolved: "哈囉小偵探！洞口那一顆顆整齊的小泥球果然洩漏了我的身分～那是我吃飯搓出來的小飯糰啦，下次退潮記得在木棧道上跟我揮手喔！"
  },
  {
    id: "tw_ani_23",
    zh: "彈塗魚",
    en: "Mudskipper",
    habitat: "wetland",
    altHabitat: "ocean",
    spotHint: "西部紅樹林與河口泥灘濕地",
    isNocturnal: false,
    dayNightLabel: "退潮白天",
    sizeTier: "bottle",
    sizeLabel: "手掌／寶特瓶級",
    image: "./assets/images/pokedex4/tw_ani_23_mudskipper.webp",
    story: "超級酷的「會爬樹又會跳遠的魚」！牠全長約 8～18 公分（跟手掌或小鉛筆盒差不多長），頭頂長著一對像望遠鏡一樣凸出來的大眼睛。退潮時牠會用強壯的胸鰭在泥灘上「啪嗒、啪嗒」撐著身體爬行，遇到敵人還會用尾巴一彈跳得老遠！",
    gentleRule: "愛護紅樹林與河口泥灘，不亂丟塑膠袋與寶特瓶，彈塗魚和招潮蟹就能每天開心開運動會！",
    tapFx: "bounce",
    tapIcon: "💨",
    tapText: "啪嗒！彈一下跳遠，誰說魚兒只能在海裡游？",
    clues: [
      "退潮的泥巴地上留著一條奇怪的「啪嗒、啪嗒」爬行和跳遠痕跡！",
      "牠是一隻不甘心只在水裡游、還會在泥灘和樹根上跳遠的神奇小魚。",
      "放大鏡特寫：頭頂長著一對像小望遠鏡一樣凸出來的大眼睛！"
    ],
    caseSolved: "啪嗒！泥巴上那條一跳一跳的軌跡被你看穿啦～沒錯，我就是愛在退潮時開跳遠運動會的彈塗魚，給你一個大大的讚！"
  },
  {
    id: "tw_ani_24",
    zh: "翠鳥",
    en: "Common Kingfisher",
    habitat: "wetland",
    altHabitat: "forest",
    spotHint: "全台清澈溪流、池塘與都會公園大水池",
    isNocturnal: false,
    dayNightLabel: "白天",
    sizeTier: "bottle",
    sizeLabel: "手掌／寶特瓶級",
    image: "./assets/images/pokedex4/tw_ani_24_kingfisher.webp",
    story: "閃著藍綠色寶石光芒的「溪畔小飛箭」！牠身長約 15～16 公分（剛好跟鉛筆盒差不多長），有著長長的尖嘴和橘紅色的肚肚。牠最拿手的絕招是先在空中像直升機一樣定點拍翅，鎖定小魚後「咻！」一聲筆直衝進水裡抓魚，帥呆了！",
    gentleRule: "維持溪流與公園水池的乾淨，少用一次性塑膠製品，溪畔小寶石就會常常在岸邊枝頭出現喔！",
    tapFx: "dive",
    tapIcon: "💦",
    tapText: "咻——一秒俯衝入水，成功抓到小魚囉！",
    clues: [
      "公園水池面剛剛「噗通」濺起一小圈水花，一道藍綠閃光立刻飛上樹枝！",
      "牠跟鉛筆盒差不多長，會先像小直升機一樣停在空中再筆直衝下水抓魚。",
      "放大鏡特寫：寶石般閃亮的藍綠色翅膀，配上亮橘色肚肚與長尖嘴！"
    ],
    caseSolved: "咻——我俯衝那麼快，小偵探竟然還是捕捉到我的藍綠色殘影了！等我吃完這條小魚，再表演空中直升機給你看喔！"
  },

  // ==================== 🌊 第四區：海岸與蔚藍海洋（6 隻） ====================
  {
    id: "tw_ani_25",
    zh: "綠蠵龜",
    en: "Green Sea Turtle",
    habitat: "ocean",
    altHabitat: null,
    spotHint: "小琉球、澎湖望安、蘭嶼與台灣周邊海域",
    isNocturnal: false,
    dayNightLabel: "白天覓食／夜晚沙灘產卵",
    sizeTier: "bike",
    sizeLabel: "腳踏車／大人級",
    image: "./assets/images/pokedex4/tw_ani_25_sea_turtle.webp",
    story: "小琉球海洋裡最溫柔的人氣明星！長大後的背甲有 90～120 公分長（圓圓大片像一張小餐桌！），因為愛吃海草和海藻，體內脂肪帶著淡淡綠色才叫「綠蠵龜」。長大後的媽媽不管游到多遠的大海，都記得游回自己出生的沙灘下蛋喔！",
    gentleRule: "在海邊遇到海龜要保持 5 公尺以上距離、絕對不觸摸，並且記得把海灘垃圾帶走，才不會讓牠把塑膠袋誤認成海草或水母吃下肚！",
    tapFx: "glide",
    tapIcon: "🌊",
    tapText: "慢慢划水～吃一口鮮嫩海草最幸福了！",
    clues: [
      "清晨的沙灘上，留著兩道像小小坦克車輪一樣寬寬的爬行痕跡！",
      "牠長大後背甲像一張小餐桌，最愛在小琉球海裡慢慢吃海草。",
      "放大鏡特寫：有著大大的船槳狀前肢，記得游回出生沙灘下蛋的溫柔海龜！"
    ],
    caseSolved: "答對囉！沙灘上那兩道像坦克車輪一樣寬寬的爬痕，就是我昨晚回來下蛋留下的～謝謝小偵探幫我把海灘垃圾帶走，大海變得好舒服！"
  },
  {
    id: "tw_ani_26",
    zh: "台灣白海豚",
    en: "Taiwanese Humpback Dolphin",
    habitat: "ocean",
    altHabitat: "wetland",
    spotHint: "苗栗至台南西部近岸淺海與河口",
    isNocturnal: false,
    dayNightLabel: "白天",
    sizeTier: "bus",
    sizeLabel: "雙人床／公車級",
    image: "./assets/images/pokedex4/tw_ani_26_white_dolphin.webp",
    story: "台灣西部沿海特有的夢幻「媽祖魚」！牠全長約 200～280 公分，差不多跟家裡的一張雙人床一樣長。剛出生的小白海豚其實是深灰色的，越長大皮膚會越白，有時候游得開心運動發熱時，還會透出像棉花糖一樣淡淡的粉紅色光澤呢！",
    gentleRule: "少用塑膠吸管與免洗餐具、愛護西部海岸線，就能替珍貴的台灣白海豚留住安靜乾淨的大海家園。",
    tapFx: "glide",
    tapIcon: "🫧",
    tapText: "噗滋～游得好開心，身體透出淡淡粉紅色囉！",
    clues: [
      "台灣西部近岸的海面上，剛剛躍起一道像棉花糖般柔柔亮亮的背影！",
      "牠全長跟家裡的雙人床差不多長，民間親切地叫牠「媽祖魚」。",
      "放大鏡特寫：長大後皮膚白白的，游得開心發熱時還會透出淡淡粉紅色！"
    ],
    caseSolved: "噗滋！海面上那道帶著淡淡粉紅色的可愛背影被你認出來啦～謝謝小偵探少用塑膠吸管，替我們守住安靜乾淨的大海！"
  },
  {
    id: "tw_ani_27",
    zh: "飛魚",
    en: "Flying Fish",
    habitat: "ocean",
    altHabitat: null,
    spotHint: "蘭嶼、綠島與台灣東部黑潮海域（春夏）",
    isNocturnal: false,
    dayNightLabel: "白天滑翔",
    sizeTier: "bottle",
    sizeLabel: "手掌／寶特瓶級",
    image: "./assets/images/pokedex4/tw_ani_27_flying_fish.webp",
    story: "海面上最厲害的銀藍色小飛機，也是蘭嶼達悟族文化裡超重要的海洋朋友！成魚全長約 20～30 公分（像一瓶寶特瓶到一把長尺）。為了躲開大魚追趕，牠會先猛力擺尾衝出水面，再張開像翅膀一樣寬大的胸鰭，在海面上滑翔幾十公尺遠喔！",
    gentleRule: "尊重蘭嶼達悟族傳統的飛魚季智慧——只在對的季節適量捕撈、讓海洋有時間休養生息！",
    tapFx: "glide",
    tapIcon: "🌊",
    tapText: "咻——展開大大胸鰭，在海浪上面滑翔飛起來啦！",
    clues: [
      "蘭嶼外海的海浪上，突然衝出一道銀藍色的「小飛機」滑翔了好幾十公尺！",
      "牠全長約 20～30 公分，是達悟族文化裡超重要的季節朋友。",
      "放大鏡特寫：長著一對像透明大翅膀一樣寬大的胸鰭！"
    ],
    caseSolved: "咻——竟然連海面上那一串長長的水花滑翔線都被你猜出是我！小偵探太厲害了，我在蘭嶼外海跟你揮揮大胸鰭喔～"
  },
  {
    id: "tw_ani_28",
    zh: "公子小丑魚",
    en: "Ocellaris Clownfish",
    habitat: "ocean",
    altHabitat: null,
    spotHint: "墾丁、綠島、蘭嶼與東北角珊瑚礁海域",
    isNocturnal: false,
    dayNightLabel: "白天",
    sizeTier: "bottle",
    sizeLabel: "手掌／寶特瓶級",
    image: "./assets/images/pokedex4/tw_ani_28_clownfish.webp",
    story: "穿著亮橘色條紋睡衣的珊瑚礁小明星！牠全長約 7～11 公分（大概像半個小朋友的手掌長）。牠最神奇的超能力是身上有一層保護黏液，所以敢住在長滿小毒針、會刺痛人的「海葵」觸手裡面當安全小家，同時還會幫海葵趕走想偷咬牠的壞魚，是天生一對的好室友！",
    gentleRule: "去海邊浮潛或戲水時，選用「海洋友善防曬乳」或不踩踏珊瑚，才能保護小丑魚和海葵的家！",
    tapFx: "wave",
    tapIcon: "🪸",
    tapText: "搖搖尾巴～躲進軟綿綿的海葵小家最安全了！",
    clues: [
      "珊瑚礁裡搖來搖去的海葵觸手之間，剛才探出了一顆亮橘色小腦袋！",
      "牠只有半個手掌長，身上有保護黏液，不怕海葵的小毒針。",
      "放大鏡特寫：穿著亮橘色配三條雪白直條紋的可愛睡衣！"
    ],
    caseSolved: "嘿嘿，你從搖來搖去的海葵觸手裡找到我的橘白條紋睡衣啦！小偵探來海邊玩水時，記得擦海洋友善防曬乳保護我的家喔～"
  },
  {
    id: "tw_ani_29",
    zh: "陸寄居蟹",
    en: "Land Hermit Crab",
    habitat: "ocean",
    altHabitat: null,
    spotHint: "墾丁、綠島、小琉球海岸防風林與沙灘",
    isNocturnal: false,
    dayNightLabel: "黃昏與夜晚最活躍",
    sizeTier: "eraser",
    sizeLabel: "橡皮擦級",
    image: "./assets/images/pokedex4/tw_ani_29_hermit_crab.webp",
    story: "住在台灣海岸沙灘與防風林裡、揹著螺殼到處搬家的可愛小房客！含貝殼大小約 3～8 公分（小隻像橡皮擦，長大像一顆小橘子）。因為牠軟軟的屁股沒有硬殼保護，越長大就得去找更大的空螺殼來換新家——而且牠住陸地上，泡在深海裡反而會淹死喔！",
    gentleRule: "去海邊玩時不要撿走漂亮的空貝殼！留給陸寄居蟹當新家，牠們才不會找不到房子而被迫住進塑膠瓶蓋裡喔！",
    tapFx: "nod",
    tapIcon: "🐚",
    tapText: "叩叩～這顆螺旋新房子剛剛好，搬家成功！",
    clues: [
      "海岸防風林的沙地上，留著一條拖著圓圓小房子走過的可愛腳印！",
      "牠住陸地上、不是住深海裡，越長大就要找更大的空螺殼搬新家。",
      "放大鏡特寫：從螺旋貝殼裡探出紅紫色小螯和一對可愛長柄眼！"
    ],
    caseSolved: "叩叩～沙灘上那條拖著螺殼走的小腳印被你破案啦！謝謝小偵探把漂亮的空貝殼留在海邊，讓我順利搬進新房子！"
  },
  {
    id: "tw_ani_30",
    zh: "豆腐鯊／鯨鯊",
    en: "Whale Shark",
    habitat: "ocean",
    altHabitat: null,
    spotHint: "台灣東部黑潮外海",
    isNocturnal: false,
    dayNightLabel: "日夜皆游動",
    sizeTier: "bus",
    sizeLabel: "雙人床／公車級",
    image: "./assets/images/pokedex4/tw_ani_30_whale_shark.webp",
    story: "全世界體型最大的魚類，也是大海裡最溫柔的「星星巨人」！成魚全長可達 8～12 公尺，跟馬路上開的一輛大公車、甚至一間教室一樣長！雖然名字裡有「鯊」，但牠完全不咬人，只會張開大嘴巴像濾網一樣喝進小小的浮游生物，深藍色背上還點綴著像夜空一樣的白色星星斑點呢！",
    gentleRule: "台灣已經全面禁止捕撈鯨鯊，一起拒吃魚翅與保育魚類，讓溫柔的大公車巨人安心在太平洋悠游！",
    tapFx: "glide",
    tapIcon: "⭐",
    tapText: "張開大嘴巴慢慢游～我背上有滿滿的海洋星星喔！",
    clues: [
      "台灣東部蔚藍外海裡，有個跟一輛大公車一樣長的溫柔大身影慢慢游過！",
      "牠雖然名字裡有「鯊」，卻完全不咬人，只愛張大嘴喝小小浮游生物。",
      "放大鏡特寫：深藍灰色的背上灑滿了像夜空一樣的白色星星小圓點！"
    ],
    caseSolved: "哇，你一聽到大公車體型加上滿背星星點點就立刻猜中我了！小偵探真是海洋好朋友，我最溫柔了，絕對不咬人喔～"
  }
];
